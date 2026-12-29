const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motion = () => window.gsap && !reduced.matches;
function replaceImage(el, src, alt) {
  el.src = 'media/' + src;
  el.alt = alt;
  if (motion()) gsap.fromTo(el,{opacity:.25,y:9},{opacity:1,y:0,duration:.36,overwrite:true});
}

const burger=$('#burger'), menu=$('nav');
function toggle(open){
  burger.setAttribute('aria-expanded',open);
  menu.classList.toggle('open',open);
}
burger.onclick=()=>toggle(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!burger.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && menu.classList.contains('open')){toggle(false);burger.focus()}});
function updateMenu(){
  const current=all('main section').filter(s=>s.getBoundingClientRect().top<=innerHeight*.35).pop();
  const id=current?.classList.contains('route')?'rooms':({entdecken:'start',alltag:'funktionen',einsatz:'app'})[current?.id]||current?.id;
  all('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id));
}
addEventListener('scroll',updateMenu,{passive:true});updateMenu();

const film=$('dialog'), video=$('video');
$('#play').onclick=()=>{film.showModal();video.play().catch(()=>{})};
$('dialog button').onclick=()=>film.close();
film.onclick=e=>{if(e.target===film)film.close()};
film.onclose=()=>video.pause();

const slides=[['badge.webp',$('#heroBadge').alt],['product-status.webp','Hinweis – Bitte kurz anklopfen'],['product-focus.webp','Fokuszeit mit Countdown']];
let slide=0;
function advance(step){
  slide=(slide+step+slides.length)%slides.length;
  replaceImage($('#heroBadge'),...slides[slide]);
  $('#heroBadge').style.scale=slide?'1.16':'1';
  $('#count').textContent='0'+(slide+1);
  $('.line b').style.width=(slide+1)*100/3+'%';
}
all('.controls button').forEach((el,i)=>el.onclick=()=>advance(i?1:-1));
let touchX;
$('#start').addEventListener('touchstart',e=>touchX=e.touches[0].clientX,{passive:true});
$('#start').addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>70)advance(dx>0?-1:1)},{passive:true});

const modes=all('.choices button');
const template=id=>'display-'+id+'.png?v=2';
let chosen;
function choose(button){
  chosen=button;
  all('#tiles button').forEach(el=>el.setAttribute('aria-pressed',el===button));
  replaceImage($('#preview'),template(button.dataset.id),button.textContent);
  $('.sample small').textContent='Beispiel-Badge';
}
modes.forEach(button=>{
  const id=button.dataset.id;
  button.onclick=()=>{
    modes.forEach(el=>{el.setAttribute('aria-expanded',el===button);el.nextElementSibling.hidden=el!==button});
    replaceImage($('#display'),template(id),button.textContent);
  };
  const tile=document.createElement('button');
  tile.dataset.id=id;
  tile.innerHTML='<img src="media/'+template(id)+'" alt="">'+button.textContent;
  tile.onclick=()=>choose(tile);$('#tiles').append(tile);
});
choose($('#tiles button:nth-child(2)'));
$('#send').onclick=()=>{
  replaceImage($('#result'),template(chosen.dataset.id),chosen.textContent);
  $('.sample small').textContent='Übertragen ✓';
};
all('[data-view]').forEach(button=>button.onclick=()=>{
  all('[data-view]').forEach(el=>el.setAttribute('aria-pressed',el===button));
  replaceImage($('.views img'),button.dataset.view+'.webp',button.textContent);
});

if(window.gsap && window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ignoreMobileResize:true});
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
    gsap.from('.intro > *',{opacity:0,y:24,duration:.75,stagger:.09,ease:'power3.out'});
    gsap.from('#heroBadge',{opacity:0,y:55,rotation:7,duration:1.15,ease:'power3.out'});
    gsap.timeline({scrollTrigger:{trigger:'.route',start:'top 92%',end:'bottom 60%',scrub:.35}})
      .from('.route svg',{opacity:.35,scale:.82,stagger:.5,duration:.45},0)
      .fromTo('.route li:not(:last-child)',{'--sent':'0%'},{'--sent':'100%',stagger:.5,duration:.5},.15);
    gsap.timeline({scrollTrigger:{trigger:'#start',start:'top top',end:'bottom top',scrub:.6}})
      .to('.float',{yPercent:33,rotation:13,scale:1.14,ease:'none'},0)
      .to('.studio',{scale:1.06,yPercent:4,ease:'none'},0)
      .to('.shade',{opacity:0},0)
      .to('.intro',{yPercent:-16,opacity:0},0);
    all('.pad h2,#rooms h2,#einsatz h2,.phone,.sample').forEach(el=>{
      gsap.from(el,{y:42,opacity:0,duration:.85,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 96%'}});
    });
    for(const trigger of ['#rooms','#einsatz']){
      gsap.fromTo(trigger+' > img',{scale:1.13,yPercent:-4},{scale:1.13,yPercent:4,ease:'none',scrollTrigger:{trigger,start:'top bottom',end:'bottom top',scrub:true}});
    }
  });
  const stage=$('#model');
  function script(src){
    return new Promise((ok,fail)=>{const s=document.createElement('script');s.src='media/'+src;s.onload=ok;s.onerror=fail;document.head.append(s)});
  }
  async function build(){
    await Promise.all([script('three.min.js'),script('model.js')]);
    const T=window.THREE;
    const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(2,devicePixelRatio));
    const camera=new T.OrthographicCamera(-60,60,43,-43,.1,500);
    camera.position.z=180;
    const scene=new T.Scene(), product=new T.Group();
    scene.add(product);
    const buf=Uint8Array.from(atob(window.workBadgeGLB),c=>c.charCodeAt(0)).buffer;
    delete window.workBadgeGLB;
    const gltf=await new THREELoader.GLTFLoader().parseAsync(buf,'');
    gltf.scene.scale.setScalar(1000);
    product.add(gltf.scene);
    const map=await new T.TextureLoader().loadAsync('media/display-name.png?v=2');
    map.flipY=false;map.colorSpace=T.SRGBColorSpace;
    const parts=[];
    gltf.scene.traverse(o=>{
      if(!o.isMesh)return;
      if(o.material.map || o.name.includes('E-Ink-Anzeige'))o.material=new T.MeshBasicMaterial({map});
      else {
        o.geometry=THREEUtils.toCreasedNormals(o.geometry,Math.PI*.22);
        o.material.side=T.DoubleSide;
      }
      const offset=/vorne/.test(o.name)?30:/Magnethalterung/.test(o.name)?-37:/hinten|Schrauben/.test(o.name)?-17:0;
      parts.push({o,z:o.position.z,offset:offset/1000});
    });
    scene.add(new T.HemisphereLight(0xfffcf8,0x899f96,1.52));
    const key=new T.DirectionalLight(0xfffcf4,2.4);key.position.set(-5,7,6);scene.add(key);
    const rim=new T.DirectionalLight(0xddfff6,2);rim.position.set(1,3,-4);scene.add(rim);
    const state={progress:0};
    function draw(){
      const p=state.progress,opened=1-Math.min(p*1.55,1);
      parts.forEach(({o,z,offset})=>o.position.z=z+opened*offset);
      product.rotation.set(.28-.18*p,-.86+p*.99,-.11+.15*p);
      product.scale.setScalar(.91+.34*p);
      renderer.render(scene,camera);
    }
    function size(){renderer.setSize(stage.clientWidth,stage.clientHeight,false);draw()}
    size();stage.append(renderer.domElement);$('#model img').hidden=true;$('#model img').style.display='none';
    new ResizeObserver(size).observe(stage);
    gsap.to(state,{progress:1,ease:'none',onUpdate:draw,scrollTrigger:{trigger:'#entdecken',start:'top 12%',end:'bottom 105%',scrub:.4}});
  }
  const lazy=new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting&&motion()&&(innerHeight>710 || (innerWidth>800 && innerHeight>610))){
      lazy.disconnect();build().catch(err=>{console.warn(err);stage.classList.add('still')});
    }
  },{rootMargin:'500px'});
  lazy.observe(stage);
}

