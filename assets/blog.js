(() => {
  const entry = document.querySelector('.frost-entry');
  if (entry && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    try {
      if (!sessionStorage.getItem('staad-frost-entry')) {
        sessionStorage.setItem('staad-frost-entry','1');
        entry.classList.add('frost-arrive');
      }
    } catch { /* Motion is optional when storage is disabled. */ }
  }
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
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const cx=r.width/2, cy=r.height/2;
      const extent=Math.max(Math.abs(x-cx)/Math.max(1,cx), Math.abs(y-cy)/Math.max(1,cy));
      const reach=extent < .16 ? 0 : 1/Math.max(extent,.16);
      tile.style.setProperty('--rim-x', (reach ? cx+(x-cx)*reach : cx) + 'px');
      tile.style.setProperty('--rim-y', (reach ? cy+(y-cy)*reach : 0) + 'px');
      tile.style.setProperty('--mx', x + 'px');
      tile.style.setProperty('--my', y + 'px');
      tile.style.setProperty('--dx', ((x / Math.max(1,r.width) - .5) * 11).toFixed(1) + 'px');
      tile.style.setProperty('--dy', ((y / Math.max(1,r.height) - .5) * 9).toFixed(1) + 'px');
    }, {passive:true});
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