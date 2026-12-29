// Klingel-Code: zeigt die Türnachricht und gibt auf Wunsch Bescheid. Keine Cookies, keine Zählung, nichts wird gespeichert.
(function () {
  'use strict';
  // Adresse des Serverdienstes. Leer = noch nicht online.
  var SERVICE = 'https://workbadge-klingel.6v5cfjptc6.workers.dev';
  var de = !/^(?!de)/i.test(navigator.language || 'de');
  var T = de ? {
    text: 'Gerade geht niemand an die Tür. Möchtest du Bescheid geben?', back: 'Zurück um ',
    send: 'Bescheid geben', sending: 'Wird gesendet …', no: 'Nicht nötig', foot: 'Ohne App und ohne Anmeldung',
    sent: 'Nachricht gesendet', at: 'Heute um ', clock: ' Uhr', again: function (m) { return 'Erneut möglich in ' + (m === 1 ? '1 Minute' : m + ' Minuten'); },
    wait: 'Es wurde gerade schon Bescheid gegeben.', quiet: 'Die Klingel ist gerade stumm. Bitte versuche es später noch einmal.', full: 'Heute wurde schon oft Bescheid gegeben. Bitte versuche es morgen wieder.',
    bye: 'Alles klar', byeText: 'Es wurde nichts gesendet. Du kannst die Seite schließen.',
    off: 'Klingel ist aus', offText: 'Dieser Code gilt gerade nicht.', fail: 'Keine Verbindung', failText: 'Das hat gerade nicht geklappt. Bitte versuche es noch einmal.', retry: 'Noch einmal versuchen', privacy: 'Datenschutz'
  } : {
    text: 'Nobody is answering the door right now. Would you like to let them know?', back: 'Back at ',
    send: 'Let them know', sending: 'Sending …', no: 'Not needed', foot: 'No app, no sign-in',
    sent: 'Message sent', at: 'Today at ', clock: '', again: function (m) { return 'Possible again in ' + (m === 1 ? '1 minute' : m + ' minutes'); },
    wait: 'Someone has just let them know.', quiet: 'The bell is silent right now. Please try again later.', full: 'The bell has been used often today. Please try again tomorrow.',
    bye: 'All right', byeText: 'Nothing was sent. You can close this page.',
    off: 'Bell is off', offText: 'This code is not active right now.', fail: 'No connection', failText: 'That did not work. Please try again.', retry: 'Try again', privacy: 'Privacy'
  };
  var $ = function (name) { return document.querySelector('[data-' + name + ']'); };
  var main = document.querySelector('main');
  var code = decodeURIComponent(location.hash.slice(1)).toUpperCase(), timer = 0, action = null;
  document.documentElement.lang = de ? 'de' : 'en';
  $('no').textContent = T.no; $('privacy').textContent = T.privacy;

  function time(date) { return date.toLocaleTimeString(de ? 'de-DE' : 'en-GB', { hour: '2-digit', minute: '2-digit' }); }
  // Alles läuft über textContent: Die Nachricht kann nie als HTML wirken.
  function show(v) {
    clearInterval(timer); main.setAttribute('aria-busy', 'false');
    $('tick').hidden = !v.tick; $('title').textContent = v.title; $('text').textContent = v.text || '';
    $('back').hidden = !v.back; $('back').textContent = v.back || '';
    $('no').hidden = !v.ask;
    action = v.action || null; $('send').hidden = !action; $('send').disabled = false; $('send').textContent = v.button || T.send;
    $('foot').textContent = v.foot || '';
  }
  function countdown(seconds, done) {
    var end = Date.now() + seconds * 1000;
    function tick() {
      var left = end - Date.now();
      if (left <= 0) { clearInterval(timer); if (done) done(); else $('foot').textContent = ''; return; }
      $('foot').textContent = T.again(Math.ceil(left / 60000));
    }
    tick(); timer = setInterval(tick, 1000);
  }
  function off() { show({ title: T.off, text: T.offText }); }
  function fail(again) { show({ title: T.fail, text: T.failText, action: again, button: T.retry }); }
  function call(method) {
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 12000);
    return fetch(SERVICE + '/k/' + code, { method: method, signal: stop.signal, cache: 'no-store', credentials: 'omit' })
      .then(function (r) { return r.json(); }).finally(function () { clearTimeout(t); });
  }
  function sign(data) {
    var back = data.back ? new Date(data.back) : null;
    var v = { title: data.text, back: back ? (back.toDateString() === new Date().toDateString() ? T.back + time(back) : T.back + back.toLocaleDateString(de ? 'de-DE' : 'en-GB', { day: '2-digit', month: '2-digit' }) + ' ' + time(back)) : '' };
    if (data.state === 'ready') { v.text = T.text; v.ask = true; v.action = send; v.foot = T.foot; show(v); }
    else { v.text = T[data.state] || T.failText; show(v); if (data.state === 'wait') countdown(data.wait, load); }
  }
  function handle(data) {
    if (data.state === 'off') off();
    else if (data.state === 'sent') { show({ tick: true, title: T.sent, text: T.at + time(new Date()) + T.clock }); countdown(data.wait); }
    else if (data.text) sign(data);
    else throw new Error('Antwort');
  }
  function load() {
    main.setAttribute('aria-busy', 'true');
    call('GET').then(handle).catch(function () { fail(load); });
  }
  function send() {
    $('send').disabled = true; $('send').textContent = T.sending; $('no').hidden = true;
    call('POST').then(handle).catch(function () { fail(load); });
  }
  $('send').addEventListener('click', function () { if (action) action(); });
  $('no').addEventListener('click', function () { show({ title: T.bye, text: T.byeText }); });
  addEventListener('hashchange', function () { location.reload(); });
  if (!SERVICE || !/^[0-9A-HJKMNP-TV-Z]{15}$/.test(code)) off(); else load();
})();
