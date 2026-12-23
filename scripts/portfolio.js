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

  // The navigation link and the illustrated button open the same album.
  const album = $('#hobby-book');
  const navEntry = $('a[href="#beyond-the-lab"]',nav);
  const albumEntry = $('.beyond-entry');
  if (album && album.showModal) {
    const tabs = Array.from(album.querySelectorAll('[role="tab"]'));
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    let current = 0, trigger;
    const select = (index, focus = true) => {
      current = (index + tabs.length) % tabs.length;
      tabs.forEach((tab,i) => {
        tab.setAttribute('aria-selected', String(i === current));
        tab.tabIndex = i === current ? 0 : -1;
        panels[i].hidden = i !== current;
      });
      if (focus) tabs[current].focus({preventScroll: true});
    };
    navEntry.setAttribute('aria-haspopup','dialog');
    navEntry.setAttribute('aria-controls',album.id);
    for (const item of [albumEntry,navEntry]) {
      item.addEventListener('click',event => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        trigger = item;
        if (nav.classList.contains('open')) {
          setMenu(false);
          trigger = menu;
        }
        select(0,false);
        album.showModal();
        tabs[0].focus({preventScroll: true});
      });
    }
    // The map's return link opens the same panel as the illustrated entry.
    if (location.hash === '#beyond-the-lab') albumEntry.click();
    album.addEventListener('close',() => trigger?.focus({preventScroll:true}));
    album.addEventListener('click',event => {
      if (event.target !== album) return;
      const b = album.getBoundingClientRect();
      if (event.clientX < b.left || event.clientX > b.right ||
          event.clientY < b.top || event.clientY > b.bottom) album.close();
    });
    tabs.forEach((tab,i) => tab.addEventListener('click',() => select(i)));
    $('.hobby-tabs',album).addEventListener('keydown',event => {
      const next = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(next,event.key)) return;
      event.preventDefault();
      select(next[event.key]);
    });
    // Let a horizontal swipe switch illustrations without opening the map.
    let origin, swiped = false;
    $('.open-atlas',album).addEventListener('click',event => {
      if (swiped && event.detail) event.preventDefault();
    });
    album.addEventListener('pointerdown',event => {
      swiped = false;
      origin = event.isPrimary && event.target.closest('.postcard') ? event : null;
    });
    album.addEventListener('pointercancel',() => { origin = null; });
    album.addEventListener('pointerup',event => {
      if (!origin || origin.pointerId !== event.pointerId) return;
      const x = event.clientX - origin.clientX, y = event.clientY - origin.clientY;
      origin = null;
      if (Math.abs(x) > Math.max(36, 1.5 * Math.abs(y))) {
        swiped = true;
        select(current - Math.sign(x));
      }
    });
  }
})();
