(() => {
  'use strict';
  const all=(s,el=document)=>Array.from(el.querySelectorAll(s));
  const set=(button,yes)=>button.setAttribute('aria-pressed',String(yes));
  function openNote(){
    const id=location.hash.slice(1);
    if(id==='tools'||id==='approach'){
      document.querySelector('.notes').open=true;
      document.getElementById(id)?.scrollIntoView();
    }
  }
  window.addEventListener('hashchange',openNote);
  openNote();
  all('[data-switch]').forEach(box=>{
    const picks=all('[data-pick]',box);
    picks.forEach(p=>p.onclick=()=>{
      picks.forEach(q=>set(q,p===q));
      all('[data-frame]',box).forEach(el=>{el.hidden=el.dataset.frame!==p.dataset.pick});
    });
  });
  all('.fullfig img').forEach(img=>{
    function show(){
      img.classList.toggle('loaded',img.naturalWidth>0);
      if(img.naturalWidth===0){
        const art=img.closest('.fullfig');
        const n=art.parentElement.dataset.frame;
        const ref=art.closest('.feature').querySelector('.gtext[data-frame="'+n+'"] .detailref');
        if(ref){art.href=ref.href;art.querySelector('.openfig').textContent='View source ↗';}
      }
    }
    img.addEventListener('error',show);img.addEventListener('load',show);
    if(img.complete)show();
  });
  all('[data-angle]').forEach(box=>{
    const img=box.querySelector('.fixed');
    const buttons=all('[data-view]',box);
    const turn=box.querySelector('.turn');
    const spin=box.querySelector('.spins');
    let frame=0;
    buttons.forEach((btn,i)=>btn.addEventListener('click',()=>{
      img.src='../assets/'+btn.dataset.view;
      img.hidden=false;
      if(spin)spin.hidden=true;
      frame=i===1?4:0;
      if(turn)turn.setAttribute('aria-label','Binder and Lys-LCA. '+btn.textContent+' view. Use left or right arrows to rotate.');
      buttons.forEach(b=>set(b,btn===b));
    }));
    const ngl=box.querySelector('#protein-stage');
    if(ngl){
      const update=()=>{
        const live=ngl.classList.contains('ready');
        document.querySelector('[data-model-tip]').textContent=live?'Drag to rotate. Switch between ribbons and molecular surfaces.':'Select a view to inspect this predicted structure.';
      };
      new MutationObserver(update).observe(ngl,{attributes:true,attributeFilter:['class']});
      update();
    }
    if(!turn)return;
    const sheet=new Image();
    sheet.onload=()=>{
      turn.classList.add('enabled');
      document.querySelector('[data-drag-hint]').textContent='Drag left or right to rotate, or choose a view below the model.';
      spin.style.backgroundImage='url("'+sheet.src+'")';
      function pose(n){
        frame=(n%16+16)%16;
        spin.style.backgroundPosition=((frame%4)*100/3)+'% '+(Math.floor(frame/4)*100/3)+'%';
        spin.hidden=false;img.hidden=true;
        buttons.forEach((b,k)=>set(b,(k===0&&frame===0)||(k===1&&frame===4)));
        turn.setAttribute('aria-label','Binder and Lys-LCA at '+(frame*22.5)+' degrees. Use left or right arrows to rotate.');
      }
      let gesture=null;
      turn.addEventListener('pointerdown',e=>{
        if(e.button!==0 || !e.isPrimary)return;
        gesture={id:e.pointerId,x:e.clientX,start:frame};
        turn.setPointerCapture(e.pointerId);
      });
      turn.addEventListener('pointermove',e=>{
        if(!gesture||gesture.id!==e.pointerId)return;
        const inc=Math.round((e.clientX-gesture.x)/Math.max(9,Math.min(22,turn.clientWidth/19)));
        if(inc||!spin.hidden)pose(gesture.start+inc);
      });
      turn.addEventListener('lostpointercapture',()=>{gesture=null});
      turn.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault();
        pose(frame+(e.key==='ArrowLeft'?-1:1));
      });
    };
    sheet.src='../assets/ptm-rotate.webp';
  });
})();
