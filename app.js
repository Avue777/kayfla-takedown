(() => {
  'use strict';

  const AR = ['١', '٢', '٣', '٤', '٥', '٦'];

  /* Per-step overlay: coordinates are % of the photo frame.
     focus:[x,y,radiusPercentOfWidth]; the arrow is drawn from the chip to the focus. */
  const META = [
    { focus: [48, 41, 19], chip: { t: 'إيد قدام · ركبتين مرنتين', x: 21, y: 15 },
      credit: 'لقطة من مباراة برونزية ٧٣ كجم — أولمبياد الشباب ٢٠١٨ · تصوير Mauricio V. Genta · رخصة CC BY-SA 4.0',
      href: 'https://commons.wikimedia.org/wiki/File:Women%27s_Freestyle_73kg_Bronze_Medal_Match_Wrestling_JPN-BLR_YOG18_13-10-2018_(01).jpg' },
    { focus: [44, 44, 18], chip: { t: 'الورك نزل · الظهر مستقيم', x: 21, y: 15 },
      credit: 'لقطة من مباراة برونزية ٧٣ كجم — أولمبياد الشباب ٢٠١٨ · تصوير Mauricio V. Genta · رخصة CC BY-SA 4.0',
      href: 'https://commons.wikimedia.org/wiki/File:Women%27s_Freestyle_73kg_Bronze_Medal_Match_Wrestling_JPN-BLR_YOG18_13-10-2018_(02).jpg' },
    { focus: [44, 44, 18], chip: { t: 'الرأس جانب الورك', x: 21, y: 15 },
      credit: 'لقطة من مباراة برونزية ٧٣ كجم — أولمبياد الشباب ٢٠١٨ · تصوير Mauricio V. Genta · رخصة CC BY-SA 4.0',
      href: 'https://commons.wikimedia.org/wiki/File:Women%27s_Freestyle_73kg_Bronze_Medal_Match_Wrestling_JPN-BLR_YOG18_13-10-2018_(03).jpg' },
    { focus: [48, 40, 17], chip: { t: 'صدرك على فخذه', x: 21, y: 14 },
      credit: 'لقطة من مباراة برونزية ٧٣ كجم — أولمبياد الشباب ٢٠١٨ · تصوير Mauricio V. Genta · رخصة CC BY-SA 4.0',
      href: 'https://commons.wikimedia.org/wiki/File:Women%27s_Freestyle_73kg_Bronze_Medal_Match_Wrestling_JPN-BLR_YOG18_13-10-2018_(04).jpg' },
    { focus: [46, 50, 18], chip: { t: 'دفع من الأرض · لقدام', x: 21, y: 15 },
      credit: 'لقطة من مباراة برونزية ٧٣ كجم — أولمبياد الشباب ٢٠١٨ · تصوير Mauricio V. Genta · رخصة CC BY-SA 4.0',
      href: 'https://commons.wikimedia.org/wiki/File:Women%27s_Freestyle_73kg_Bronze_Medal_Match_Wrestling_JPN-BLR_YOG18_13-10-2018_(05).jpg' },
    { focus: [48, 48, 18], chip: { t: 'وزنك عليه، مش على إيديك', x: 21, y: 15 },
      credit: 'لقطة من مباراة برونزية ٧٣ كجم — أولمبياد الشباب ٢٠١٨ · تصوير Mauricio V. Genta · رخصة CC BY-SA 4.0',
      href: 'https://commons.wikimedia.org/wiki/File:Women%27s_Freestyle_73kg_Bronze_Medal_Match_Wrestling_JPN-BLR_YOG18_13-10-2018_(06).jpg' }
  ];

  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s) => document.querySelector(s);
  const stage = $('.stage');
  const frame = $('[data-frame]');
  const shots = Array.from(document.querySelectorAll('.shot'));
  const annot = $('[data-annot]');
  const arrowsG = $('[data-arrows]');
  const ring = $('[data-ring]');
  const spot = $('[data-spot]');
  const chip = $('[data-chip]');
  const badge = $('[data-badge]');
  const creditEl = $('[data-credit]');
  const stepsCol = $('[data-steps]');
  const stepNodes = Array.from(document.querySelectorAll('.step'));
  const railFill = $('[data-rail-fill]');
  const rail = $('[data-rail]');
  const countEl = $('[data-count]');
  const card = {
    num: $('[data-card-num]'), title: $('[data-card-title]'), line: $('[data-card-line]'),
    wrong: $('[data-card-wrong]'), cue: $('[data-card-cue]')
  };

  const STEPS = stepNodes.map((node) => {
    const txt = (sel) => {
      const p = node.querySelector(sel);
      const last = p && p.lastChild;
      return last ? last.textContent.trim() : '';
    };
    return {
      title: node.querySelector('.step__title').textContent.trim(),
      line: node.querySelector('.step__line').textContent.trim(),
      wrong: txt('.step__wrong'),
      cue: txt('.step__cue')
    };
  });

  const state = { value: 0, target: 0, mode: 'scroll', speed: 1, active: -1, last: 0 };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- overlay ---------- */
  function drawOverlay(idx) {
    const w = frame.clientWidth || 1;
    const h = frame.clientHeight || 1;
    annot.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const m = META[idx];
    const px = (v) => (v / 100) * w;
    const py = (v) => (v / 100) * h;

    arrowsG.textContent = '';
    const fx = m.focus[0], fy = m.focus[1], cx0 = m.chip.x, cy0 = m.chip.y;
    const dx = fx - cx0, dy = fy - cy0;
    const computed = [[
      cx0 + dx * 0.24, cy0 + dy * 0.30,
      cx0 + dx * 0.55 + 3, cy0 + dy * 0.55 - 4,
      fx - dx * 0.07, fy - dy * 0.08
    ]];
    const arrows = m.arrows && m.arrows.length ? m.arrows : computed;
    arrows.forEach((a, i) => {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', `M ${px(a[0])} ${py(a[1])} Q ${px(a[2])} ${py(a[3])} ${px(a[4])} ${py(a[5])}`);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', '#FF5A2B');
      path.setAttribute('stroke-width', '2.6');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('marker-end', 'url(#ah)');
      path.setAttribute('opacity', '0.95');
      path.style.filter = 'drop-shadow(0 2px 6px rgba(0,0,0,.6))';
      arrowsG.appendChild(path);
      const len = path.getTotalLength ? path.getTotalLength() : 200;
      if (!reduced) {
        path.style.strokeDasharray = len;
        path.style.strokeDashoffset = len;
        path.getBoundingClientRect();
        path.style.transition = 'stroke-dashoffset .7s ease ' + (i * 0.12) + 's';
        path.style.strokeDashoffset = 0;
      }
    });

    const r = (m.focus[2] / 100) * w;
    ring.setAttribute('cx', px(m.focus[0]));
    ring.setAttribute('cy', py(m.focus[1]));
    ring.setAttribute('r', r);

    spot.style.background = `radial-gradient(circle ${r * 1.9}px at ${m.focus[0]}% ${m.focus[1]}%, rgba(0,0,0,0) 0%, rgba(0,0,0,.12) 55%, rgba(0,0,0,.62) 100%)`;

    chip.textContent = m.chip.t;
    chip.style.left = m.chip.x + '%';
    chip.style.top = m.chip.y + '%';
    chip.hidden = false;
  }

  function drawGrid() {
    const w = frame.clientWidth, h = frame.clientHeight;
    annot.setAttribute('viewBox', `0 0 ${w} ${h}`);
    arrowsG.textContent = '';
    ring.setAttribute('r', 0);
    for (let i = 0; i <= 10; i++) {
      const v = document.createElementNS(NS, 'line');
      v.setAttribute('x1', (w * i) / 10); v.setAttribute('x2', (w * i) / 10);
      v.setAttribute('y1', 0); v.setAttribute('y2', h);
      v.setAttribute('stroke', 'rgba(255,255,255,.28)'); v.setAttribute('stroke-width', '1');
      arrowsG.appendChild(v);
      const hl = document.createElementNS(NS, 'line');
      hl.setAttribute('y1', (h * i) / 10); hl.setAttribute('y2', (h * i) / 10);
      hl.setAttribute('x1', 0); hl.setAttribute('x2', w);
      hl.setAttribute('stroke', 'rgba(255,255,255,.28)'); hl.setAttribute('stroke-width', '1');
      arrowsG.appendChild(hl);
    }
    for (let i = 1; i < 10; i++) {
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', (w * i) / 10 + 2); t.setAttribute('y', 12);
      t.setAttribute('fill', '#ffd9cc'); t.setAttribute('font-size', '10');
      t.textContent = i * 10;
      arrowsG.appendChild(t);
      const t2 = document.createElementNS(NS, 'text');
      t2.setAttribute('x', 2); t2.setAttribute('y', (h * i) / 10 - 2);
      t2.setAttribute('fill', '#ffd9cc'); t2.setAttribute('font-size', '10');
      t2.textContent = i * 10;
      arrowsG.appendChild(t2);
    }
  }

  /* ---------- scroll ---------- */
  function scrollProgress() {
    const vh = window.innerHeight;
    const top = stepsCol.getBoundingClientRect().top + window.scrollY;
    const start = top - vh * 0.55;
    const span = Math.max(1, stepsCol.offsetHeight - vh * 0.35);
    const p = (window.scrollY - start) / span;
    return Math.max(0, Math.min(1, p)) * 5;
  }

  function updateChrome(p) {
    const idx = Math.max(0, Math.min(5, Math.round(p)));
    railFill.style.width = ((p / 5) * 100).toFixed(2) + '%';
    if (idx === state.active) return;
    state.active = idx;
    const s = STEPS[idx], m = META[idx];
    card.num.textContent = 'الخطوة ' + AR[idx];
    card.title.textContent = s.title;
    card.line.textContent = s.line;
    card.wrong.textContent = s.wrong;
    card.cue.textContent = s.cue;
    countEl.textContent = AR[idx] + ' / ٦';
    badge.textContent = 'الخطوة ' + AR[idx];
    shots.forEach((n, i) => n.classList.toggle('is-on', i === idx));
    stepNodes.forEach((n, i) => n.classList.toggle('is-active', i === idx));
    creditEl.innerHTML = '';
    const a = document.createElement('a');
    a.href = m.href; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = m.credit;
    creditEl.appendChild(a);
    if (!GRID) drawOverlay(idx);
  }

  const PARAMS = new URLSearchParams(location.search);
  const GRID = PARAMS.has('grid');
  const FROZEN = PARAMS.has('p');
  if (PARAMS.has('stage')) document.body.classList.add('dbg-stage');

  function render() {
    updateChrome(Math.max(0, Math.min(5, state.value)));
  }

  function frameLoop(t) {
    if (!state.last) state.last = t;
    const dt = Math.min(0.05, (t - state.last) / 1000);
    state.last = t;
    if (state.mode === 'play') {
      state.value += dt * 0.85 * state.speed;
      if (state.value >= 5) { state.value = 5; setPlaying(false); }
      state.target = state.value;
    } else if (state.mode === 'scroll' || state.mode === 'manual') {
      const k = reduced ? 1 : Math.min(1, dt * 11);
      state.value += (state.target - state.value) * k;
      if (Math.abs(state.target - state.value) < 0.0008) state.value = state.target;
    }
    render();
    requestAnimationFrame(frameLoop);
  }

  function setPlaying(on) {
    stage.classList.toggle('is-playing', on);
    const b = $('[data-play]');
    if (b) b.setAttribute('aria-label', on ? 'إيقاف' : 'تشغيل');
    if (on) {
      state.mode = 'play';
      if (state.value >= 4.999) state.value = 0;
    } else if (state.mode === 'play') {
      state.mode = 'manual';
      state.target = state.value;
    }
  }

  function goTo(step) {
    if (state.mode === 'play') setPlaying(false);
    state.mode = 'manual';
    state.target = Math.max(0, Math.min(5, step));
  }

  /* ---------- wiring ---------- */
  $('[data-play]').addEventListener('click', () => setPlaying(!stage.classList.contains('is-playing')));
  $('[data-prev]').addEventListener('click', () => goTo(Math.round(state.value) - 1));
  $('[data-next]').addEventListener('click', () => goTo(Math.round(state.value) + 1));

  document.querySelectorAll('[data-speed-btn]').forEach((b) => {
    b.addEventListener('click', () => {
      state.speed = parseFloat(b.dataset.speedBtn);
      document.querySelectorAll('[data-speed-btn]').forEach((x) => x.classList.toggle('is-on', x === b));
    });
  });

  let dragging = false;
  function scrubTo(clientX) {
    const r = rail.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (r.right - clientX) / r.width));
    state.mode = 'manual';
    state.value = frac * 5;
    state.target = state.value;
  }
  rail.addEventListener('pointerdown', (e) => {
    dragging = true;
    if (state.mode === 'play') setPlaying(false);
    rail.setPointerCapture(e.pointerId);
    scrubTo(e.clientX);
  });
  rail.addEventListener('pointermove', (e) => { if (dragging) scrubTo(e.clientX); });
  rail.addEventListener('pointerup', () => { dragging = false; });

  let scrollLock = 0;
  window.addEventListener('scroll', () => {
    const now = performance.now();
    if (now - scrollLock < 60) return;
    scrollLock = now;
    if (FROZEN) return;
    if (state.mode === 'play') setPlaying(false);
    state.mode = 'scroll';
    state.target = scrollProgress();
  }, { passive: true });

  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { if (GRID) drawGrid(); else if (state.active >= 0) drawOverlay(state.active); }, 120);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeDrill(); return; }
    if (drillEl && !drillEl.hidden) return;
    if (e.key === ' ' && e.target === document.body) { e.preventDefault(); setPlaying(!stage.classList.contains('is-playing')); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.round(state.value) + 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(Math.round(state.value) - 1); }
  });

  /* ---------- drill ---------- */
  const drillEl = $('[data-drill]');
  const drillTime = $('[data-drill-time]');
  const drillStep = $('[data-drill-step]');
  const drillCue = $('[data-drill-cue]');
  const ringEl = $('[data-ring]');
  const drillStartBtn = $('[data-drill-start]');
  const RING = 326.7;
  let drill = { running: false, elapsed: 0, last: 0, done: false };

  function openDrill() { drillEl.hidden = false; document.body.classList.add('is-locked'); resetDrill(); drillStartBtn.focus({ preventScroll: true }); }
  function closeDrill() {
    if (!drillEl || drillEl.hidden) return;
    drillEl.hidden = true;
    document.body.classList.remove('is-locked');
    drill.running = false;
    state.mode = 'scroll';
    state.target = scrollProgress();
  }
  function resetDrill() {
    drill = { running: false, elapsed: 0, last: 0, done: false };
    drillStartBtn.textContent = 'ابدأ';
    drillStep.textContent = 'جاهز؟';
    drillCue.textContent = 'اضغط ابدأ، وكل ١٠ ثواني خطوة.';
    drillTime.textContent = '٦٠';
    ringEl.style.strokeDashoffset = '0';
    state.mode = 'scroll';
    state.target = scrollProgress();
  }
  function drillTick(t) {
    if (!drill.running) return;
    if (!drill.last) drill.last = t;
    drill.elapsed += Math.min(0.1, (t - drill.last) / 1000);
    drill.last = t;
    if (drill.elapsed >= 60) {
      drill.running = false; drill.done = true;
      drillStartBtn.textContent = 'من الأول';
      drillStep.textContent = 'خلصت الـ٦٠ ثانية';
      drillCue.textContent = 'كرّرها ٣ مرات، وارتاح ٣٠ ثانية بين كل مرة.';
      drillTime.textContent = '٠';
      ringEl.style.strokeDashoffset = String(RING);
      state.mode = 'manual';
      state.target = 5;
      return;
    }
    const idx = Math.min(5, Math.floor(drill.elapsed / 10));
    const frac = (drill.elapsed % 10) / 10;
    drillStep.textContent = 'الخطوة ' + AR[idx] + ' · ' + STEPS[idx].title;
    drillCue.textContent = STEPS[idx].cue;
    drillTime.textContent = String(Math.ceil(10 - frac * 10));
    ringEl.style.strokeDashoffset = String(RING * frac);
    state.mode = 'manual';
    state.value = idx + frac;
    state.target = state.value;
    requestAnimationFrame(drillTick);
  }
  drillStartBtn.addEventListener('click', () => {
    if (drill.done) resetDrill();
    if (drill.running) { drill.running = false; drillStartBtn.textContent = 'كمّل'; return; }
    drill.running = true; drill.last = 0;
    drillStartBtn.textContent = 'وقّف مؤقتًا';
    requestAnimationFrame(drillTick);
  });
  $('[data-drill-reset]').addEventListener('click', resetDrill);
  $('[data-drill-close]').addEventListener('click', closeDrill);
  drillEl.addEventListener('click', (e) => { if (e.target === drillEl) closeDrill(); });
  document.querySelectorAll('[data-open-drill]').forEach((b) => {
    b.addEventListener('click', (e) => { e.preventDefault(); openDrill(); });
  });

  /* ---------- boot ---------- */
  state.value = state.target = FROZEN ? Math.max(0, Math.min(5, parseFloat(PARAMS.get('p')) || 0)) : scrollProgress();
  render();
  if (GRID) drawGrid();
  if (PARAMS.has('drill')) openDrill();
  if (PARAMS.has('goto')) {
    const target = document.getElementById(PARAMS.get('goto'));
    if (target) setTimeout(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }), 700);
  }
  requestAnimationFrame(frameLoop);

  window.__tak = {
    set(p) { state.mode = 'manual'; state.value = state.target = Math.max(0, Math.min(5, p)); state.active = -1; render(); },
    play() { setPlaying(true); },
    pause() { setPlaying(false); },
    redraw() { if (GRID) drawGrid(); else if (state.active >= 0) drawOverlay(state.active); }
  };
})();
