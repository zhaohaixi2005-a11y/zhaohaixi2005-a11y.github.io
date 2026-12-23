// Each occurrence presents the same film, only while it is onscreen.
document.querySelectorAll('[data-motion]').forEach(box=>{
  const film=box.querySelector('video'),again=box.querySelector('.again');
  const stages=Array.from(box.querySelectorAll('[data-still]'));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let state=reduce.matches||navigator.connection?.saveData?'still':'new', visible=false;
  let session=0,pending=null;
  function showButton(){again.hidden=!['still','done'].includes(state)}
  function selectStage(i){
    stages.forEach((s,k)=>{s.setAttribute('aria-pressed',String(i===k));});
  }
  function track(){
    if(state!=='playing')return;
    const t=film.currentTime;
    selectStage(t<1.6?0:t<7?1:2);
  }
  function run(restart){
    const current=++session;
    pending=null;state='playing';showButton();
    if(restart){film.currentTime=0;selectStage(0)}
    film.muted=true;
    film.play().catch(()=>{
      if(current!==session||state!=='playing')return;
      state='still';showButton();selectStage(2);
    });
  }
  function update(){
    if(!visible||document.hidden){
      if(state==='playing'&&!film.ended){session++;state='outside';film.pause()}
    }else if(state==='new'||state==='outside')run(false);
  }
  function sample(t,i){
    session++; state='still';film.pause();
    if(film.readyState>0){film.currentTime=t;pending=null}
    else {pending=t;film.load()}
    selectStage(i);showButton();
  }
  stages.forEach((s,i)=>s.addEventListener('click',()=>sample(+s.dataset.still,i)));
  again.addEventListener('click',()=>run(true));
  film.addEventListener('loadedmetadata',()=>{if(pending!==null){film.currentTime=pending;pending=null}});
  film.addEventListener('timeupdate',track);
  film.addEventListener('ended',()=>{state='done';selectStage(2);showButton()});
  function fallback(){
    session++;state='unavailable';showButton();selectStage(2);
    stages.forEach(s=>{s.disabled=true});
    const note=box.querySelector('.filmFallback');
    if(note)note.hidden=false;
    const img=new Image();img.className='filmPoster';img.alt=film.getAttribute('aria-label');img.src=film.poster;
    film.replaceWith(img);
  }
  film.addEventListener('error',fallback,{once:true});
  let failed=0;
  film.querySelectorAll('source').forEach(s=>s.addEventListener('error',()=>{
    if(++failed===film.querySelectorAll('source').length||!s.nextElementSibling)fallback();
  },{once:true}));
  document.addEventListener('visibilitychange',update);
  window.addEventListener('pageshow',update);
  showButton();selectStage(2);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([e])=>{visible=e.isIntersecting&&e.intersectionRatio>=.2;update()},{threshold:[0,.2]}).observe(film);
  }else {visible=true;update()}
});
