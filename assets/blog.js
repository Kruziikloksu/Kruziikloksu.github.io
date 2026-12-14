(() => {
  const tiles = [...document.querySelectorAll('.tile')];
  const search = document.querySelector('.search');
  const input = search?.querySelector('input');
  const empty = document.querySelector('.empty[role=status]');
  if (input && tiles.length > 1) {
    search.hidden = false;
    const words = tiles.map(tile => (tile.textContent + ' ' + tile.dataset.tags).trim().toLocaleLowerCase());
    input.addEventListener('input', () => {
      const terms = input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
      tiles.forEach((tile, i) => { tile.hidden = !terms.every(term => words[i].includes(term)); });
      empty.hidden = tiles.some(tile => !tile.hidden);
    });
  }
  if (matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    for (const tile of tiles) { tile.addEventListener('pointermove', e => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      tile.style.setProperty('--my', (e.clientY - r.top) + 'px');
      const width = Math.max(1, r.width), height = Math.max(1, r.height);
      const y = Math.max(-1, Math.min(1, (e.clientY-r.top)/height*2-1));
      const x = Math.max(-1, Math.min(1, (e.clientX-r.left)/width*2-1));
      tile.style.setProperty('--rx', (-y * 1.15).toFixed(2) + 'deg');
      tile.style.setProperty('--ry', (x * 1.55).toFixed(2) + 'deg');
    }, {passive:true});
      tile.addEventListener('pointerleave', () => {tile.style.removeProperty('--rx'); tile.style.removeProperty('--ry');});
    }
  }
  const article = document.querySelector('.prose');
  const outline = document.querySelector('.outline');
  if (!article || !outline) return;
  const headings = [...article.querySelectorAll('h2,h3')];
  const nav = outline.querySelector('nav');
  const links = headings.map((h,i) => {
    if (!h.id) h.id = 'section-' + (i + 1);
    const a = document.createElement('a');
    a.href = '#' + encodeURIComponent(h.id);
    a.textContent = h.textContent.trim();
    a.dataset.depth = h.tagName;
    nav.append(a);
    return a;
  });
  if (links.length) {
    outline.hidden = false;
    if (matchMedia('(max-width:700px)').matches) outline.querySelector('details').open = false;
  }
  let frame = 0;
  const paint = () => {
    frame = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    document.documentElement.style.setProperty('--read', progress.toFixed(3));
    let active = -1;
    const line = Math.min(160, innerHeight / 4);
    for (let i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top <= line) active = i;
    }
    links.forEach((a,i) => i === active ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
  addEventListener('resize',schedule,{passive:true});
  addEventListener('scroll',schedule,{passive:true});
  schedule();
})();