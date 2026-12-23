(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const menu = $('#menubtn'), nav = $('#navigation');
  function setMenu(open){
    menu.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('open',open);
  }
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  document.addEventListener('click',e=>{if (!menu.contains(e.target)) setMenu(false);});
  const filters = [...document.querySelectorAll('[data-filter]')];
  const projects = [...document.querySelectorAll('.project')];
  function filter(group){
    filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===group)));
    projects.forEach(item=>{item.hidden=group!=='all' && group!==item.dataset.group;});
  }
  filters.forEach(btn=>btn.addEventListener('click',()=>filter(btn.dataset.filter)));
  function handleGroupLink(){
    const target=projects.find(p=>p.id && '#'+p.id === location.hash);
    if(target){filter(target.dataset.group);target.scrollIntoView({block:'start'});}
    else if(location.hash==='#research')filter('all');
  }
  handleGroupLink();
  window.addEventListener('hashchange',handleGroupLink);
  const player = $('#mosaic'), video=$('video',player), play=$('.play',player);
  const range=$('#scrub'), elapsed=$('#elapsed'), expand=$('.expand',player);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let manual=false, autoResume=false, pending=null, frame=0, visible=false;
  const dataSaving=navigator.connection?.saveData;
  const end=()=>video.duration||12;
  const position=()=>pending??video.currentTime;
  function time(t){return '0:'+String(Math.floor(t+.01)).padStart(2,'0');}
  function paint(){
    const t=position();
    range.value=String(t);
    range.style.setProperty('--end', (t/end()*100)+'%');
    elapsed.textContent=time(t);
    range.setAttribute('aria-valuetext',time(t)+' of 0:12');
  }
  function update(){
    const state = !video.paused && !video.ended ? 'pause' : video.ended||position()>=end()-.015?'replay':'play';
    play.dataset.state=state;
    play.setAttribute('aria-label',state[0].toUpperCase()+state.slice(1)+' animation');
    play.title=play.getAttribute('aria-label');
    paint();
    cancelAnimationFrame(frame);
    if (state==='pause')frame=requestAnimationFrame(tick);
  }
  function tick(){
    paint();
    if (!video.paused)frame=requestAnimationFrame(tick);
  }
  function run(){
    if (video.ended || position()>=end()-.015)video.currentTime=0;
    video.muted=true;
    video.play().catch(()=>update());
  }
  function toggle(){
    manual=true;autoResume=false;
    if(video.paused || video.ended)run();else video.pause();
  }
  function seek(t){
    manual=true;autoResume=false;
    video.pause();
    if (video.readyState<1){
      const first=pending===null;
      pending=t;
      if(first)video.load();
    }else {pending=null;video.currentTime=t;}
    update();
  }
  range.addEventListener('input',()=>seek(+range.value));
  video.addEventListener('loadedmetadata',()=>{
    range.max=String(end());
    if(pending!==null)seek(pending);
  });
  play.onclick=toggle;
  $('.orbit').onclick=toggle;
  ['play','playing','pause','ended','seeked','loadeddata'].forEach(name=>video.addEventListener(name,update));
  video.addEventListener('error',()=>{
    const image=new Image();
    image.alt=video.getAttribute('aria-label');
    image.src=video.poster;
    image.style='width:100%;height:100%;object-fit:cover';
    video.replaceWith(image);
    $('.deck').hidden=true;$('.fallback').hidden=false;
    $('.orbit').onclick=null;$('.orbit').style.cursor='auto';
  });
  let started=false;
  function watch(){
    if(document.hidden||!visible){
      if(!video.paused){autoResume=true;video.pause();}
    }else if(autoResume||(!started&&!manual&&!reduce.matches&&!dataSaving)){
      started=true;autoResume=false;run();
    }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{visible=entries[0].intersectionRatio>.24;watch();},{threshold:[0,.25]}).observe(player);
  }else{visible=true;watch();}
  document.addEventListener('visibilitychange',watch);
  function zoom(wide){
    player.classList.toggle('is-wide',wide);
    for(const el of document.querySelectorAll('.topbar, .introtext, main > section:not(.hero), footer,.skip'))el.inert=wide;
    expand.title=wide?'Close enlarged video':'Expand video';
    expand.setAttribute('aria-label',expand.title);
    expand.setAttribute('aria-expanded',String(wide));
    expand.focus({preventScroll:true});
  }
  expand.onclick=()=>zoom(!player.classList.contains('is-wide'));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(player.classList.contains('is-wide'))zoom(false);
      else if(nav.classList.contains('open')){setMenu(false);menu.focus();}
    }
    if(player.classList.contains('is-wide') && e.target!==range){
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();
        seek(Math.min(end(),Math.max(0,position()+(e.key==='ArrowLeft'?-0.5:0.5))));
      }
    }
  });
  update();
})();
