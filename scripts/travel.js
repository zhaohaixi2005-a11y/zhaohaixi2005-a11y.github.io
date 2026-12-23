(() => {
  'use strict';
  // Positions in the world and Europe maps (1200 × 560), then in the album
  // silhouette (320 × 240). Country anchors label regions, not specific cities.
  // Each photo is {src: '...', alt: '...', caption: '...'} relative to /travel/.
  const destinations = {
    austria: {
      name: 'Austria', country: 'Austria', photos: [],
      world: [636.67, 118.58], europe: [736.83, 210.71],
      label: { world: [67, 16], europe: [76, 28], small: [82, 24] }
    },
    france: {
      name: 'France', country: 'France', photos: [],
      world: [606.43, 121.73], europe: [411.78, 249.7],
      label: { world: [37, 15], europe: [23, 32], small: [18, 25] }
    },
    munich: {
      name: 'Munich', country: 'Germany', photos: [], city: [177.91, 197.91],
      world: [630.01, 116.8], europe: [666.34, 188.33],
      label: { world: [53, 6], europe: [49, 14], small: [48, 10] }
    },
    rome: {
      name: 'Rome', country: 'Italy', photos: [], city: [159.36, 123.87],
      world: [633.5, 137.66], europe: [692.47, 435.41],
      label: { world: [55, 47], europe: [48, 85], small: [45, 89] }
    },
    switzerland: {
      name: 'Switzerland', country: 'Switzerland', photos: [],
      world: [621.42, 121.27], europe: [572.07, 244],
      label: { world: [38, 34], europe: [33, 56], small: [21, 63] }
    },
    venice: {
      name: 'Venice', country: 'Italy', photos: [], city: [156.83, 55.24],
      world: [632.44, 125.76], europe: [687.41, 298.38],
      label: { world: [67, 33], europe: [74, 57], small: [81, 65] }
    }
  };
  const ids = Object.keys(destinations);
  const url = (key, view) => 'album.html?place=' + key + (view === 'europe' ? '&view=europe' : '');
  const $ = selector => document.querySelector(selector);
  function svg(tag, parent, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [name,value] of Object.entries(attrs)) node.setAttribute(name,value);
    parent.append(node);
    return node;
  }

  function atlas(map) {
    const links = $('.places'), leaders = $('.leaders');
    const mobile = matchMedia('(max-width: 735px)');
    const items = ids.map(id => {
      const place = destinations[id];
      const label = document.createElement('a');
      label.textContent = place.name;
      label.className = place.city ? 'city' : 'region';
      links.append(label);
      const line = svg('line',leaders,{});
      const pin = svg('a',leaders,{tabindex:'-1'});
      const dot = svg('circle',pin,{class:'pin ' + label.className});
      // Hovering or focusing a label emphasizes its actual location.
      for (const [target,events] of [[label,['focus','blur']],[label,['mouseenter','mouseleave']],[pin,['mouseenter','mouseleave']]]) {
        events.forEach((name,i) => target.addEventListener(name,() => {
          for (const el of [line,dot,label]) el.classList.toggle('accented', i === 0);
        }));
      }
      return {id,place,label,line,pin,dot};
    });
    function draw() {
      const small = mobile.matches;
      const view = small || location.hash === '#europe' ? 'europe' : 'world';
      const width = map.clientWidth, height = map.clientHeight;
      // Match the SVG's xMidYMid slice, including the portrait crop on phones.
      const scale = Math.max(width / 1200, height / 560);
      const src = '../assets/travel/maps.svg#' + view;
      const shape = $('.geography use');
      if (shape.getAttribute('href') !== src) shape.setAttribute('href',src);
      for (const a of document.querySelectorAll('.views a')) {
        a.setAttribute('aria-current', String(a.hash === '#'+view));
      }
      for (const {id,place,label,line,pin,dot} of items) {
        const [x,y] = place[view];
        const cx = width/2 + (x-600)*scale, cy = height/2 + (y-280)*scale;
        const [lx,ly] = place.label[small ? 'small' : view];
        label.href = url(id,view);
        label.style.left = lx + '%';
        label.style.top = ly + '%';
        line.setAttribute('x1',cx);
        line.setAttribute('y1',cy);
        line.setAttribute('x2',width*lx/100);
        line.setAttribute('y2',height*ly/100);
        pin.setAttribute('href',label.getAttribute('href'));
        dot.setAttribute('cx',cx);
        dot.setAttribute('cy',cy);
        dot.setAttribute('r',view === 'world' ? Math.min(3.3,scale*3.2) : 5.4);
      }
    }
    draw();
    new ResizeObserver(draw).observe(map);
    window.addEventListener('hashchange',draw);
    mobile.addEventListener('change',draw);
  }

  function album(page) {
    const params = new URLSearchParams(location.search);
    const id = params.get('place'), i = ids.indexOf(id);
    if (i < 0) {
      $('.missing').hidden = false;
      return;
    }
    const place = destinations[id], view = params.get('view');
    if (view === 'europe') $('.return').href = './#europe';
    document.title = place.name + ' · Travel · Haixi Zhao';
    $('.location').textContent = place.city ? place.country : 'Europe';
    $('h1').textContent = place.name;
    for (const delta of [-1,1]) {
      const neighbor = ids[(i+delta+ids.length)%ids.length];
      const name = destinations[neighbor].name;
      const link = delta < 0 ? $('.more [rel=prev]') : $('.more [rel=next]');
      link.href = url(neighbor, view);
      link.textContent = delta < 0 ? '←  ' + name : name + '  →';
    }
    if (place.photos.length === 0) {
      $('.country use').setAttribute('href','../assets/travel/maps.svg#'+place.country.toLowerCase());
      if (place.city) {
        const pin = $('.country .pin');
        pin.setAttribute('cx',place.city[0]);
        pin.setAttribute('cy',place.city[1]);
        pin.removeAttribute('hidden');
      }
      $('.post').hidden = false;
    } else {
      const gallery = $('.photos');
      for (const photo of place.photos) {
        const frame = document.createElement('figure');
        const link = document.createElement('a');
        const image = new Image();
        image.loading = 'lazy';
        image.alt = photo.alt;
        image.src = link.href = photo.src;
        link.append(image);
        frame.append(link);
        if (photo.caption) {
          const note = document.createElement('figcaption');
          note.textContent = photo.caption;
          frame.append(note);
        }
        gallery.append(frame);
      }
      gallery.hidden = false;
    }
    page.hidden = false;
  }

  if ($('.map')) atlas($('.map'));
  if ($('#album')) album($('#album'));
})();
