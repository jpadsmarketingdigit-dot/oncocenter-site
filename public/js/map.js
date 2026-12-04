// Mapa interativo da Oncocenter, desenhado em SVG a partir de dados do OpenStreetMap (js/mapdata.js).
// Unidades: 1 = 0,00001° (~1,1 m). Origem (0,0) = Oncocenter, -1.4409711, -48.4611346. y cresce para o sul.
{
  const box = document.getElementById('omap');
  const D = window.MAPDATA;
  if (box && D) {
    const NS = 'http://www.w3.org/2000/svg';
    const el = (t, a = {}) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const path = (c, close) => { let s = 'M' + c[0] + ',' + c[1]; for (let i = 2; i < c.length; i += 2) s += 'L' + c[i] + ',' + c[i + 1]; return close ? s + 'Z' : s; };
    const LIM = { x0: -1100, y0: -850, x1: 1100, y1: 850 };
    const W = { k: 30, m: 30, p: 20, s: 16, t: 13, r: 8, u: 7, l: 6, e: 5 };
    const ORDER = ['l', 'e', 'u', 'r', 't', 's', 'p', 'k', 'm'];
    const MAJOR = 'kmpst';

    const svg = el('svg', { class: 'om-svg', role: 'img', 'aria-label': 'Mapa interativo: a Oncocenter fica na Av. Almirante Barroso, 986, esquina com a Tv. Vileta, no Marco, Belém. Use os botões mais e menos para aproximar.' });
    svg.append(el('rect', { x: -3000, y: -3000, width: 6000, height: 6000, class: 'om-bg' }));
    const g = el('g'); svg.append(g);

    // áreas: parques, instituições e água
    for (const [t, c] of D.p) {
      const closed = c[0] === c[c.length - 2] && c[1] === c[c.length - 1];
      if (t === 'w' && !closed) g.append(el('path', { d: path(c), class: 'om-river' }));
      else g.append(el('path', { d: path(c, true), class: t === 'w' ? 'om-water' : t === 'i' ? 'om-inst' : 'om-park' }));
    }
    // prédios (retângulos orientados): x, y, largura, altura, ângulo
    const bl = el('g', { class: 'om-bld' });
    if (D.b) {
      const bin = atob(D.b), dv = new DataView(new Uint8Array([...bin].map(ch => ch.charCodeAt(0))).buffer);
      let d = '';
      for (let o = 0; o + 7 <= dv.byteLength; o += 7) {
        const x = dv.getInt16(o), y = dv.getInt16(o + 2), bw = dv.getUint8(o + 4), bh = dv.getUint8(o + 5), an = dv.getUint8(o + 6) * Math.PI / 180;
        const c = Math.cos(an), sn = Math.sin(an), hw = bw / 2, hh = bh / 2;
        const p = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([u, v]) => Math.round(x + u * c - v * sn) + ',' + Math.round(y + u * sn + v * c));
        d += 'M' + p.join('L') + 'Z';
      }
      bl.append(el('path', { d }));
    }
    g.append(bl);
    // ruas: contorno e depois preenchimento
    for (const layer of ['case', 'fill']) for (const t of ORDER) for (const [tt, , c] of D.r) {
      if (tt !== t) continue;
      g.append(el('path', { d: path(c), class: 'om-' + layer + ' om-' + t, 'stroke-width': W[t] + (layer === 'case' ? 4 : 0) }));
    }
    // rótulos: cada trecho com nome e comprimento suficiente
    const short = n => n.replace(/^Avenida /, 'Av. ').replace(/^Travessa /, 'Tv. ').replace(/^Passagem /, 'Pass. ').replace(/^Alameda /, 'Al. ');
    const labs = el('g', { class: 'om-labels' }); const defs = el('defs'); svg.append(defs);
    let li = 0; const labelEls = []; const placed = {};
    for (const [t, ni, c0] of D.r) {
      if (ni < 0) continue;
      let L = 0; for (let i = 2; i < c0.length; i += 2) L += Math.hypot(c0[i] - c0[i - 2], c0[i + 1] - c0[i - 1]);
      if (L < 150) continue;
      const mx = c0[(c0.length >> 2) * 2], my = c0[(c0.length >> 2) * 2 + 1];
      const seen = (placed[ni] ||= []); if (seen.some(([a, b]) => Math.hypot(a - mx, b - my) < 160)) continue; seen.push([mx, my]);
      let c = c0.slice();
      if (c[0] > c[c.length - 2]) { const r = []; for (let i = c.length - 2; i >= 0; i -= 2) r.push(c[i], c[i + 1]); c = r; }
      const id = 'omp' + (++li); defs.append(el('path', { id, d: path(c) }));
      const major = MAJOR.includes(t);
      const tx = el('text', { class: 'om-t' + (major ? ' om-tm' : ''), dy: '0.35em' });
      const tp = el('textPath', { href: '#' + id, startOffset: '50%', 'text-anchor': 'middle' });
      const name = short(D.n[ni]); tp.textContent = name; tx.append(tp); labs.append(tx);
      labelEls.push({ tx, major, L, chars: name.length });
    }
    g.append(labs);

    // pontos de referência
    const ICON = {
      health: ['#d64545', 'M-1.6-5h3.2v3.4H5v3.2H1.6V5h-3.2V1.6H-5v-3.2h3.4Z'],
      pharmacy: ['#2f9e6e', 'M-1.6-5h3.2v3.4H5v3.2H1.6V5h-3.2V1.6H-5v-3.2h3.4Z'],
      school: ['#6b6fd4', 'M-6-1 0-4.5 6-1 0 2.5Z M-3.5 1v3c2 1.6 5 1.6 7 0V1'],
      bank: ['#4a7fa8', 'M-5-1.5 0-5 5-1.5Z M-4 0h8v1h-8Z M-3.5 1.5v2.5M0 1.5v2.5M3.5 1.5v2.5M-5 4.5h10'],
      market: ['#e08a1e', 'M-5-4h2l1.6 6h5.4L5.5-2H-2.5 M-1 4.4a.9.9 0 1 0 .01 0M3 4.4a.9.9 0 1 0 .01 0'],
      food: ['#e08a1e', 'M-3-5v4c0 1 .6 1.6 1.4 1.6V5M-1.6-5v3M-.2-5v4M3-5c-1.6 1-2 3-1.6 5H3v5'],
      park: ['#3f9b3f', 'M0-5 4.5 1h-3L4 4H-4l2.5-3h-3Z M0 4v2'],
      stadium: ['#3f8f6b', 'M-5.5-2.5c0-2 11-2 11 0v5c0 2-11 2-11 0Z M-5.5-2.5c0 2 11 2 11 0'],
      hotel: ['#8a63c7', 'M-5 3V-3M-5 0h10v3M-2-1.6a1.3 1.3 0 1 0 .01 0M0-1.5h5v1.5'],
      worship: ['#8a7b5e', 'M0-5.5v4M-1.6-4h3.2M-4 5V0l4-2.5L4 0v5Z']
    };
    const pl = el('g', { class: 'om-pois' }); const poiEls = [];
    for (const [name, cat, x, y] of (D.poi || [])) {
      const [col, dpath] = ICON[cat] || ICON.health;
      const gp = el('g', { class: 'om-poi', transform: 'translate(' + x + ' ' + y + ')' });
      const inner = el('g'); inner.append(el('circle', { r: 9, fill: col, stroke: '#fff', 'stroke-width': 1.6 }), el('path', { d: dpath, fill: (cat === 'health' || cat === 'pharmacy') ? '#fff' : 'none', stroke: '#fff', 'stroke-width': (cat === 'health' || cat === 'pharmacy') ? 0 : 1.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      const t = el('text', { x: 13, y: 0, dy: '0.35em', class: 'om-pt', style: 'fill:' + col }); t.textContent = name; inner.append(t);
      const ttl = el('title'); ttl.textContent = name; gp.append(ttl, inner);
      pl.append(gp); poiEls.push({ gp, inner, t });
    }
    g.append(pl);
    // marcador com laço da oncologia
    const pin = el('g', { class: 'om-pin', tabindex: '0', role: 'button', 'aria-label': 'Oncocenter: ver endereço' });
    pin.innerHTML = '<ellipse cx="0" cy="0" rx="9" ry="3.5" class="om-shadow"/><path d="M0 0C-4-9-22-24-22-40a22 22 0 0 1 44 0C22-24 4-9 0 0Z" class="om-drop"/>' +
      '<g transform="translate(0 -41) scale(.9)" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M0 1C-4-4-6-7-6-10a6 6 0 0 1 12 0C6-7 4-4 0 1Z"/><path d="M0 1-8 14M0 1 8 14"/></g>';
    g.append(pin);

    box.prepend(svg);

    // controles
    const ctr = document.createElement('div'); ctr.className = 'om-ctr';
    ctr.innerHTML = '<button type="button" aria-label="Aproximar">+</button><button type="button" aria-label="Afastar">−</button><button type="button" aria-label="Centralizar na clínica" class="om-c"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" stroke-width="2"/></svg></button>';
    box.append(ctr);
    const card = document.createElement('div'); card.className = 'om-card'; card.hidden = true;
    card.innerHTML = '<button type="button" class="om-x" aria-label="Fechar">×</button><b>Clínica Oncocenter</b><span>Av. Almirante Barroso, 986 · Marco<br>Belém/PA · (91) 3266-2060</span><a href="https://www.google.com/maps/dir/?api=1&destination=-1.4409711,-48.4611346" target="_blank" rel="noopener">Traçar rota ›</a>';
    box.append(card);

    // câmera
    let cx = 0, cy = -10, w = 760; const WMIN = 380, WMAX = 2200;
    const ar = () => (box.clientHeight || 420) / (box.clientWidth || 640);
    const scale = () => w / (box.clientWidth || 640); // unidades por pixel de tela
    function clamp() {
      w = Math.max(WMIN, Math.min(WMAX, w));
      const h = w * ar();
      cx = Math.max(LIM.x0 + w / 2, Math.min(LIM.x1 - w / 2, cx)); if (w > LIM.x1 - LIM.x0) cx = 0;
      cy = Math.max(LIM.y0 + h / 2, Math.min(LIM.y1 - h / 2, cy)); if (h > LIM.y1 - LIM.y0) cy = 0;
    }
    function draw() {
      clamp(); const h = w * ar(), s = scale();
      svg.setAttribute('viewBox', (cx - w / 2) + ' ' + (cy - h / 2) + ' ' + w + ' ' + h);
      svg.style.setProperty('--s', s);
      pin.setAttribute('transform', 'scale(' + Math.max(1, s * 1.15) + ')');
      bl.style.display = w < 1500 ? '' : 'none';
      for (const p of poiEls) { p.gp.style.display = w < 1700 ? '' : 'none'; p.inner.setAttribute('transform', 'scale(' + s + ')'); p.t.style.display = w < 1000 ? '' : 'none'; }
      for (const l of labelEls) l.tx.style.display = (l.major || w < 900) && l.L / s > l.chars * (l.major ? 8.5 : 7.5) + 20 ? '' : 'none';
    }
    const zoomAt = (f, px, py) => {
      const r = box.getBoundingClientRect(), s = scale();
      const ux = cx + ((px ?? r.width / 2) - r.width / 2) * s, uy = cy + ((py ?? r.height / 2) - r.height / 2) * s;
      const nw = Math.max(WMIN, Math.min(WMAX, w * f)), k = nw / w;
      cx = ux - (ux - cx) * k; cy = uy - (uy - cy) * k; w = nw; draw();
    };
    const [bIn, bOut, bC] = ctr.querySelectorAll('button');
    bIn.addEventListener('click', () => zoomAt(0.6));
    bOut.addEventListener('click', () => zoomAt(1 / 0.6));
    bC.addEventListener('click', () => { cx = 0; cy = -10; w = 760; draw(); });
    const openCard = () => { card.hidden = false; };
    
    pin.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(); } });
    card.querySelector('.om-x').addEventListener('click', () => { card.hidden = true; });

    // arrastar e pinçar
    const pts = new Map(); let last = null, pinch = null, moved = 0;
    let downOnPin = false;
    svg.addEventListener('pointerdown', e => { downOnPin = !!e.target.closest('.om-pin'); svg.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 1) last = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    svg.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); const r = box.getBoundingClientRect(); if (pinch) zoomAt(pinch / d, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch = d; return; }
      if (last) { const s = scale(); cx -= (e.clientX - last[0]) * s; cy -= (e.clientY - last[1]) * s; moved += Math.abs(e.clientX - last[0]) + Math.abs(e.clientY - last[1]); last = [e.clientX, e.clientY]; draw(); }
    });
    const up = e => { if (e.type === 'pointerup' && downOnPin && moved < 6) openCard(); downOnPin = false; pts.delete(e.pointerId); if (pts.size < 2) pinch = null; last = pts.size === 1 ? [...pts.values()][0] : null; };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    box.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey && !box.matches(':focus-within')) return; e.preventDefault(); const r = box.getBoundingClientRect(); zoomAt(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    box.tabIndex = -1;
    box.addEventListener('keydown', e => { const s = scale() * 60; const m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (m && e.target === box) { e.preventDefault(); cx += m[0]; cy += m[1]; draw(); } if (e.key === '+' || e.key === '=') zoomAt(0.75); if (e.key === '-') zoomAt(1 / 0.75); });
    const ro = new ResizeObserver(draw); ro.observe(box);
    draw();
  }
}
