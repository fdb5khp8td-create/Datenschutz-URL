/* Statusleiste, Nachrichten und Statusseite (Vertrag: VERTRAG-STATUSSEITE.md).
   Ohne Token und ohne ?statusdemo=1 passiert nichts: kein Netzwerkaufruf, Bereiche bleiben ausgeblendet. */
(function () {
  "use strict";
  var cfg = window.WORKBADGE_STATUS || {};
  var demo = location.hostname === "localhost" && /[?&]statusdemo=1(&|$)/.test(location.search);
  var hasToken = typeof cfg.apiToken === "string" && cfg.apiToken.trim() !== "";
  if (!demo && !hasToken) return;
  var summary = document.querySelector("[data-summary]"), refresh = document.querySelector("[data-refresh]");
  var panel = document.querySelector("#status"), navLink = document.querySelector("[data-status-link]");
  var $ = function (s) { return document.querySelector(s); };
  var bar = $("[data-wb-statusbar]"), notices = $("[data-wb-notices]");
  var gameList = $("[data-wb-games]"), noticeList = $("[data-wb-notice-list]"), stamp = $("[data-wb-stamp]");
  var offline = $("[data-wb-offline]");

  var GAMES = [["encounters", "Begegnungen"], ["bingo", "Icebreaker-Bingo"], ["buddy", "Momo"], ["memory", "Gedächtnisrunde"], ["halves", "Halbe Sachen"]];
  /* Gleiche Kennungen wie AppFeature in GameAvailability.swift (ab App 1.97.0). „f-door“ fehlt hier, solange der Klingel-Code nicht freigegeben ist. */
  var FEATURES = [["f-transit", "Nächste Abfahrt"], ["f-weather", "Wetter"], ["f-warnings", "Warnungen & Pollen"], ["f-power", "Strompreis"], ["f-home", "Home-Station"], ["f-firmware", "Firmware-Update"]];
  var DEFAULT_NOTE = "Dieses Spiel wird gerade überarbeitet und ist kurz pausiert. Bitte versuche es später noch einmal.";
  var LOCKED_NOTE = "Dieses Spiel ist vorerst gesperrt. Dein Spielstand bleibt erhalten.";
  var FEATURE_PAUSED = "Wir arbeiten daran. Deine Einstellungen bleiben erhalten.";
  var FEATURE_LOCKED = "Steht gerade nicht zur Verfügung. Deine Einstellungen bleiben erhalten.";
  var TIMEOUT = 12000, EVERY = 60000;
  var lastLoad = 0, timer = null, db = null;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function dot(cls) { var d = el("span", "wb-dot " + (cls || "")); d.setAttribute("aria-hidden", "true"); return d; }
  function safeUrl(u) {
    try { var p = new URL(String(u)); return p.protocol === "https:" ? p.href : null; } catch (e) { return null; }
  }
  function val(rec, name) { var f = rec && rec.fields && rec.fields[name]; return f ? f.value : undefined; }
  function withTimeout(p) {
    return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error("timeout")); }, TIMEOUT); })]);
  }
  function fmt(ms) {
    try { return new Date(ms).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return ""; }
  }

  /* blocked: "bingo,buddy,lock:memory,until:bingo:1790000000" (siehe GameAvailability.swift) */
  function parseBlocked(text, now) {
    var ids = {}, locked = {}, until = {};
    String(text || "").split(",").forEach(function (t) {
      var p = t.trim().split(":");
      if (p.length === 1 && p[0]) ids[p[0]] = true;
      else if (p.length === 2 && p[0] === "lock") locked[p[1]] = true;
      else if (p.length === 3 && p[0] === "until" && isFinite(Number(p[2]))) until[p[1]] = Number(p[2]) * 1000;
    });
    return FEATURES.concat(GAMES).map(function (g) {
      var id = g[0], mode = "ok";
      if (locked[id]) mode = "locked";
      else if (ids[id] && !(until[id] && until[id] <= now)) mode = "paused";
      return { id: id, title: g[1], feature: id.indexOf("f-") === 0, mode: mode, until: mode === "paused" ? until[id] : null };
    });
  }
  function noteFor(note, mode) {
    var t = String(note || "").trim().slice(0, 200);
    return t || (mode === "locked" ? LOCKED_NOTE : DEFAULT_NOTE);
  }

  function noteOf(g, note) {
    if (!g.feature) return noteFor(note, g.mode);
    var text = g.mode === "locked" ? FEATURE_LOCKED : FEATURE_PAUSED;
    return g.id === "f-home" ? text + " Laufende Schilder zeigen weiter an." : text;
  }

  /* Symbole: Linien wie in der App. Die Klassen a, b, c bewegt status-board.css, solange die Kachel „play“ trägt. */
  var ICONS = {
    "f-transit": '<path class="b" d="M2 21h20"/><g class="a"><rect x="5" y="4" width="14" height="13" rx="3"/><path d="M5 11h14M9 1.8h6M12 1.8V4M8.5 14.2h.01M15.5 14.2h.01"/></g>',
    "f-weather": '<g class="a"><circle cx="9" cy="8.5" r="3.4"/><path d="M9 2v1.2M9 13.8V15M2.5 8.5h1.2M14.3 8.5h1.2M4.4 3.9l.9.9M13.6 3.9l-.9.9M4.4 13.1l.9-.9"/></g><path class="b" d="M9.5 20h8a3.6 3.6 0 0 0 .5-7.1 5 5 0 0 0-9.4 1.2A3 3 0 0 0 9.500 20z"/>',
    "f-warnings": '<path d="M12 3.500 2.800 19.500h18.400z"/><path class="a" d="M12 9.500v4.500M12 16.900h.01"/>',
    "f-power": '<path class="a" pathLength="1" d="M13 2.500 5 13.500h6l-1 8 8-11h-6z"/>',
    "f-home": '<path d="M3.500 11.500 12 4l8.500 7.500M5.500 10v10h13V10"/><rect class="a" x="9.500" y="12.500" width="5" height="4.500" rx=".6"/>',
    "f-firmware": '<path class="a" d="M12 3v11M7.500 9.800 12 14.300l4.500-4.500"/><path d="M4 16.500V20h16v-3.500"/>',
    encounters: '<g class="a"><circle cx="7.500" cy="8" r="3"/><path d="M2 19.500a5.500 5.500 0 0 1 11 0"/></g><g class="b"><circle cx="16.500" cy="8" r="3"/><path d="M15 14.300a5.500 5.500 0 0 1 7 5.200"/></g>',
    bingo: '<rect x="3.500" y="3.500" width="17" height="17" rx="3"/><path d="M9.200 3.500v17M14.800 3.500v17M3.500 9.200h17M3.500 14.800h17"/><circle class="a" cx="6.400" cy="6.400" r="1.300"/><circle class="b" cx="12" cy="12" r="1.300"/><circle class="c" cx="17.600" cy="17.600" r="1.300"/>',
    buddy: '<path class="a" d="M12 2.800c4 0 7 6 7 10.700a7 7.300 0 0 1-14 0c0-4.700 3-10.700 7-10.700z"/><path class="b" d="M9 16.500c-.8-4 1.700-6.700 6-7 .5 4.300-1.700 7.200-6 7zM9 16.500l3-3.500"/>',
    memory: '<rect x="3" y="5.500" width="9" height="13" rx="2"/><g class="a"><rect x="13" y="5.500" width="8" height="13" rx="2"/><path d="M17 10v4M15 12h4"/></g>',
    halves: '<path class="a" d="M11 4.500a7.500 7.500 0 0 0 0 15z"/><path class="b" d="M13 4.500a7.500 7.500 0 0 1 0 15z"/>'
  };
  var LOCK = '<svg class="wb-lock" viewBox="0 0 24 24" aria-hidden="true"><path class="bow" d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5.500" y="11" width="13" height="9" rx="2.200"/></svg>';
  var PAUSE = '<svg class="wb-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7v10M15 7v10"/></svg>';
  var board = gameList && { tiles: {}, order: [] };

  /* Sperren gelten erst ab dem genannten Ende nicht mehr; Datum nur, wenn es nicht heute ist. */
  function until(ms) {
    try {
      var d = new Date(ms), today = d.toDateString() === new Date().toDateString();
      return d.toLocaleString("de-DE", today ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    } catch (e) { return ""; }
  }
  function stateText(g) {
    return g.mode === "ok" ? "Verfügbar" : g.mode === "locked" ? "Gesperrt" : g.until ? "Pausiert bis " + until(g.until) : "Pausiert";
  }

  function buildBoard(items) {
    gameList.textContent = "";
    [["Funktionen", true], ["Spiele", false]].forEach(function (group) {
      var box = el("section", "wb-group"), list = el("ul", "wb-tiles");
      box.appendChild(el("h3", null, group[0]));
      items.filter(function (g) { return g.feature === group[1]; }).forEach(function (g, i) {
        var li = el("li", "wb-tile"), icon = el("span", "wb-icon"), text = el("div", "wb-text"), state = el("span", "wb-state");
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = '<svg viewBox="0 0 24 24">' + ICONS[g.id] + "</svg>";
        text.appendChild(el("strong", null, g.title)); text.appendChild(state);
        var note = el("p", "wb-note"); note.hidden = true;
        li.style.setProperty("--i", i);
        li.appendChild(icon); li.appendChild(text); li.appendChild(note); list.appendChild(li);
        li.addEventListener("pointerenter", function () { play(li); });
        board.tiles[g.id] = { li: li, state: state, note: note, icon: icon, mode: null };
        board.order.push(g.id);
      });
      box.appendChild(list); gameList.appendChild(box);
    });
    watchBoard();
  }

  function play(li) {
    if (li.classList.contains("play") || !li.classList.contains("is-ok")) return;
    li.classList.add("play");
    setTimeout(function () { li.classList.remove("play"); }, 1900);
  }
  /* Ruhig: Es bewegt sich immer nur ein Symbol, und nur solange der Bereich zu sehen ist. */
  function watchBoard() {
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || !("IntersectionObserver" in window)) { gameList.classList.add("is-in"); return; }
    var seen = false, index = 0;
    new IntersectionObserver(function (entries) {
      seen = entries[entries.length - 1].isIntersecting;
      if (seen) gameList.classList.add("is-in");
    }, { threshold: 0.08 }).observe(gameList);
    setInterval(function () {
      if (!seen || document.visibilityState !== "visible" || !board.order.length) return;
      for (var n = 0; n < board.order.length; n++) {
        var tile = board.tiles[board.order[index++ % board.order.length]];
        if (tile.mode === "ok") { play(tile.li); return; }
      }
    }, 2200);
  }

  function updateBoard(items, note) {
    if (!board.order.length) buildBoard(items);
    items.forEach(function (g) {
      var tile = board.tiles[g.id], label = stateText(g);
      if (tile.state.textContent !== label) tile.state.textContent = label;
      if (tile.mode !== g.mode) {
        tile.li.className = "wb-tile t-" + g.id.replace("f-", "") + " is-" + g.mode + (tile.mode ? " is-changed" : "");
        var old = tile.icon.querySelector(".wb-mark");
        if (old) old.remove();
        if (g.mode !== "ok") { var mark = el("span", "wb-mark"); mark.innerHTML = g.mode === "locked" ? LOCK : PAUSE; tile.icon.appendChild(mark); }
        tile.mode = g.mode;
      }
      tile.note.hidden = g.mode === "ok";
      tile.note.textContent = g.mode === "ok" ? "" : noteOf(g, note);
    });
    gameList.hidden = false;
  }

  /* Das Schild: zeigt den Gesamtstand und baut sich bei einer Änderung neu auf wie echtes E-Ink. */
  var sign = $("[data-wb-sign]"), signText = "";
  function updateSign(items, bad) {
    if (!sign) return;
    var one = bad.length === 1, locked = bad.every(function (g) { return g.mode === "locked"; }), paused = bad.every(function (g) { return g.mode === "paused"; });
    var head = !bad.length ? "Alles läuft" : one ? bad[0].title : bad.length + " Bereiche";
    var sub = !bad.length ? "Alle Funktionen und Spiele sind verfügbar" : one ? stateText(bad[0]) : locked ? "Gesperrt" : paused ? "Pausiert" : "Pausiert oder gesperrt";
    var key = head + "|" + sub;
    sign.querySelector("[data-sign-time]").textContent = new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
    if (key === signText) return;
    var first = !signText; signText = key;
    var paint = function () {
      sign.querySelector("[data-sign-head]").textContent = head;
      sign.querySelector("[data-sign-sub]").textContent = sub;
      sign.querySelector("[data-sign-count]").textContent = (items.length - bad.length) + " von " + items.length + " verfügbar";
      sign.style.setProperty("--share", (items.length - bad.length) / items.length);
    };
    sign.classList.remove("refresh"); void sign.offsetWidth; sign.classList.add("refresh");
    if (first) paint(); else setTimeout(paint, 420);
  }

  function renderGames(games, note, updated) {
    var bad = games.filter(function (g) { return g.mode !== "ok"; });
    if (summary) {
      summary.textContent = bad.length ? (games.length - bad.length) + " von " + games.length + " Bereichen verfügbar" : "Alles verfügbar";
      panel.dataset.state = bad.length ? "limited" : "ok";
      if (navLink) {
        navLink.dataset.state = panel.dataset.state;
        navLink.title = summary.textContent;
      }
    }
    if (bar) {
      bar.textContent = "";
      var shell = el("div", "shell"), msg = el("span");
      if (!bad.length) {
        msg.appendChild(dot()); msg.appendChild(document.createTextNode("Alles verfügbar"));
      } else {
        var allPaused = bad.every(function (g) { return g.mode === "paused"; });
        msg.appendChild(dot(allPaused ? "is-paused" : "is-locked"));
        msg.appendChild(document.createTextNode(bad.map(function (g) { return g.title; }).join(", ") +
          (allPaused ? " vorübergehend pausiert" : " nicht verfügbar") + " – " + noteOf(bad[0], note)));
      }
      shell.appendChild(msg);
      var a = el("a", null, "Status ansehen"); a.href = "/status/"; shell.appendChild(a);
      bar.appendChild(shell); bar.hidden = false;
    }
    updateSign(games, bad);
    if (gameList) {
      updateBoard(games, note);
      if (stamp) stamp.textContent = "Abgerufen am " + fmt(Date.now()) + (updated ? " · Letzte Änderung am " + fmt(updated) : "");
    }
  }

  function dismissed(id) { try { return sessionStorage.getItem("wb-dismiss-" + id) === "1"; } catch (e) { return false; } }
  function dismiss(id) { try { sessionStorage.setItem("wb-dismiss-" + id, "1"); } catch (e) {} }

  function noticeBody(n, cls) {
    var body = el("div", cls);
    body.appendChild(el("strong", null, n.title));
    if (n.text) body.appendChild(el("span", null, n.text));
    var u = n.ctaUrl && safeUrl(n.ctaUrl);
    if (u) {
      body.appendChild(document.createTextNode(" "));
      var a = el("a", null, n.ctaLabel || "Mehr erfahren");
      a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer"; body.appendChild(a);
    }
    return body;
  }
  function renderNotices(list) {
    if (notices) {
      notices.textContent = "";
      var top = list.filter(function (n) { return !dismissed(n.key); })[0];
      if (top) {
        var box = el("div", "wb-notice k-" + top.kind), shell = el("div", "shell");
        box.setAttribute("role", top.kind === "important" ? "alert" : "status");
        shell.appendChild(noticeBody(top, "wb-notice-body"));
        var x = el("button", "wb-notice-close", "×"); x.type = "button"; x.setAttribute("aria-label", "Nachricht schließen");
        x.addEventListener("click", function () { dismiss(top.key); notices.hidden = true; notices.textContent = ""; });
        shell.appendChild(x); box.appendChild(shell); notices.appendChild(box); notices.hidden = false;
      } else notices.hidden = true;
    }
    if (noticeList) {
      noticeList.textContent = "";
      if (!list.length) noticeList.appendChild(el("p", "wb-empty", "Aktuell gibt es keine Nachrichten."));
      list.forEach(function (n) { noticeList.appendChild(noticeBody(n, "wb-list-notice k-" + n.kind)); });
    }
  }

  function hideAll() {
    if (summary) {
      summary.textContent = "Verfügbarkeit unbekannt";
      panel.dataset.state = "unknown";
      if (navLink) {navLink.dataset.state = "unknown";navLink.title = summary.textContent;}
    }
    if (bar) { bar.hidden = true; bar.textContent = ""; }
    if (notices) { notices.hidden = true; notices.textContent = ""; }
    if (gameList) gameList.hidden = true;
    if (sign) {
      signText = "";
      sign.querySelector("[data-sign-head]").textContent = "Status";
      sign.querySelector("[data-sign-sub]").textContent = "Gerade nicht abrufbar";
      sign.querySelector("[data-sign-count]").textContent = "Bitte später erneut versuchen";
      sign.style.setProperty("--share", 0);
    }
    if (stamp) stamp.textContent = "";
    if (noticeList) noticeList.textContent = "";
    if (offline) offline.hidden = false;
  }

  function normalizeNotices(records, now) {
    var kinds = { news: 1, update: 1, maintenance: 1, important: 1 };
    return records.map(function (r) {
      var k = val(r, "kind");
      return {
        key: (r.recordName || "") + ":" + (val(r, "updatedAt") || ""),
        status: val(r, "status"), website: val(r, "website"),
        title: String(val(r, "title") || "").slice(0, 200), text: String(val(r, "text") || "").slice(0, 1000),
        kind: kinds[k] ? k : "news",
        ctaLabel: String(val(r, "ctaLabel") || "").slice(0, 60), ctaUrl: val(r, "ctaUrl"),
        priority: Number(val(r, "priority")) || 0, updated: Number(val(r, "updatedAt")) || 0,
        start: val(r, "startAt"), end: val(r, "endAt")
      };
    }).filter(function (n) {
      return n.status === "published" && n.website === "show" && n.title &&
        (!n.start || n.start <= now) && (!n.end || n.end > now);
    }).sort(function (a, b) { return b.priority - a.priority || b.updated - a.updated; });
  }

  function demoData() {
    var now = Date.now();
    var f = function (o) { var r = { recordName: o.n, fields: {} }; Object.keys(o.f).forEach(function (k) { r.fields[k] = { value: o.f[k] }; }); return r; };
    return {
      games: { blocked: /ok=1/.test(location.search) ? "" : "f-home,lock:f-home,f-power,until:f-power:" + Math.floor((now + 5400000) / 1000) + ",bingo,until:bingo:" + Math.floor((now + 7200000) / 1000), note: "Wir verbessern gerade die Rundenauswertung.", updated: now - 600000 },
      notices: [
        f({ n: "demo1", f: { status: "published", website: "show", title: "Geplante Wartung", text: "Am Samstag ist die Rangliste kurz nicht erreichbar.", kind: "maintenance", priority: 5, ctaLabel: "Mehr dazu", ctaUrl: "https://workbadge.de/" } }),
        f({ n: "demo2", f: { status: "published", website: "show", title: "Neue App-Version", text: "Verbesserungen für Autopilot und Spiele.", kind: "update", priority: 1 } })
      ]
    };
  }

  function loadCloudKit() {
    if (window.CloudKit) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = "https://cdn.apple-cloudkit.com/ck/2/cloudkit.js"; s.async = true;
      s.onload = res; s.onerror = function () { rej(new Error("load")); };
      document.head.appendChild(s);
    });
  }
  function getDb() {
    if (db) return db;
    window.CloudKit.configure({ containers: [{ containerIdentifier: cfg.containerIdentifier, apiTokenAuth: { apiToken: cfg.apiToken, persist: false }, environment: cfg.environment || "production" }] });
    db = window.CloudKit.getDefaultContainer().publicCloudDatabase;
    return db;
  }
  function fetchLive() {
    return withTimeout(loadCloudKit().then(function () {
      var d = getDb();
      return Promise.all([
        d.fetchRecords([{ recordName: "games" }]).catch(function () { return null; }),
        d.performQuery({ recordType: "WorkBadgeAnnouncement", filterBy: [{ fieldName: "status", comparator: "EQUALS", fieldValue: { value: "published" } }] }).catch(function () { return null; })
      ]);
    })).then(function (r) {
      var rec = r[0] && (r[0].records || [])[0], ok = rec && !rec.serverErrorCode && rec.fields;
      return {
        games: ok ? { blocked: val(rec, "blocked"), note: val(rec, "note"), updated: val(rec, "updatedAt") || (rec.modified && rec.modified.timestamp) } : null,
        notices: r[1] && !r[1].hasErrors && r[1].records ? r[1].records.filter(function (x) { return !x.serverErrorCode; }) : null
      };
    });
  }

  var pending;
  function run() {
    if (pending) return pending;
    if (refresh) {refresh.disabled = true;refresh.textContent = "Wird aktualisiert …";}
    pending = (demo ? Promise.resolve(demoData()) : fetchLive()).then(function (d) {
      var now = Date.now();
      if (d.games) {
        renderGames(parseBlocked(d.games.blocked, now), d.games.note, d.games.updated);
        if (offline) offline.hidden = true;
      } else hideAll();
      if (d.notices) renderNotices(normalizeNotices(d.notices, now));
      else if (noticeList) noticeList.textContent = "Meldungen sind gerade nicht abrufbar.";
    }).catch(hideAll).then(function () {
      lastLoad = Date.now(); pending = null;
      if (refresh) {refresh.disabled = false;refresh.textContent = "Jetzt aktualisieren";}
    });
    return pending;
  }
  function schedule() {
    clearTimeout(timer);
    if (document.visibilityState !== "visible") return;
    timer = setTimeout(function () { run().then(schedule); }, Math.max(0, EVERY - (Date.now() - lastLoad)));
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "visible") { clearTimeout(timer); return; }
    if (Date.now() - lastLoad >= EVERY) run().then(schedule); else schedule();
  });

  if (demo) {
    var m = $("[data-wb-demo]");
    if (m) m.hidden = false;
    else if (bar) bar.insertAdjacentElement("beforebegin", el("div", "wb-demo", "Demo-Modus mit Beispieldaten (?statusdemo=1)"));
  }
  if (refresh) refresh.onclick = function () {run().then(schedule);};
  run().then(schedule);
})();
