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
  const publications = $('.bibliography');
  if (navigator.clipboard?.writeText) {
    for (const card of publications.querySelectorAll('article[id]')) {
      const copy = $('.cite',card), status = $('.copy-status',card);
      copy.hidden = false;
      const title = $('h3',card).textContent.trim().replace('tRNAVal−CAC', 'tRNA Val-CAC');
      const citation = $('.byline',card).textContent + '. ' + title + '. ' +
        $('.masthead',card).textContent + '. Published online ' +
        $('time',card).title + '. ' + $('.paper',card).href;
      let reset;
      copy.onclick = async () => {
        clearTimeout(reset);
        try {
          await navigator.clipboard.writeText(citation);
          status.textContent = 'Copied';
        } catch {
          status.textContent = 'Select the text below to copy it.';
          let field = $('textarea',card);
          if (!field) {
            field = document.createElement('textarea');
            field.readOnly = true;
            field.setAttribute('aria-label','Citation');
            status.after(field);
          }
          field.value = citation;
          field.select();
        }
        reset = setTimeout(() => { status.textContent = ''; }, 3000);
      };
    }
  }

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

  nav.addEventListener('click',e=>{if(e.target.getAttribute('href')==='#research')filter('all');});
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape' && nav.classList.contains('open')){setMenu(false);menu.focus();}
  });
})();
