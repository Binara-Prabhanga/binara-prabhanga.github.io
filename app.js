/* Binara Prabhanga portfolio
   - PROJECTS: what appears on the stage. Item 0 is the photo; items 1-6 are project cards
     that say what each project does. Pin numbers match the numbered features in the panel.
   - The architecture of each project is shown in the HUD box (top right of the stage).
   - The showcase: the stage pins while the panel scrolls. Scroll position moves between projects.
   - Pins: tap to push the camera in on that point; tap again, tap beside, or press Esc to zoom out.
   No libraries. Respects prefers-reduced-motion. */

(() => {
  'use strict';

  /* ------------------------------------------------------------------ data */
  // Order matches the <article class="build"> blocks in index.html.
  // hud: the architecture box in the top-right of the stage (rows of [label, value]).
  const PROJECTS = [
    {
      id: 'me',
      photo: 'assets/binara.jpg',
      alt: 'Binara Prabhanga smiling in a black double-breasted suit against a dark technical backdrop',
      // x / y are fractions of the photo (0 to 1)
      pins: [{ n: 1, x: 0.66, y: 0.12 }],
      hud: ["profile", [['langs', 'Go · Java · TypeScript · Python'], ['backend', 'Spring Boot · Nest.js · FastAPI'], ['frontend', 'React · Angular · Next.js'], ['data', 'PostgreSQL · MySQL · MongoDB'], ['cloud', 'AWS · Docker · Kubernetes'], ['ci/cd', 'GitHub Actions · GitLab · Azure'], ['writes', '50+ technical articles'], ['status', 'online']]],
    },
    {
      id: 'deepshield', kind: 'Research', sub: 'Explainable AI', name: 'DeepShield',
      hud: ["architecture", [['flow', 'Input → evidence → score → why'], ['input', 'Text + image/video (multimodal)'], ['evidence', 'Retrieval + cross-checks'], ['score', 'Trust assessment'], ['explain', 'Evidence-based rationale'], ['type', 'Explainable AI framework'], ['status', 'in rework']]],
    },
    {
      id: 'jarvis', kind: 'Personal lab', sub: 'Local AI assistant', name: 'Project Jarvis',
      hud: ["architecture", [['flow', 'HUD → bridge → API → model'], ['ui', 'Browser HUD · HTML/JS · :5174'], ['bridge', 'Python HUD server · page + voice'], ['api', 'OpenJarvis · FastAPI · :8001'], ['route', 'POST /v1/chat/completions'], ['engine', 'multi · agent: simple'], ['model', 'Qwen3.5 2B · CPU · local'], ['stt', 'faster-whisper · int8'], ['tts', 'Piper (ONNX) · Kokoro'], ['status', 'in progress']]],
    },
    {
      id: 'uav', kind: 'IEEE ICEIEC 2025', sub: 'Real-time telemetry', name: 'UAV Path Planning',
      hud: ["architecture", [['flow', 'Unity → telemetry → FastAPI → React'], ['sim', 'Unity UAV simulation'], ['sensors', 'GPS · IMU · LiDAR'], ['link', 'Real-time · bandwidth-aware'], ['api', 'FastAPI (Python)'], ['ui', 'Vite + React dashboard'], ['planner', 'Genetic algorithm'], ['venue', 'IEEE ICEIEC 2025'], ['status', 'published']]],
    },
    {
      id: 'eyeqtest', kind: 'Publication · 2023', sub: 'Vision assessment app', name: 'EyeQTest',
      hud: ["architecture", [['flow', 'Camera → tracking model → warm-up'], ['app', 'Kotlin · Android'], ['backend', 'Firebase'], ['tests', 'Astigmatism · macular · colour'], ['ml', 'Face + eye tracking'], ['paper', 'J. Propulsion Tech. 44(6), 2023'], ['status', 'published']]],
    },
    {
      id: 'glitz', kind: 'Product', sub: 'Event photo sharing', name: 'Glitz and Clicks',
      hud: ["architecture", [['flow', 'PWA → API Gateway → Lambda → AWS'], ['client', 'Next.js 14 App Router · TS'], ['ui', 'Tailwind · shadcn/ui · zod'], ['api', 'API Gateway → Lambda (Express)'], ['data', 'DynamoDB · S3 + CloudFront'], ['queue', 'SQS → ffmpeg Lambda'], ['ai', 'Rekognition (moderation)'], ['auth', 'Google · email OTP · PayHere'], ['deploy', 'Serverless Fw · GitHub Actions'], ['status', 'live']]],
    },
    {
      id: 'travelwise', kind: 'Built for 99x', sub: 'Travel management system', name: 'TravelWise',
      hud: ["architecture", [['flow', 'React → Express → MongoDB'], ['ui', 'React · customer + provider + admin'], ['api', 'Express · Node.js'], ['db', 'MongoDB'], ['modules', 'Hotels · flights · transport'], ['also', 'Restaurants · event packages'], ['live', 'Real-time booking updates'], ['stack', 'MERN'], ['client', 'Built for 99x · 2023'], ['status', 'built']]],
    },
  ];

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* --------------------------------------------------------- project cards */
  // A card says what the project is and what it does. The architecture lives in the HUD box.
  const W = 360, H = 600, ROW0 = 300, ROWS_H = 238;
  const rowH = (n) => Math.min(66, Math.floor(ROWS_H / Math.max(n, 1)));

  function wrap(txt, max) {
    const out = [];
    let line = '';
    for (const w of txt.split(/\s+/)) {
      if ((line + ' ' + w).trim().length > max) { out.push(line); line = w; }
      else line = (line + ' ' + w).trim();
    }
    if (line) out.push(line);
    return out;
  }

  // What the card shows is read from the project's panel text, so the two never drift apart.
  function infoFor(article) {
    const txt = (el, sel) => el.querySelector(sel)?.textContent.trim() || '';
    return {
      what: txt(article, '.b-desc'),
      tag: txt(article, '.tag'),
      chips: $$('.stack .chips li', article).map((x) => x.textContent.trim()),
      feats: $$('.piece', article).map((el) => ({ t: txt(el, 'b'), d: txt(el, 'p'), s: txt(el, '.p-tech') })),
    };
  }

  function plateSVG(look, i, info) {
    const lines = wrap(info.what, 50).slice(0, 7);
    const what = lines.map((l, k) => `<text class="s-b" x="24" y="${168 + k * 15.5}">${esc(l)}</text>`).join('');
    const feats = info.feats.slice(0, 5);
    const rh = rowH(feats.length);
    const rows = feats.map((f, k) => {
      const y = ROW0 + k * rh;
      const d = wrap(f.d, 54).slice(0, 2);
      const top = y + Math.max(6, (rh - 6 - (9 + 12 + 10.5 * d.length)) / 2);
      return `<g class="node-g" data-pin="${k + 1}"><rect class="s-node is-pin" x="24" y="${y}" width="312" height="${rh - 6}"/>` +
        `<text class="s-t" x="62" y="${top + 9}">${esc(f.t.toUpperCase())}</text>` +
        `<text class="s-s" x="328" y="${top + 9}" text-anchor="end">${esc(f.s.toUpperCase())}</text>` +
        d.map((l, n) => `<text class="s-d" x="62" y="${top + 9 + 13 + n * 10.5}">${esc(l)}</text>`).join('') + '</g>';
    }).join('');
    const tagW = info.tag.length * 6.4 + 16;
    let chipTxt = '';
    for (const c of info.chips) {
      const next = (chipTxt ? chipTxt + ' · ' : '') + c.toUpperCase();
      if (next.length * 5.6 > 312 - tagW - 14) break;
      chipTxt = next;
    }
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
      <defs><pattern id="dots-${i}" width="18" height="18" patternUnits="userSpaceOnUse"><circle class="s-dot" cx="9" cy="9" r=".9"/></pattern></defs>
      <rect width="${W}" height="${H}" fill="url(#dots-${i})"/>
      <text class="s-idx" x="24" y="62">${pad(i)}</text>
      <text class="s-k" x="336" y="34" text-anchor="end">${esc(look.kind)}</text>
      <text class="s-k" x="336" y="50" text-anchor="end">BPR/${pad(i)}</text>
      <line class="s-rule" x1="24" x2="336" y1="76" y2="76"/>
      <text class="s-name" x="24" y="108">${esc(look.name)}</text>
      <text class="s-k" x="24" y="128">${esc(look.sub)}</text>
      ${what}
      <line class="s-rule" x1="24" x2="336" y1="274" y2="274"/>
      <text class="s-k" x="24" y="291">What it does</text>
      ${rows}
      <line class="s-rule" x1="24" x2="336" y1="548" y2="548"/>
      <text class="s-s" x="24" y="574">${esc(chipTxt)}</text>
      <rect x="${336 - tagW}" y="560" width="${tagW}" height="20" fill="#fff"/>
      <text class="s-tag" x="${336 - tagW / 2}" y="574" text-anchor="middle">${esc(info.tag.toUpperCase())}</text>
    </svg>`;
  }

  function pinsFor(look, count) {
    if (look.pins) return look.pins;
    const n = Math.min(count, 5), rh = rowH(n);
    return Array.from({ length: n }, (_, k) => ({ n: k + 1, x: 43 / W, y: (ROW0 + k * rh + (rh - 6) / 2) / H }));
  }

  /* ----------------------------------------------------------------- showcase */
  const showcase = $('.showcase');

  function initShowcase() {
    const stage = $('[data-stage]', showcase);
    const platesEl = $('[data-plates]', showcase);
    const ticksEl = $('[data-ticks]', showcase);
    const live = $('[data-live]', showcase);
    const builds = $$('.build', showcase);
    const header = $('.site-header');
    const N = Math.min(builds.length, PROJECTS.length);

    // Build the plates and ticks
    const plates = PROJECTS.slice(0, N).map((look, i) => {
      const el = document.createElement('div');
      el.className = 'plate' + (look.photo ? ' plate-me' : '');
      el.dataset.index = i;
      const name = builds[i].querySelector('.b-name')?.textContent.trim() || look.name || '';
      const info = infoFor(builds[i]);
      const face = look.photo
        ? `<img src="${look.photo}" alt="${esc(look.alt)}" width="971" height="1619" decoding="async" fetchpriority="high">
           <span class="me-crop tl"></span><span class="me-crop tr"></span>
           <span class="me-tag"><span>Profile · 00</span></span>`
        : plateSVG(look, i, info);
      const pins = pinsFor(look, info.feats.length).map((p) =>
        `<button type="button" class="pin" data-pin="${p.n}" style="left:${p.x * 100}%;top:${p.y * 100}%" aria-label="${esc(name)}: point ${p.n}" tabindex="-1"><span class="pin-dot">${p.n}</span></button>`
      ).join('');
      el.innerHTML = `<span class="plate-shadow" aria-hidden="true"></span><div class="plate-cam"><div class="plate-face">${face}</div>${pins}</div>`;
      if (look.photo) {
        const img = el.querySelector('img');
        const fail = () => el.classList.add('no-photo');
        img.addEventListener('error', fail);
        if (img.complete && !img.naturalWidth) fail();
      }
      platesEl.appendChild(el);
      return el;
    });

    const ticks = builds.slice(0, N).map((b, i) => {
      const li = document.createElement('li');
      li.className = 'tick';
      const name = b.querySelector('.b-name')?.textContent.trim() || '';
      li.innerHTML = `<button type="button" aria-label="Project ${i}: ${esc(name)}"><span class="tick-label">${pad(i)}</span><span class="tick-bar"></span></button>`;
      li.firstChild.addEventListener('click', () => go(i));
      ticksEl.appendChild(li);
      return li;
    });

    showcase.classList.add('is-scrub');

    /* --- scroll position -> look index (continuous) --- */
    let target = 0, cur = 0, active = -1, raf = 0;
    const mobile = () => innerWidth < 850;

    function refLine() {
      const top = mobile() ? stage.getBoundingClientRect().bottom : header.offsetHeight;
      return top + (innerHeight - top) * 0.45;
    }

    function measure() {
      if (mobile()) return; // phones: cards only, switched by swipe, arrows and ticks (see go)
      const ref = refLine();
      const tops = builds.slice(0, N).map((b) => b.getBoundingClientRect().top);
      let p = 0;
      for (let i = 0; i < N; i++) {
        if (ref < tops[i]) break;
        if (i === N - 1) { p = N - 1; break; }
        const frac = (ref - tops[i]) / (tops[i + 1] - tops[i]);
        // hold each look while its text is read, then morph as the next one arrives
        p = i + clamp((frac - 0.62) / 0.38, 0, 1);
      }
      target = p;
      if (reduce) { cur = target; apply(); } else kick();
    }

    function kick() { if (!raf) raf = requestAnimationFrame(tick); }
    function tick() {
      raf = 0;
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.0015) cur = target;
      apply();
      if (cur !== target) kick();
    }

    function apply() {
      const on = Math.round(cur);
      plates.forEach((el, i) => {
        const d = i - cur, ad = Math.abs(d);
        el.style.setProperty('--d', d.toFixed(4));
        el.style.setProperty('--ad', Math.min(ad, 3).toFixed(4));
        el.style.zIndex = String(100 - Math.round(ad * 10));
        el.classList.toggle('is-far', ad > (mobile() ? 1.6 : 2.6));
        el.classList.toggle('is-on', i === on);
      });
      ticks.forEach((t, j) => t.style.setProperty('--f', clamp(cur - j + 1, 0, 1).toFixed(3)));
      showcase.classList.toggle('is-past0', cur > 0.25);
      // wide screens: photo sits right of the name, then the showcase re-centres as the name fades
      const intro = 1 - clamp(cur, 0, 1);
      const wide = innerWidth >= 1100;
      stage.style.setProperty('--ax', wide ? (50 + 14 * intro).toFixed(2) + '%' : '50%');
      stage.style.setProperty('--head-o', wide ? clamp(1 - cur * 1.6, 0, 1).toFixed(3) : '1');
      showcase.classList.toggle('is-headless', wide && cur > 0.6);
      if (on !== active) setActive(on);
    }

    function setActive(i) {
      if (zoomed && zoomIdx !== i) zoomOut();
      active = i;
      builds.forEach((b, k) => b.classList.toggle('is-on', k === i));
      ticks.forEach((t, k) => {
        t.classList.toggle('is-on', k === i);
        t.firstChild.setAttribute('aria-current', k === i ? 'true' : 'false');
      });
      plates.forEach((el, k) => el.querySelectorAll('.pin').forEach((p) => (p.tabIndex = k === i ? 0 : -1)));
      const b = builds[i];
      const name = i === 0 ? 'Binara Prabhanga' : b.querySelector('.b-name').textContent.trim();
      setHud(i);
      live.textContent = `Project ${i} of ${N - 1}: ${name}`;
      syncNav();
    }
    const hudEl = $('[data-hud]', showcase);
    function setHud(i) {
      if (!hudEl) return;
      const [title, rows] = PROJECTS[i].hud;
      const w = Math.max(...rows.map((r) => r[0].length));
      hudEl.innerHTML = `// ${esc(title)} · ${pad(i)}/${pad(N - 1)}\n` +
        rows.map(([k, v]) => `<i>${esc(k.padEnd(w, ' '))}</i> <b>${esc(v)}</b>`).join('\n');
    }

    function go(i) {
      i = clamp(i, 0, N - 1);
      if (mobile()) { target = i; if (reduce) { cur = target; apply(); } else kick(); return; }
      const y = i === 0 ? 0 : scrollY + builds[i].getBoundingClientRect().top - refLine() + 6;
      scrollTo({ top: Math.max(0, Math.round(y)), behavior: reduce ? 'auto' : 'smooth' });
    }

    $('[data-prev]', showcase).addEventListener('click', () => go(active - 1));
    $('[data-next]', showcase).addEventListener('click', () => go(active + 1));
    platesEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && zoomed) zoomOut(); });

    // Swipe on the stage (phones)
    let sx = 0, sy = 0, swiping = false;
    platesEl.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; swiping = true; });
    platesEl.addEventListener('pointerup', (e) => {
      if (!swiping) return; swiping = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!zoomed && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(active + (dx < 0 ? 1 : -1));
    });

    /* --- camera push-in --- */
    let zoomed = false, zoomIdx = -1, zoomPin = 0;

    function zoomTo(n) {
      const plate = plates[active];
      const pin = plate.querySelector(`.pin[data-pin="${n}"]`);
      if (!pin) return;
      if (zoomed && zoomPin === n) return zoomOut();
      const cam = plate.querySelector('.plate-cam');
      const pr = plate.getBoundingClientRect();
      const sr = platesEl.getBoundingClientRect();
      const z = mobile() ? 2 : 2.3;
      const px = pr.left + (parseFloat(pin.style.left) / 100) * pr.width;
      const py = pr.top + (parseFloat(pin.style.top) / 100) * pr.height;
      const cx = pr.left + pr.width / 2, cy = pr.top + pr.height / 2;
      const tx = sr.left + sr.width / 2 - (cx + z * (px - cx));
      const ty = sr.top + sr.height / 2 - (cy + z * (py - cy));
      cam.style.setProperty('--z', z);
      cam.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${z})`;
      zoomed = true; zoomIdx = active; zoomPin = n;
      showcase.classList.add('is-zoom');
      markSel(n);
    }

    function zoomOut() {
      plates.forEach((p) => { const c = p.querySelector('.plate-cam'); c.style.transform = ''; c.style.setProperty('--z', 1); });
      zoomed = false; zoomPin = 0;
      showcase.classList.remove('is-zoom');
      markSel(0);
    }

    function markSel(n) {
      $$('.pin.is-sel, .piece.is-sel', showcase).forEach((el) => el.classList.remove('is-sel'));
      if (!n) return;
      plates[active].querySelector(`.pin[data-pin="${n}"]`)?.classList.add('is-sel');
      builds[active].querySelector(`.piece[data-pin="${n}"]`)?.classList.add('is-sel');
    }

    platesEl.addEventListener('click', (e) => {
      const pin = e.target.closest('.pin');
      const plate = e.target.closest('.plate');
      if (pin && plate && plate.classList.contains('is-on')) { e.stopPropagation(); zoomTo(+pin.dataset.pin); return; }
      if (zoomed) { zoomOut(); return; }
      if (plate && !plate.classList.contains('is-on')) go(+plate.dataset.index);
    });

    // Panel pieces: hover lights the pin; click zooms (or scrolls to that look first)
    builds.slice(0, N).forEach((b, i) => {
      $$('.piece', b).forEach((piece) => {
        const n = +piece.dataset.pin;
        const pin = () => plates[i].querySelector(`.pin[data-pin="${n}"]`);
        const node = () => plates[i].querySelector(`.node-g[data-pin="${n}"]`);
        piece.tabIndex = 0;
        piece.setAttribute('role', 'button');
        piece.addEventListener('mouseenter', () => { pin()?.classList.add('is-hot'); node()?.classList.add('is-hot'); });
        piece.addEventListener('mouseleave', () => { pin()?.classList.remove('is-hot'); node()?.classList.remove('is-hot'); });
        const act = () => { if (i === active) zoomTo(n); else go(i); };
        piece.addEventListener('click', act);
        piece.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
      });
    });
    plates.forEach((el, i) => {
      $$('.pin', el).forEach((pin) => {
        const piece = () => builds[i].querySelector(`.piece[data-pin="${pin.dataset.pin}"]`);
        pin.addEventListener('mouseenter', () => piece()?.classList.add('is-hot'));
        pin.addEventListener('mouseleave', () => piece()?.classList.remove('is-hot'));
      });
    });

    addEventListener('scroll', measure, { passive: true });
    addEventListener('resize', () => { if (zoomed) zoomOut(); measure(); });
    measure(); cur = target; apply();
  }

  /* ------------------------------------------------------ header nav state */
  const navLinks = $$('.site-header nav a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  function syncNav() {
    const y = innerHeight * 0.4;
    let on = null;
    for (const s of sections) {
      const el = s.closest('section') || s;
      const r = (s.id === 'work' ? el : s).getBoundingClientRect();
      if (r.top <= y && r.bottom > y) on = s.id;
    }
    const firstBuild = $('#work');
    if (on === 'work' && firstBuild && firstBuild.getBoundingClientRect().top > y) on = null;
    navLinks.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === '#' + on));
  }
  addEventListener('scroll', syncNav, { passive: true });
  if (showcase) initShowcase();
  syncNav();

  /* -------------------------------------------------------- music waveform */
  const wave = $('[data-wave]');
  if (wave) {
    let html = '';
    for (let i = 0; i < 44; i++) {
      const h = 22 + Math.round(70 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.17)) + 8 * Math.sin(i * 1.9));
      html += `<i style="--h:${clamp(h, 12, 100)};--dl:${(-(i * 0.11) % 1.4).toFixed(2)}s"></i>`;
    }
    wave.innerHTML = html;
  }

  /* ---------------------------------------------------- playable scale */
  const keys = $$('[data-note]');
  if (keys.length) {
    let ctx = null;
    const tone = (f) => {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.28, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
        o.connect(g).connect(ctx.destination);
        o.start(t); o.stop(t + 1.35);
      } catch (e) { /* audio not available: the keys still react visually */ }
    };
    keys.forEach((k) => k.addEventListener('click', () => {
      tone(+k.dataset.note);
      k.classList.add('is-hit');
      setTimeout(() => k.classList.remove('is-hit'), 220);
    }));
  }
})();

/* Background track: off by default, fades in and out, pauses when the tab is hidden. */
(function () {
  const btn = document.querySelector('[data-sound]');
  const audio = document.querySelector('[data-theme-audio]');
  if (!btn || !audio) return;
  const state = btn.querySelector('[data-sound-state]');
  let MAX = 0.14; // quiet on purpose: it sits behind the page
  const STEP = 40, FADE = 1500;
  let timer = null, wanted = false;
  function fade(to, done) {
    clearInterval(timer);
    const from = audio.volume, steps = FADE / STEP;
    let n = 0;
    timer = setInterval(() => {
      n++;
      audio.volume = Math.max(0, Math.min(1, from + (to - from) * (n / steps)));
      if (n >= steps) { clearInterval(timer); done && done(); }
    }, STEP);
  }
  function ui(on) {
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Pause background music' : 'Play background music');
    state.textContent = on ? 'on' : 'off';
    document.dispatchEvent(new CustomEvent('bp-sound', { detail: { on } }));
  }
  function start() {
    wanted = true; ui(true);
    document.dispatchEvent(new CustomEvent('bp-bg-start'));
    audio.volume = 0;
    const p = audio.play();
    if (p && p.catch) p.catch(() => { wanted = false; ui(false); });
    fade(MAX);
  }
  function stop() {
    wanted = false; ui(false);
    fade(0, () => audio.pause());
  }
  btn.addEventListener('click', () => (wanted ? stop() : start()));
  window.__sound = {
    audio,
    toggle: () => (wanted ? stop() : start()),
    isOn: () => wanted,
    max: () => MAX,
    setVolume: v => { MAX = v; if (wanted) { clearInterval(timer); audio.volume = v; } }
  };
  document.addEventListener('visibilitychange', () => {
    if (!wanted) return;
    if (document.hidden) audio.pause();
    else { audio.play().catch(() => {}); fade(MAX); }
  });
})();

/* Playable chess board: full rules (check, castling, en passant, promotion to queen). Two players, one screen. */
(function () {
  const root = document.querySelector('[data-chess]');
  if (!root) return;
  const statusEl = document.querySelector('[data-chess-status]');
  const GLYPH = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
  const FILES = 'abcdefgh';
  const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  // Featured position: Queen's Gambit Declined, after 7...b6 (white to move).
  const FEATURED_FEN = 'rnbq1rk1/p1p1bpp1/1p2pn1p/3p4/2PP3B/2N1PN2/PP3PPP/R2QKB1R w KQ - 0 8';
  const OPENINGS = [
    { name: "Queen's Gambit Declined", san: '1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Nf3 Be7 5.Bg5 O-O 6.e3 h6 7.Bh4 b6', mv: 'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 g1f3 f8e7 c1g5 e8g8 e2e3 h7h6 g5h4 b7b6' },
    { name: 'Italian Game', san: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5', mv: 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5' },
    { name: 'Ruy López', san: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7', mv: 'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7' },
    { name: 'Scotch Game', san: '1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6', mv: 'e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6' },
    { name: 'Sicilian Defence', san: '1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6', mv: 'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6' },
    { name: 'French Defence', san: '1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.Bg5 Be7', mv: 'e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7' },
    { name: 'Caro-Kann Defence', san: '1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5', mv: 'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5' },
    { name: "King's Indian Defence", san: '1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O', mv: 'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8' },
    { name: 'English Opening', san: '1.c4 e5 2.Nc3 Nf6 3.Nf3 Nc6', mv: 'c2c4 e7e5 b1c3 g8f6 g1f3 b8c6' },
    { name: 'London System', san: '1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Bd6', mv: 'd2d4 d7d5 c1f4 g8f6 e2e3 e7e6 g1f3 f8d6' }
  ];
  const MOVE_MS = 750;
  const KN = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  const KG = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const DG = [[-1,-1],[-1,1],[1,-1],[1,1]], ST = [[-1,0],[1,0],[0,-1],[0,1]];

  function fromFen(fen) {
    const [pos, turn, cas] = fen.split(' '), b = [];
    pos.split('/').forEach(row => { for (const ch of row) {
      if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) b.push(null);
      else b.push((ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase());
    } });
    const has = k => (cas.indexOf(k) >= 0 ? 1 : 0);
    return { b, turn, c: { wK: has('K'), wQ: has('Q'), bK: has('k'), bQ: has('q') }, ep: -1, last: null };
  }
  const fresh = () => fromFen(START_FEN);
  const featured = () => fromFen(FEATURED_FEN);
  const clone = s => ({ b: s.b.slice(), turn: s.turn, c: Object.assign({}, s.c), ep: s.ep, last: s.last });
  const inb = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

  function attacked(b, sq, by) {
    const r = sq >> 3, c = sq & 7, pd = by === 'w' ? 1 : -1;
    for (const dc of [-1, 1]) { const rr = r + pd, cc = c + dc; if (inb(rr, cc) && b[rr*8+cc] === by + 'P') return true; }
    for (const [dr, dc] of KN) { const rr = r + dr, cc = c + dc; if (inb(rr, cc) && b[rr*8+cc] === by + 'N') return true; }
    for (const [dr, dc] of KG) { const rr = r + dr, cc = c + dc; if (inb(rr, cc) && b[rr*8+cc] === by + 'K') return true; }
    const ray = (dirs, types) => { for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc;
      while (inb(rr, cc)) { const p = b[rr*8+cc]; if (p) { if (p[0] === by && types.includes(p[1])) return true; break; } rr += dr; cc += dc; } } return false; };
    return ray(DG, 'BQ') || ray(ST, 'RQ');
  }
  const kingSq = (b, col) => b.indexOf(col + 'K');
  const inCheck = (s, col) => attacked(s.b, kingSq(s.b, col), col === 'w' ? 'b' : 'w');

  function pseudo(s, from) {
    const p = s.b[from]; if (!p) return [];
    const col = p[0], t = p[1], r = from >> 3, c = from & 7, opp = col === 'w' ? 'b' : 'w', out = [];
    const add = (to, extra) => out.push(Object.assign({ from, to }, extra || {}));
    if (t === 'P') {
      const d = col === 'w' ? -1 : 1, start = col === 'w' ? 6 : 1;
      if (inb(r + d, c) && !s.b[(r+d)*8+c]) { add((r+d)*8+c);
        if (r === start && !s.b[(r+2*d)*8+c]) add((r+2*d)*8+c, { dbl: 1 }); }
      for (const dc of [-1, 1]) { const rr = r + d, cc = c + dc; if (!inb(rr, cc)) continue; const to = rr*8+cc;
        if (s.b[to] && s.b[to][0] === opp) add(to, { cap: 1 }); else if (to === s.ep) add(to, { cap: 1, enp: 1 }); }
    } else if (t === 'N' || t === 'K') {
      for (const [dr, dc] of (t === 'N' ? KN : KG)) { const rr = r + dr, cc = c + dc; if (!inb(rr, cc)) continue;
        const q = s.b[rr*8+cc]; if (!q || q[0] === opp) add(rr*8+cc, q ? { cap: 1 } : null); }
      if (t === 'K') {
        const row = col === 'w' ? 7 : 0, home = row * 8 + 4;
        if (from === home && !attacked(s.b, home, opp)) {
          if (s.c[col+'K'] && !s.b[home+1] && !s.b[home+2] && s.b[home+3] === col+'R' && !attacked(s.b, home+1, opp) && !attacked(s.b, home+2, opp)) add(home+2, { castle: 'K' });
          if (s.c[col+'Q'] && !s.b[home-1] && !s.b[home-2] && !s.b[home-3] && s.b[home-4] === col+'R' && !attacked(s.b, home-1, opp) && !attacked(s.b, home-2, opp)) add(home-2, { castle: 'Q' });
        }
      }
    } else {
      const dirs = t === 'B' ? DG : t === 'R' ? ST : DG.concat(ST);
      for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc;
        while (inb(rr, cc)) { const q = s.b[rr*8+cc];
          if (!q) add(rr*8+cc); else { if (q[0] === opp) add(rr*8+cc, { cap: 1 }); break; }
          rr += dr; cc += dc; } }
    }
    return out;
  }
  function play(s, m) {
    const n = clone(s), p = n.b[m.from], col = p[0];
    n.b[m.to] = p; n.b[m.from] = null;
    if (m.enp) n.b[m.to + (col === 'w' ? 8 : -8)] = null;
    if (m.castle === 'K') { n.b[m.to - 1] = n.b[m.to + 1]; n.b[m.to + 1] = null; }
    if (m.castle === 'Q') { n.b[m.to + 1] = n.b[m.to - 2]; n.b[m.to - 2] = null; }
    if (p[1] === 'P' && (m.to >> 3 === 0 || m.to >> 3 === 7)) n.b[m.to] = col + 'Q';
    n.ep = m.dbl ? (m.from + m.to) / 2 : -1;
    if (p[1] === 'K') { n.c[col+'K'] = 0; n.c[col+'Q'] = 0; }
    [[56,'wQ'],[63,'wK'],[0,'bQ'],[7,'bK']].forEach(([sq, k]) => { if (m.from === sq || m.to === sq) n.c[k] = 0; });
    n.turn = col === 'w' ? 'b' : 'w'; n.last = [m.from, m.to];
    return n;
  }
  const legal = (s, from) => pseudo(s, from).filter(m => !inCheck(play(s, m), s.b[from][0]));
  const anyMove = s => { for (let i = 0; i < 64; i++) if (s.b[i] && s.b[i][0] === s.turn && legal(s, i).length) return true; return false; };
  window.__chess = { play, legal, fresh, featured, inCheck, anyMove };

  let st = featured(), hist = [], sel = -1, targets = [], over = false, timer = null, auto = null;
  const sqs = [];
  for (let i = 0; i < 64; i++) {
    const d = document.createElement('div');
    d.className = 'sq' + (((i >> 3) + (i & 7)) % 2 ? ' d' : '');
    d.dataset.i = i;
    root.appendChild(d); sqs.push(d);
  }
  function render() {
    const tg = new Map(targets.map(m => [m.to, m]));
    const chk = inCheck(st, st.turn) ? kingSq(st.b, st.turn) : -1;
    sqs.forEach((d, i) => {
      const p = st.b[i];
      d.className = 'sq' + (((i >> 3) + (i & 7)) % 2 ? ' d' : '') + (st.last && st.last.includes(i) ? ' last' : '') +
        (i === sel ? ' sel' : '') + (i === chk ? ' chk' : '') + (tg.has(i) ? ' tgt' + (tg.get(i).cap ? ' cap' : '') : '') +
        (p && p[0] === st.turn && !over && !auto ? ' mine' : '');
      d.innerHTML = p ? '<span class="pc ' + p[0] + '">' + GLYPH[p[1]] + '︎</span>' : '';
      if (i >> 3 === 7) d.dataset.f = FILES[i & 7];
    });
    const side = st.turn === 'w' ? 'White' : 'Black';
    if (!anyMove(st)) { over = true;
      statusEl.textContent = inCheck(st, st.turn) ? 'Checkmate. ' + (st.turn === 'w' ? 'Black' : 'White') + ' wins' : 'Stalemate. A draw'; }
    else { over = false; statusEl.textContent = side + ' to move' + (inCheck(st, st.turn) ? ' · check' : ''); }
    if (auto) statusEl.textContent = auto.name + ' · move ' + auto.i + ' of ' + auto.n;
  }
  function select(i) {
    const p = st.b[i];
    if (over || auto || !p || p[0] !== st.turn) { sel = -1; targets = []; } else { sel = i; targets = legal(st, i); }
    render();
  }
  function tryMove(to) {
    const m = targets.find(x => x.to === to);
    if (!m) return false;
    hist.push(st); st = play(st, m); sel = -1; targets = []; render(); return true;
  }
  let drag = null;
  root.addEventListener('pointerdown', e => {
    const d = e.target.closest('.sq'); if (!d || auto) return;
    const i = +d.dataset.i;
    if (sel >= 0 && targets.some(m => m.to === i)) { tryMove(i); return; }
    select(i);
    if (sel === i) drag = { from: i, x: e.clientX, y: e.clientY, ghost: null };
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) {
      const p = st.b[drag.from], g = document.createElement('div');
      g.className = 'cg-ghost ' + p[0]; g.textContent = GLYPH[p[1]] + '︎'; document.body.appendChild(g); drag.ghost = g;
      if (sqs[drag.from].firstChild) sqs[drag.from].firstChild.style.opacity = '.25';
    }
    if (drag.ghost) { drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px'; }
  });
  window.addEventListener('pointerup', e => {
    if (!drag) return;
    const dr = drag; drag = null;
    if (!dr.ghost) return;
    dr.ghost.remove();
    const el = document.elementFromPoint(e.clientX, e.clientY), d = el && el.closest && el.closest('.sq');
    if (!(d && root.contains(d) && tryMove(+d.dataset.i))) render();
  });
  const list = document.querySelector('[data-openings]');
  const obtn = OPENINGS.map(o => {
    const li = document.createElement('li'), bt = document.createElement('button');
    bt.type = 'button'; bt.className = 'op';
    bt.innerHTML = '<b></b><span class="mono"></span>';
    bt.firstChild.textContent = o.name; bt.lastChild.textContent = o.san;
    bt.addEventListener('click', () => playOpening(o, bt));
    li.appendChild(bt); if (list) list.appendChild(li); return bt;
  });
  const lit = b => obtn.forEach(x => x.classList.toggle('is-on', x === b));
  function stopAuto() { clearTimeout(timer); timer = null; auto = null; }
  const sqOf = s => (8 - +s[1]) * 8 + FILES.indexOf(s[0]);
  function playOpening(o, bt) {
    stopAuto(); st = fresh(); hist = []; sel = -1; targets = []; lit(bt);
    const seq = o.mv.split(' ');
    auto = { name: o.name, n: seq.length, i: 0 };
    render();
    (function step() {
      timer = setTimeout(() => {
        const mv = seq[auto.i], from = sqOf(mv.slice(0, 2)), to = sqOf(mv.slice(2, 4));
        const m = st.b[from] && legal(st, from).find(x => x.to === to);
        if (!m) { stopAuto(); render(); return; }
        hist.push(st); st = play(st, m); auto.i++; 
        if (auto.i >= seq.length) { stopAuto(); render(); statusEl.textContent = o.name + ' · your move'; }
        else { render(); step(); }
      }, MOVE_MS);
    })();
  }
  document.querySelector('[data-chess-undo]').addEventListener('click', () => { stopAuto(); if (hist.length) { st = hist.pop(); sel = -1; targets = []; } render(); });
  document.querySelector('[data-chess-reset]').addEventListener('click', () => { stopAuto(); st = fresh(); hist = []; sel = -1; targets = []; lit(null); render(); });
  render();
})();

/* Music plate: Player / Keyboard tabs, and the Spotify-style player. */
(function () {
  const plate = document.querySelector('[data-plate]');
  if (!plate) return;
  const tabs = [...plate.querySelectorAll('[data-tab]')];
  const panes = [...plate.querySelectorAll('[data-pane]')];
  function show(name) {
    tabs.forEach(t => { const on = t.dataset.tab === name; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    panes.forEach(p => { p.hidden = p.dataset.pane !== name; });
    plate.dataset.view = name;
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t.dataset.tab));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      n.focus(); show(n.dataset.tab);
    });
  });
  show('player');
  const S = () => window.__sound;
  const audio = document.querySelector('[data-player-audio]');
  const seek = plate.querySelector('[data-seek]'), vol = plate.querySelector('[data-vol]');
  const now = plate.querySelector('[data-t-now]'), len = plate.querySelector('[data-t-len]');
  const play = plate.querySelector('[data-play]');
  if (!audio || !seek || !play) return;
  const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const fill = (el, pct) => el.style.setProperty('--p', pct + '%');
  // waveform: a fixed shape, filled in as the song plays; click or drag to seek
  const wf = plate.querySelector('[data-wf]'), N = 72, bars = [];
  if (wf) {
    for (let i = 0; i < N; i++) {
      const s = Math.abs(Math.sin(i * 0.41) * Math.cos(i * 0.13 + 1)), n = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      const b = document.createElement('i'); b.style.setProperty('--h', Math.round(20 + 62 * s + 18 * n));
      wf.appendChild(b); bars.push(b);
    }
  }
  let scrubbing = false, shown = -2;
  function paint() {
    const d = audio.duration, c = audio.currentTime, f = isFinite(d) && d ? c / d : 0;
    len.textContent = isFinite(d) ? fmt(d) : '0:00';
    if (!scrubbing) { now.textContent = fmt(c); seek.value = f * 100; fill(seek, f * 100); }
    const k = Math.floor(f * N);
    if (k !== shown) { shown = k; bars.forEach((b, i) => { b.classList.toggle('done', i < k); b.classList.toggle('cur', i === k && f > 0); }); }
  }
  function seekTo(f) {
    const d = audio.duration; if (!isFinite(d)) return;
    audio.currentTime = Math.min(Math.max(f, 0), 0.999) * d; paint();
  }
  if (wf) {
    let down = false;
    const at = e => { const r = wf.getBoundingClientRect(); seekTo((e.clientX - r.left) / r.width); };
    wf.addEventListener('pointerdown', e => { down = true; try { wf.setPointerCapture(e.pointerId); } catch (x) {} at(e); });
    wf.addEventListener('pointermove', e => { if (down) at(e); });
    wf.addEventListener('pointerup', () => { down = false; });
    wf.addEventListener('pointercancel', () => { down = false; });
  }
  const stateEl = plate.querySelector('[data-np-state]');
  const label = t => { if (stateEl) stateEl.textContent = t; };
  ['timeupdate', 'loadedmetadata', 'durationchange'].forEach(ev => audio.addEventListener(ev, paint));
  // Start fetching the song before it is needed, so Play responds at once: when the Music section is near, or on first touch.
  let warmed = false;
  const warm = () => { if (warmed) return; warmed = true; audio.preload = 'auto'; audio.load(); };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { warm(); io.disconnect(); } }, { rootMargin: '1200px 0px' });
    io.observe(plate);
  } else warm();
  ['pointerenter', 'touchstart', 'focusin'].forEach(ev => plate.addEventListener(ev, warm, { once: true, passive: true }));
  // Playing here stops the quiet background loop. Starting the loop pauses the player.
  play.addEventListener('click', () => {
    if (audio.paused) {
      if (S() && S().isOn()) S().toggle();
      audio.volume = +vol.value; audio.muted = false; if (mute) { mute.classList.remove('is-muted'); mute.setAttribute('aria-pressed', 'false'); }
      if (audio.readyState < 3) { plate.classList.add('is-loading'); label('Buffering'); }
      audio.play().catch(() => { plate.classList.remove('is-loading'); });
    }
    else audio.pause();
  });
  const mark = on => {
    plate.classList.toggle('is-playing', on);
    play.setAttribute('aria-label', (on ? 'Pause' : 'Play') + ' Octave Leap');
    label(on ? 'Now playing' : (audio.currentTime > 0.5 ? 'Paused' : 'Single'));
  };
  audio.addEventListener('play', () => mark(true));
  audio.addEventListener('pause', () => mark(false));
  audio.addEventListener('ended', () => { mark(false); audio.currentTime = 0; label('Single'); paint(); });
  audio.addEventListener('waiting', () => { plate.classList.add('is-loading'); label('Buffering'); });
  ['playing', 'canplay'].forEach(ev => audio.addEventListener(ev, () => { plate.classList.remove('is-loading'); if (!audio.paused) label('Now playing'); }));
  audio.addEventListener('error', () => { plate.classList.remove('is-loading', 'is-playing'); label("Couldn't load the song"); });
  const rep = plate.querySelector('[data-repeat]'), mute = plate.querySelector('[data-mute]');
  if (rep) rep.addEventListener('click', () => {
    audio.loop = !audio.loop; rep.classList.toggle('is-on', audio.loop); rep.setAttribute('aria-pressed', audio.loop ? 'true' : 'false');
  });
  if (mute) mute.addEventListener('click', () => {
    audio.muted = !audio.muted; mute.classList.toggle('is-muted', audio.muted); mute.setAttribute('aria-pressed', audio.muted ? 'true' : 'false');
    mute.setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute');
  });
  document.addEventListener('bp-bg-start', () => audio.pause());
  seek.addEventListener('input', () => {
    scrubbing = true; const d = audio.duration; if (!isFinite(d)) return;
    now.textContent = fmt((seek.value / 100) * d); fill(seek, seek.value);
  });
  seek.addEventListener('change', () => {
    const d = audio.duration; if (isFinite(d)) audio.currentTime = (seek.value / 100) * d;
    scrubbing = false;
  });
  plate.querySelectorAll('[data-skip]').forEach(b => b.addEventListener('click', () => {
    const d = audio.duration; if (!isFinite(d)) return;
    audio.currentTime = Math.min(d - 0.1, Math.max(0, audio.currentTime + +b.dataset.skip));
  }));
  audio.volume = +vol.value;
  vol.addEventListener('input', () => { fill(vol, vol.value * 100); audio.volume = +vol.value; });
  fill(vol, +vol.value * 100);
  paint();
})();

/* Piano: two octaves (C4 to C6). Mouse, touch (drag across keys) and computer keyboard. */
(function () {
  const root = document.querySelector('[data-piano]');
  if (!root) return;
  const plate = root.closest('[data-plate]');
  const LOW = 60, HIGH = 84, BLACK = [1, 3, 6, 8, 10], PENT = [0, 3, 5, 7, 10]; // C, Eb, F, G, Bb
  const NAMES = ['C', 'C\u266F', 'D', 'E\u266D', 'E', 'F', 'F\u266F', 'G', 'A\u266D', 'A', 'B\u266D', 'B'];
  const LABEL = { 60:'z',61:'s',62:'x',63:'d',64:'c',65:'v',66:'g',67:'b',68:'h',69:'n',70:'j',71:'m',
                  72:'q',73:'2',74:'w',75:'3',76:'e',77:'r',78:'5',79:'t',80:'6',81:'y',82:'7',83:'u',84:'i' };
  const ALT = { ',': 72, 'l': 73, '.': 74, ';': 75, '/': 76 };
  const KEYMAP = {}; Object.keys(LABEL).forEach(m => { KEYMAP[LABEL[m]] = +m; }); Object.assign(KEYMAP, ALT);
  const whites = []; for (let m = LOW; m <= HIGH; m++) if (!BLACK.includes(m % 12)) whites.push(m);
  const el = {};
  let wi = 0;
  for (let m = LOW; m <= HIGH; m++) {
    const black = BLACK.includes(m % 12), d = document.createElement('div');
    d.dataset.m = m;
    if (PENT.includes(m % 12)) d.dataset.pent = '1';
    const name = NAMES[m % 12] + (Math.floor(m / 12) - 1);
    d.setAttribute('aria-label', name);
    const dot = '<span class="pd"></span>';
    if (black) {
      d.className = 'bk';
      d.style.left = ((wi / whites.length) * 100 - 2.07) + '%';
      d.innerHTML = dot + '<span class="kl">' + (LABEL[m] || '') + '</span>';
    } else {
      d.className = 'wk'; wi++;
      d.innerHTML = dot + (m % 12 === 0 ? '<span class="kn">' + name + '</span>' : '') + '<span class="kl">' + (LABEL[m] || '') + '</span>';
    }
    root.appendChild(d); el[m] = d;
  }
  root.classList.add('penta');
  const pbtn = document.querySelector('[data-penta]');
  if (pbtn) pbtn.addEventListener('click', () => {
    const on = root.classList.toggle('penta');
    pbtn.classList.toggle('is-on', on); pbtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });

  /* sound */
  let ctx = null, master = null;
  const voices = new Map();
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function on(m) {
    if (voices.has(m) || !ensure()) return;
    const f = 440 * Math.pow(2, (m - 69) / 12), t = ctx.currentTime;
    const g = ctx.createGain(), lp = ctx.createBiquadFilter(), o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o1.type = 'triangle'; o1.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2; g2.gain.value = 0.28;
    lp.type = 'lowpass'; lp.frequency.value = 3400;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.34, t + 0.008); g.gain.setTargetAtTime(0.16, t + 0.01, 0.35);
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(master);
    o1.start(t); o2.start(t);
    voices.set(m, { g, o1, o2 });
    el[m].classList.add('on');
  }
  function off(m) {
    const v = voices.get(m); if (!v) return;
    const t = ctx.currentTime;
    v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(Math.max(v.g.gain.value, 0.0001), t); v.g.gain.setTargetAtTime(0, t, 0.09);
    v.o1.stop(t + 0.6); v.o2.stop(t + 0.6);
    voices.delete(m); el[m].classList.remove('on');
  }

  /* mouse and touch: press, and glide across keys */
  let cur = null;
  const keyAt = (x, y) => { const e = document.elementFromPoint(x, y), k = e && e.closest && e.closest('[data-m]'); return k && root.contains(k) ? +k.dataset.m : null; };
  root.addEventListener('pointerdown', e => {
    const m = keyAt(e.clientX, e.clientY); if (m === null) return;
    try { root.setPointerCapture(e.pointerId); } catch (x) {}
    cur = m; on(m); e.preventDefault();
  });
  root.addEventListener('pointermove', e => {
    if (cur === null) return;
    const m = keyAt(e.clientX, e.clientY);
    if (m !== null && m !== cur) { off(cur); cur = m; on(m); }
  });
  const up = () => { if (cur !== null) { off(cur); cur = null; } };
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);

  /* computer keyboard (only while the Keyboard tab is open) */
  const held = new Set();
  const active = e => plate && plate.dataset.view === 'keys' && !e.ctrlKey && !e.metaKey && !e.altKey &&
    !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  document.addEventListener('keydown', e => {
    if (!active(e)) return;
    const m = KEYMAP[e.key.toLowerCase()]; if (m === undefined) return;
    e.preventDefault(); if (e.repeat || held.has(e.key)) return;
    held.add(e.key); on(m);
  });
  document.addEventListener('keyup', e => {
    const m = KEYMAP[e.key.toLowerCase()]; if (m === undefined || !held.has(e.key)) return;
    held.delete(e.key); off(m);
  });
  window.addEventListener('blur', () => { held.clear(); [...voices.keys()].forEach(off); });
})();

/* Ghost hand hints: a pointing hand glides to a control and taps it, with a short label. Plays once per section. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  const HAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v5.5c0 3-2 5.5-5.5 5.5h-1.2c-1.8 0-3-.8-4-2.2L4.8 14a1.4 1.4 0 0 1 2.2-1.7L9 14.5" fill="#fff" fill-opacity=".95" stroke="#15191e" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function hint(container, getTarget, text, ok) {
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'ghost'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="gh-ring"></span><div class="gh-hand">' + HAND + '<span class="gh-tip"></span></div>';
    el.querySelector('.gh-tip').textContent = text;
    el.style.display = 'none';
    container.appendChild(el);
    const hand = el.querySelector('.gh-hand'), ring = el.querySelector('.gh-ring');
    let done = false, anims = [], timer = null, seen = false;
    function stop() {
      done = true; clearTimeout(timer); anims.forEach(a => { try { a.cancel(); } catch (x) {} }); anims = [];
      el.style.display = 'none';
    }
    function run() {
      if (done || !ok()) return;
      const t = getTarget(); if (!t) return;
      const c = container.getBoundingClientRect(), r = t.getBoundingClientRect();
      if (!r.width) return;
      const tx = r.left - c.left + r.width / 2, ty = r.top - c.top + r.height / 2;
      el.classList.toggle('left', tx > c.width * 0.6);
      el.style.display = 'block';
      ring.style.left = (tx - 17) + 'px'; ring.style.top = (ty - 17) + 'px';
      const at = 'translate(' + (tx - 17) + 'px,' + (ty - 6) + 'px)';
      const from = 'translate(' + (tx + 60) + 'px,' + (ty + 70) + 'px)';
      if (still) {
        hand.style.transform = at; hand.style.opacity = 1;
        timer = setTimeout(stop, 4500); return;
      }
      // A hand does not travel in a straight line: it arcs in, overshoots a little, settles, hesitates, then presses.
      const TOTAL = 2700, STEP = 40;
      const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
      const ease = u => u * u * u * (u * (u * 6 - 15) + 10); // minimum-jerk: slow, fast, slow
      const lerp = (p, q, u) => ({ x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u });
      const bez = (p0, p1, p2, p3, u) => {
        const v = 1 - u, w0 = v * v * v, w1 = 3 * v * v * u, w2 = 3 * v * u * u, w3 = u * u * u;
        return { x: w0 * p0.x + w1 * p1.x + w2 * p2.x + w3 * p3.x, y: w0 * p0.y + w1 * p1.y + w2 * p2.y + w3 * p3.y };
      };
      function plan() {
        const ang = rnd(0.3, 1.25), dist = rnd(130, 190);
        const S = { x: tx + Math.cos(ang) * dist, y: ty + Math.sin(ang) * dist }, T = { x: tx, y: ty };
        const dx = T.x - S.x, dy = T.y - S.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        const arc = rnd(26, 58) * (Math.random() < 0.5 ? -1 : 1);
        const O = { x: T.x + ux * rnd(9, 16), y: T.y + uy * rnd(9, 16) };
        const C1 = { x: S.x + dx * 0.28 - uy * arc, y: S.y + dy * 0.28 + ux * arc };
        const C2 = { x: S.x + dx * 0.78 - uy * arc * 0.35, y: S.y + dy * 0.78 + ux * arc * 0.35 };
        const away = { x: T.x + rnd(28, 70), y: T.y + rnd(38, 80) };
        const ph = rnd(0, 6.28), kf = [];
        let prev = S, rot = 0;
        for (let t = 0; t <= TOTAL; t += STEP) {
          let p, sc = 1, o = 1, extra = 0;
          if (t < 120) { p = { x: S.x + Math.sin(t / 90 + ph) * 1.2, y: S.y }; o = t / 120; }
          else if (t < 900) { p = bez(S, C1, C2, O, ease((t - 120) / 780)); p.x += Math.sin(t / 55 + ph) * 0.9; p.y += Math.cos(t / 47 + ph) * 0.9; }
          else if (t < 1100) { p = lerp(O, T, ease((t - 900) / 200)); }
          else if (t < 1200) { p = { x: T.x + Math.sin((t - 1100) / 40) * 0.8, y: T.y + Math.cos((t - 1100) / 35) * 0.8 }; }
          else if (t < 1360) { const u = ease((t - 1200) / 160); p = { x: T.x, y: T.y + 2 * u }; sc = 1 - 0.14 * u; extra = -5 * u; }
          else if (t < 1550) { const u = ease((t - 1360) / 190); p = { x: T.x, y: T.y + 2 * (1 - u) }; sc = 0.86 + 0.17 * u - (u > 0.7 ? 0.03 * (u - 0.7) / 0.3 : 0); extra = -5 * (1 - u); }
          else if (t < 1900) { p = { x: T.x + Math.sin((t - 1550) / 160 + ph) * 1.6, y: T.y + Math.cos((t - 1550) / 210 + ph) * 1.4 }; }
          else { const u = ease((t - 1900) / 800); p = lerp(T, away, u); o = 1 - u; }
          const tilt = Math.max(-9, Math.min(7, (p.x - prev.x) * 0.9)) + extra;
          rot = rot * 0.78 + tilt * 0.22; prev = p;
          kf.push({ transform: 'translate(' + (p.x - 17).toFixed(1) + 'px,' + (p.y - 6).toFixed(1) + 'px) rotate(' + rot.toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')', opacity: +o.toFixed(3), offset: t / TOTAL });
        }
        return kf;
      }
      const ringKf = [
        { transform: 'scale(.3)', opacity: 0, offset: 0 },
        { transform: 'scale(.3)', opacity: 0, offset: 1200 / TOTAL },
        { transform: 'scale(.4)', opacity: 0.9, offset: 1220 / TOTAL },
        { transform: 'scale(1.9)', opacity: 0, offset: 1850 / TOTAL },
        { transform: 'scale(1.9)', opacity: 0, offset: 1 }
      ];
      [0, 1].forEach(n => {
        const opt = { duration: TOTAL, delay: n * (TOTAL + 250), easing: 'linear', fill: 'both' };
        anims.push(hand.animate(plan(), opt));
        anims.push(ring.animate(ringKf, opt));
      });
      timer = setTimeout(stop, 2 * TOTAL + 700);
    }
    ['pointerdown', 'keydown'].forEach(ev => container.addEventListener(ev, stop, true));
    new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting && !seen && !done) { seen = true; timer = setTimeout(run, 150); }
      else if (!en.isIntersecting && seen) stop();
    }), { threshold: 0.25 }).observe(container);
    return stop;
  }
  const plate = document.querySelector('[data-plate]');
  const stopMusic = hint(plate, () => plate.querySelector('[data-play]'), 'Play it!', () => plate.dataset.view === 'player');
  const pa = document.querySelector('[data-player-audio]');
  if (pa && plate) pa.addEventListener('play', () => plate.dispatchEvent(new Event('keydown')));
  const board = document.querySelector('.chess-board');
  hint(board, () => board.querySelectorAll('.op')[1], 'Try a new game!', () => true);
})();

/* Beat pulse: a few UI details breathe with the bass of whichever track is playing, very faintly.
   The envelopes in beats.js were measured from the two mp3 files, so the page never has to touch the audio signal.
   --b is 0 to 1. The quiet background loop uses about half strength; the player follows its own volume slider. */
(function () {
  const B = window.BP_BEATS;
  if (!B || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const dec = s => { const bin = atob(s), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; };
  const bg = document.querySelector('[data-theme-audio]'), pl = document.querySelector('[data-player-audio]');
  const tracks = [];
  if (bg && B.theme) tracks.push({ el: bg, env: dec(B.theme.data), fps: B.theme.fps,
    amp: () => 0.5 * Math.min(1, bg.volume / ((window.__sound && window.__sound.max()) || 0.14)) });
  if (pl && B.leap) tracks.push({ el: pl, env: dec(B.leap.data), fps: B.leap.fps,
    amp: () => (pl.muted ? 0 : Math.pow(pl.volume, 0.85)) });
  if (!tracks.length) return;
  const root = document.documentElement;
  let raf = 0, level = 0, shown = -1, last = 0;
  function tick(now) {
    raf = 0;
    const dt = Math.min(64, last ? now - last : 16); last = now;
    let target = 0, active = false;
    for (const t of tracks) {
      if (t.el.paused || t.el.ended) continue;
      active = true;
      const i = Math.floor((t.el.currentTime + 0.04) * t.fps);
      target = Math.max(target, ((t.env[i] || 0) / 255) * t.amp());
    }
    level = Math.max(target, level * Math.pow(0.86, dt / 16.7)); // quick attack, soft release
    if (Math.abs(level - shown) > 0.004) { shown = level; root.style.setProperty('--b', level.toFixed(3)); }
    if (active || level > 0.01) raf = requestAnimationFrame(tick);
    else { root.style.setProperty('--b', '0'); root.classList.remove('beaty'); shown = -1; last = 0; }
  }
  const kick = () => { root.classList.add('beaty'); if (!raf) raf = requestAnimationFrame(tick); };
  tracks.forEach(t => { t.el.addEventListener('play', kick); t.el.addEventListener('playing', kick); });
})();
