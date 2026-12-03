/* ==========================================================================
   lab.js — 5 Simulateurs Interactifs de Physique CPGE (Canvas HiDPI)
   ========================================================================== */

(function () {
  let canvas, ctx, controlsEl, readoutEl, titleEl, badgeEl, noteEl, hintEl;
  let activeTab = 0;
  let animId = null;
  let lastTs = 0;

  const state = {
    t0: { sigma: 0.0, w0: 3.0, t: 0, running: true, trail: [] },
    t1: { x: 1.0, Q: 2.0, phaseAnim: 0 },
    t2: { Q: 2.0, showI: true, showUc: true, showUl: true },
    t3: { type: 'lp2', Q: 2.0 },
    t4: { sig: 'square', flt: 'lp1', fcRatio: 2.5, Q: 3.0 },
  };

  function fmt(v, d = 2) {
    return (Math.abs(v) < 1e-4 ? 0 : v).toFixed(d).replace('.', ',');
  }

  function getTheme() {
    const cs = getComputedStyle(document.documentElement);
    const g = (k, fb) => (cs.getPropertyValue(k) || '').trim() || fb;
    return {
      bg: g('--paper-elevated', '#fcfeff'),
      subtle: g('--paper-subtle', '#e9efec'),
      fg: g('--ink', '#172624'),
      muted: g('--ink-muted', '#697a76'),
      border: g('--hairline', '#d4dfda'),
      c1: g('--chart-1', '#126d5b'),
      c2: g('--chart-2', '#c14c1a'),
      c3: g('--chart-3', '#1f6499'),
      c4: g('--chart-4', '#b5243c'),
      c5: g('--chart-5', '#5a6c68'),
      accentSoft: g('--accent-soft', 'rgba(18,109,91,0.12)'),
      copperSoft: g('--copper-soft', 'rgba(193,76,26,0.12)'),
      cobaltSoft: g('--cobalt-soft', 'rgba(31,100,153,0.12)'),
      crimsonSoft: g('--crimson-soft', 'rgba(181,36,60,0.12)'),
    };
  }

  function prepCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return null;
    const dpr = window.devicePixelRatio || 1;
    const w = rect.width, h = rect.height;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { w, h };
  }

  /* ---------- Exact analytic damped oscillator x(t), v(t)/w0 for x(0)=1, v(0)=0 ---------- */
  function oscState(t, w0, sigma) {
    if (sigma < 1e-4) {
      return { x: Math.cos(w0 * t), vNorm: -Math.sin(w0 * t) };
    }
    if (sigma < 0.999) {
      const wd = w0 * Math.sqrt(1 - sigma * sigma);
      const env = Math.exp(-sigma * w0 * t);
      const c = Math.cos(wd * t), s = Math.sin(wd * t);
      const ratio = sigma / Math.sqrt(1 - sigma * sigma);
      const x = env * (c + ratio * s);
      const vNorm = -env * (s / Math.sqrt(1 - sigma * sigma));
      return { x, vNorm };
    }
    if (Math.abs(sigma - 1) <= 0.001) {
      const env = Math.exp(-w0 * t);
      return { x: env * (1 + w0 * t), vNorm: -env * (w0 * t) };
    }
    const g = Math.sqrt(sigma * sigma - 1);
    const r1 = (-sigma + g) * w0, r2 = (-sigma - g) * w0;
    const A = (sigma + g) / (2 * g), B = (-sigma + g) / (2 * g);
    const x = A * Math.exp(r1 * t) + B * Math.exp(r2 * t);
    const vNorm = (A * r1 * Math.exp(r1 * t) + B * r2 * Math.exp(r2 * t)) / w0;
    return { x, vNorm };
  }

  /* ========================================================================
     TAB 0 : Oscillateur Harmonique / Amorti + Portrait de Phase + Énergies
     ======================================================================== */
  function drawTab0(dim, T, dt) {
    const s = state.t0;
    if (s.running && dt > 0) {
      s.t += Math.min(dt, 0.05);
      if (s.t > 14 && s.sigma > 0.02) { s.t = 0; s.trail = []; }
      const st = oscState(s.t, s.w0, s.sigma);
      s.trail.push(st);
      if (s.trail.length > 420) s.trail.shift();
    }
    const cur = oscState(s.t, s.w0, s.sigma);
    const { w, h } = dim;
    const midX = w * 0.54;
    const midY = h * 0.44;

    // Panel dividers
    ctx.strokeStyle = T.border; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(midX, 8); ctx.lineTo(midX, h - 8);
    ctx.moveTo(8, midY); ctx.lineTo(midX - 8, midY);
    ctx.moveTo(midX + 8, h * 0.66); ctx.lineTo(w - 8, h * 0.66);
    ctx.stroke();

    // 1. Top-Left : Spring + Mass
    ctx.fillStyle = T.muted; ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Système masse–ressort', 14, 22);
    const wallX = 24, eqX = midX * 0.54, ampPx = midX * 0.30;
    const massX = eqX + cur.x * ampPx;
    const springY = midY * 0.58;

    // Wall
    ctx.strokeStyle = T.fg; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wallX, springY - 26); ctx.lineTo(wallX, springY + 26); ctx.stroke();
    // Equilibrium dashed line
    ctx.strokeStyle = T.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(eqX, springY - 34); ctx.lineTo(eqX, springY + 34); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = T.muted; ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('X = 0', eqX - 16, springY + 46);

    // Spring zig-zag
    const coils = 10, startX = wallX + 2, endX = massX - 18;
    ctx.strokeStyle = T.c5; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(startX, springY);
    for (let i = 1; i <= coils; i++) {
      const px = startX + ((endX - startX) * (i - 0.5)) / coils;
      const py = springY + (i % 2 === 0 ? -11 : 11);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(endX, springY); ctx.stroke();

    // Mass block
    ctx.fillStyle = T.c1;
    ctx.beginPath();
    ctx.roundRect(massX - 18, springY - 18, 36, 36, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('m', massX - 6, springY + 4);

    // 2. Bottom-Left : X(t) trace
    ctx.fillStyle = T.muted; ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Élongation X(t)', 14, midY + 22);
    const gx0 = 20, gx1 = midX - 16, gyC = midY + (h - midY) * 0.56, gyA = (h - midY) * 0.34;
    ctx.strokeStyle = T.border; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(gx0, gyC); ctx.lineTo(gx1, gyC); ctx.stroke();

    // Envelope if damped
    if (s.sigma > 0.01 && s.sigma < 1) {
      ctx.strokeStyle = T.c2; ctx.globalAlpha = 0.35; ctx.setLineDash([4, 4]);
      for (const sgn of [1, -1]) {
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const tt = (i / 140) * 10;
          const env = Math.exp(-s.sigma * s.w0 * tt);
          const px = gx0 + (i / 140) * (gx1 - gx0);
          const py = gyC - sgn * env * gyA;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }

    ctx.strokeStyle = T.c1; ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const tt = (i / 200) * 10;
      const val = oscState(tt, s.w0, s.sigma).x;
      const px = gx0 + (i / 200) * (gx1 - gx0);
      const py = gyC - val * gyA;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    // Moving dot on X(t)
    const tMod = s.t % 10;
    const dotX = gx0 + (tMod / 10) * (gx1 - gx0);
    const dotY = gyC - oscState(tMod, s.w0, s.sigma).x * gyA;
    ctx.fillStyle = T.c2; ctx.beginPath(); ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2); ctx.fill();

    // 3. Top-Right : Phase Portrait (X, Xdot/w0)
    ctx.fillStyle = T.muted; ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Portrait de phase (X, Ẋ/ω₀)', midX + 14, 22);
    const pcx = midX + (w - midX) / 2, pcy = h * 0.36;
    const pR = Math.min((w - midX) * 0.36, h * 0.25);

    ctx.strokeStyle = T.border; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pcx - pR * 1.2, pcy); ctx.lineTo(pcx + pR * 1.2, pcy);
    ctx.moveTo(pcx, pcy - pR * 1.2); ctx.lineTo(pcx, pcy + pR * 1.2);
    ctx.stroke();
    ctx.fillStyle = T.muted; ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('X', pcx + pR * 1.05, pcy - 5);
    ctx.fillText('Ẋ/ω₀', pcx + 6, pcy - pR * 1.05);

    // Full analytic phase curve
    ctx.strokeStyle = T.c3; ctx.lineWidth = 2;
    ctx.beginPath();
    const tSpan = s.sigma < 0.01 ? (2 * Math.PI) / s.w0 : 12;
    for (let i = 0; i <= 260; i++) {
      const st = oscState((i / 260) * tSpan, s.w0, s.sigma);
      const px = pcx + st.x * pR, py = pcy - st.vNorm * pR;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Current point + clockwise arrow cue
    const cpx = pcx + cur.x * pR, cpy = pcy - cur.vNorm * pR;
    ctx.fillStyle = T.c2; ctx.beginPath(); ctx.arc(cpx, cpy, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = T.muted; ctx.font = '11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Sens horaire ↻', pcx - pR, pcy + pR * 1.18);

    // 4. Bottom-Right : Live Energy Bars
    const eyTop = h * 0.69;
    ctx.fillStyle = T.muted; ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Énergies (normalisées)', midX + 14, eyTop + 14);
    const Ep = cur.x * cur.x;
    const Ec = cur.vNorm * cur.vNorm;
    const Em = Ep + Ec;
    const bars = [
      { lbl: 'Ec', val: Ec, col: T.c3 },
      { lbl: 'Ep', val: Ep, col: T.c2 },
      { lbl: 'Em', val: Em, col: T.c1 },
    ];
    const barW = w - midX - 66;
    bars.forEach((b, i) => {
      const y = eyTop + 32 + i * 26;
      ctx.fillStyle = T.fg; ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(b.lbl, midX + 14, y + 11);
      ctx.fillStyle = T.subtle;
      ctx.fillRect(midX + 42, y, barW, 14);
      ctx.fillStyle = b.col;
      ctx.fillRect(midX + 42, y, Math.max(0, Math.min(1, b.val)) * barW, 14);
    });

    // Readout
    let regime = 'Harmonique pur';
    let bBg = T.accentSoft, bCol = T.c1;
    if (s.sigma > 0.005 && s.sigma < 0.995) { regime = 'Pseudo-périodique'; bBg = T.cobaltSoft; bCol = T.c3; }
    else if (Math.abs(s.sigma - 1) <= 0.005) { regime = 'Régime critique'; bBg = T.copperSoft; bCol = T.c2; }
    else if (s.sigma > 1.005) { regime = 'Apériodique'; bBg = T.crimsonSoft; bCol = T.c4; }

    const Qstr = s.sigma < 1e-3 ? '+∞' : fmt(1 / (2 * s.sigma));
    titleEl.textContent = 'Oscillateur & Portrait de phase';
    badgeEl.textContent = regime;
    badgeEl.style.background = bBg; badgeEl.style.color = bCol;
    readoutEl.innerHTML = `
      <div>Amortissement σ = <strong>${fmt(s.sigma)}</strong> &nbsp;|&nbsp; Q = <strong>${Qstr}</strong></div>
      <div>Pulsation propre ω₀ = <strong>${fmt(s.w0, 1)}</strong> rad·s⁻¹</div>
      <div class="divider"></div>
      <div>X(t)/X₀ = ${fmt(cur.x)} &nbsp;|&nbsp; Ẋ/(ω₀X₀) = ${fmt(cur.vNorm)}</div>
      <div>Ec/E₀ = ${fmt(Ec)} &nbsp;|&nbsp; Ep/E₀ = ${fmt(Ep)} &nbsp;|&nbsp; Em/E₀ = <strong>${fmt(Em)}</strong></div>
    `;
    noteEl.innerHTML = '<strong>Observe le portrait de phase :</strong> Pour σ = 0, Em reste constante et la trajectoire est un <strong>cercle</strong> parcouru dans le sens horaire. Dès que σ > 0, l’énergie dissipée fait spiraler la trajectoire vers (0, 0) !';
    hintEl.textContent = 'Ajuste σ pour traverser les 4 régimes : harmonique, pseudo-périodique, critique (σ = 1) et apériodique.';
  }

  /* ========================================================================
     TAB 1 : Diagramme de Fresnel & Oscilloscope RLC Série
     ======================================================================== */
  function drawTab1(dim, T, dt) {
    const s = state.t1;
    s.phaseAnim += dt * 2.2;
    const { w, h } = dim;
    const x = s.x, Q = s.Q;
    const react = Q * (x - 1 / x);
    const phi = Math.atan(react); // advance of E over I!
    const Irel = 1 / Math.sqrt(1 + react * react); // I / (E/R)
    const UR = Irel;
    const UL = Irel * Q * x;
    const UC = Irel * Q / x;

    const splitX = w * 0.48;
    ctx.strokeStyle = T.border; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(splitX, 10); ctx.lineTo(splitX, h - 10); ctx.stroke();

    // Left : Fresnel diagram (I horizontal as reference)
    ctx.fillStyle = T.muted; ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Diagramme de Fresnel (origine : I)', 14, 22);

    const ox = 46, oy = h * 0.56;
    const maxV = Math.max(1.2, UL, UC, UR) * 1.15;
    const sc = Math.min(splitX - 74, h * 0.36) / maxV;

    // Reference axis I
    ctx.strokeStyle = T.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(ox - 16, oy); ctx.lineTo(splitX - 16, oy); ctx.stroke();
    ctx.setLineDash([]);

    function vec(x1, y1, x2, y2, col, lbl) {
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const ang = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
      if (len > 8) {
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 8 * Math.cos(ang - 0.35), y2 - 8 * Math.sin(ang - 0.35));
        ctx.lineTo(x2 - 8 * Math.cos(ang + 0.35), y2 - 8 * Math.sin(ang + 0.35));
        ctx.closePath(); ctx.fill();
      }
      if (lbl && len > 6) {
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText(lbl, (x1 + x2) / 2 + 6, (y1 + y2) / 2 - 4);
      }
    }

    const rX = ox + UR * sc;
    const lY = oy - UL * sc;
    const eY = oy - (UL - UC) * sc;
    vec(ox, oy, rX, oy, T.c1, 'UR');
    vec(rX, oy, rX, lY, T.c3, 'UL');
    vec(rX + 6, lY, rX + 6, eY, T.c2, 'UC');
    vec(ox, oy, rX, eY, T.c4, 'E');

    // Right : Oscilloscope e(t) and i(t)
    ctx.fillStyle = T.muted; ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Oscillogramme : e(t) et i(t)', splitX + 16, 22);
    const gx0 = splitX + 18, gx1 = w - 16, gyC = h * 0.54, gyA = h * 0.30;
    ctx.strokeStyle = T.border; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(gx0, gyC); ctx.lineTo(gx1, gyC); ctx.stroke();

    // e(t) = cos(wt)
    ctx.strokeStyle = T.c4; ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const th = (i / 180) * 4 * Math.PI;
      const py = gyC - Math.cos(th - s.phaseAnim) * gyA;
      const px = gx0 + (i / 180) * (gx1 - gx0);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // i(t) = Irel * cos(wt - phi)
    ctx.strokeStyle = T.c1; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const th = (i / 180) * 4 * Math.PI;
      const py = gyC - Irel * Math.cos(th - s.phaseAnim - phi) * gyA;
      const px = gx0 + (i / 180) * (gx1 - gx0);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Legend
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = T.c4; ctx.fillText('— e(t) source', gx0, h - 18);
    ctx.fillStyle = T.c1; ctx.fillText('— i(t) courant', gx0 + 115, h - 18);

    const nature = Math.abs(x - 1) < 0.03 ? 'Résonance (φ = 0)' : (x > 1 ? 'Inductif (u en avance)' : 'Capacitif (u en retard)');
    titleEl.textContent = 'Fresnel & RSF sur RLC série';
    badgeEl.textContent = nature;
    badgeEl.style.background = Math.abs(x - 1) < 0.03 ? T.accentSoft : (x > 1 ? T.cobaltSoft : T.copperSoft);
    badgeEl.style.color = Math.abs(x - 1) < 0.03 ? T.c1 : (x > 1 ? T.c3 : T.c2);

    readoutEl.innerHTML = `
      <div>x = ω/ω₀ = <strong>${fmt(x)}</strong> &nbsp;|&nbsp; Q = <strong>${fmt(Q, 1)}</strong></div>
      <div>Avance de E sur I : φ = <strong>${fmt(phi)} rad (${Math.round(phi * 180 / Math.PI)}°)</strong></div>
      <div class="divider"></div>
      <div>I / I_max = <strong>${fmt(Irel)}</strong> &nbsp;|&nbsp; cos(φ) = <strong>${fmt(Math.cos(phi))}</strong></div>
      <div><strong style="color:${T.c3}">U_L/E</strong> = ${fmt(UL)} &nbsp;|&nbsp; <strong style="color:${T.c2}">U_C/E</strong> = ${fmt(UC)}</div>
    `;
    noteEl.innerHTML = '<strong>Regarde la surtension à x = 1 :</strong> À la résonance, U_L et U_C valent tous deux <strong>Q·E</strong> mais pointent en sens opposé — ils s’annulent mutuellement et E = U_R !';
    hintEl.textContent = 'Fais glisser x = ω/ω₀ autour de 1 pour voir le circuit basculer de capacitif à inductif.';
  }

  /* ========================================================================
     TAB 2 : Courbes de Résonance (I, U_C, U_L)
     ======================================================================== */
  function drawTab2(dim, T) {
    const { Q, showI, showUc, showUl } = state.t2;
    const { w, h } = dim;
    const padL = 48, padR = 22, padT = 26, padB = 38;
    const pw = w - padL - padR, ph = h - padT - padB;
    const xMax = 2.6;
    const hasRes = Q > 1 / Math.SQRT2;
    const yPeak = hasRes ? Q / Math.sqrt(1 - 1 / (4 * Q * Q)) : 1;
    const yMax = Math.max(1.4, Math.ceil(yPeak * 1.15 * 2) / 2);

    const sx = (x) => padL + (x / xMax) * pw;
    const sy = (y) => padT + ph - (y / yMax) * ph;

    // Grid
    ctx.strokeStyle = T.border; ctx.lineWidth = 1;
    for (let y = 0; y <= yMax; y += (yMax > 3 ? 1 : 0.5)) {
      const py = sy(y);
      ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(w - padR, py); ctx.stroke();
      ctx.fillStyle = T.muted; ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(fmt(y, 1), 10, py + 4);
    }
    for (let x = 0; x <= xMax; x += 0.5) {
      const px = sx(x);
      ctx.beginPath(); ctx.moveTo(px, padT); ctx.lineTo(px, padT + ph); ctx.stroke();
      ctx.fillStyle = T.muted; ctx.fillText(fmt(x, 1), px - 10, h - 14);
    }
    ctx.fillStyle = T.fg; ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('x = ω / ω₀', w - 82, h - 12);

    // Bandwidth band for I (1/sqrt(2))
    if (showI) {
      const x1 = -1 / (2 * Q) + Math.sqrt(1 + 1 / (4 * Q * Q));
      const x2 = 1 / (2 * Q) + Math.sqrt(1 + 1 / (4 * Q * Q));
      ctx.fillStyle = T.c1; ctx.globalAlpha = 0.08;
      ctx.fillRect(sx(x1), padT, sx(Math.min(xMax, x2)) - sx(x1), ph);
      ctx.globalAlpha = 1;
      // 1/sqrt(2) line
      ctx.strokeStyle = T.c1; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, sy(Math.SQRT1_2)); ctx.lineTo(w - padR, sy(Math.SQRT1_2)); ctx.stroke();
      ctx.setLineDash([]);
    }

    // x = 1 vertical line
    ctx.strokeStyle = T.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(sx(1), padT); ctx.lineTo(sx(1), padT + ph); ctx.stroke();
    ctx.setLineDash([]);

    function plotCurve(fn, col, width) {
      ctx.strokeStyle = col; ctx.lineWidth = width;
      ctx.beginPath();
      for (let i = 1; i <= 260; i++) {
        const x = (i / 260) * xMax;
        const y = fn(x);
        const px = sx(x), py = Math.max(padT, sy(y));
        if (i === 1) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    if (showI) plotCurve((x) => 1 / Math.sqrt(1 + Q * Q * Math.pow(x - 1 / x, 2)), T.c1, 2.4);
    if (showUc) plotCurve((x) => 1 / Math.sqrt(Math.pow(1 - x * x, 2) + (x * x) / (Q * Q)), T.c2, 2.5);
    if (showUl) plotCurve((x) => (x * x) / Math.sqrt(Math.pow(1 - x * x, 2) + (x * x) / (Q * Q)), T.c3, 2.2);

    // Peak dots for Uc and Ul if Q > 1/sqrt(2)
    if (hasRes) {
      const xrC = Math.sqrt(1 - 1 / (2 * Q * Q));
      const xrL = 1 / xrC;
      if (showUc) { ctx.fillStyle = T.c2; ctx.beginPath(); ctx.arc(sx(xrC), sy(yPeak), 5, 0, Math.PI * 2); ctx.fill(); }
      if (showUl && xrL <= xMax) { ctx.fillStyle = T.c3; ctx.beginPath(); ctx.arc(sx(xrL), sy(yPeak), 5, 0, Math.PI * 2); ctx.fill(); }
    }

    // Legend
    ctx.font = '600 11px "JetBrains Mono", monospace';
    let lx = padL + 8;
    if (showI) { ctx.fillStyle = T.c1; ctx.fillText('— I / I_max', lx, padT + 14); lx += 92; }
    if (showUc) { ctx.fillStyle = T.c2; ctx.fillText('— U_C / E', lx, padT + 14); lx += 82; }
    if (showUl) { ctx.fillStyle = T.c3; ctx.fillText('— U_L / E', lx, padT + 14); }

    titleEl.textContent = 'Résonances d’intensité & tensions';
    badgeEl.textContent = hasRes ? 'Résonance U_C & U_L' : 'Pas de résonance U_C';
    badgeEl.style.background = hasRes ? T.copperSoft : T.cobaltSoft;
    badgeEl.style.color = hasRes ? T.c2 : T.c3;

    const xrCstr = hasRes ? fmt(Math.sqrt(1 - 1 / (2 * Q * Q)), 3) + '·ω₀' : 'aucune (Q ≤ 0,707)';
    const xrLstr = hasRes ? fmt(1 / Math.sqrt(1 - 1 / (2 * Q * Q)), 3) + '·ω₀' : 'aucune';
    readoutEl.innerHTML = `
      <div>Q = <strong>${fmt(Q)}</strong> &nbsp;|&nbsp; Seuil 1/√2 ≈ <strong>0,707</strong></div>
      <div>Bande passante I : Δω/ω₀ = 1/Q = <strong>${fmt(1 / Q, 3)}</strong></div>
      <div class="divider"></div>
      <div><strong style="color:${T.c2}">ω_r(U_C)</strong> = ${xrCstr}</div>
      <div><strong style="color:${T.c3}">ω_r(U_L)</strong> = ${xrLstr}</div>
      <div>Surtension max U_max/E = <strong>${fmt(yPeak)}</strong></div>
    `;
    noteEl.innerHTML = '<strong>Teste le seuil critique Q = 0,707 :</strong> En dessous, U_C décroît sans jamais dépasser E. Dès que Q dépasse 1/√2, deux pics symétriques surgissent en ω_r(U_C) < ω₀ < ω_r(U_L) !';
    hintEl.textContent = 'Déplace le curseur Q pour voir apparaître la résonance de charge et rétrécir la bande passante.';
  }

  /* ========================================================================
     TAB 3 : Traceur de Diagramme de Bode (6 Filtres Canoniques)
     ======================================================================== */
  function evalFilter(type, x, Q) {
    // returns { mag, phase (rad) }
    if (type === 'lp1') {
      return { mag: 1 / Math.sqrt(1 + x * x), phase: -Math.atan(x) };
    }
    if (type === 'hp1') {
      return { mag: x / Math.sqrt(1 + x * x), phase: Math.PI / 2 - Math.atan(x) };
    }
    const re = 1 - x * x, im = x / Q;
    const dMag = Math.hypot(re, im);
    const dPh = Math.atan2(im, re); // in [0, pi]
    if (type === 'lp2') return { mag: 1 / dMag, phase: -dPh };
    if (type === 'hp2') return { mag: (x * x) / dMag, phase: Math.PI - dPh };
    if (type === 'bp2') return { mag: (x / Q) / dMag, phase: Math.PI / 2 - dPh };
    // notch (réjecteur)
    const num = 1 - x * x;
    const mag = Math.abs(num) / dMag;
    const phase = num >= 0 ? -dPh : Math.PI - dPh; // jumps -pi/2 -> +pi/2 at x=1!
    return { mag: Math.max(mag, 1e-4), phase };
  }

  function drawTab3(dim, T) {
    const { type, Q } = state.t3;
    const { w, h } = dim;
    const padL = 50, padR = 18;
    const gTop = 22, gH = h * 0.44;
    const pTop = gTop + gH + 34, pH = h - pTop - 28;
    const pw = w - padL - padR;

    const minLog = -2, maxLog = 2; // 0.01 wc to 100 wc
    const sx = (lx) => padL + ((lx - minLog) / (maxLog - minLog)) * pw;
    const gMin = -45, gMax = 20;
    const syG = (db) => gTop + gH - ((Math.max(gMin, Math.min(gMax, db)) - gMin) / (gMax - gMin)) * gH;
    const syP = (ph) => pTop + pH - ((ph + Math.PI) / (2 * Math.PI)) * pH;

    // Decade grid
    ctx.strokeStyle = T.border; ctx.lineWidth = 1;
    for (let dec = minLog; dec <= maxLog; dec++) {
      const px = sx(dec);
      ctx.beginPath(); ctx.moveTo(px, gTop); ctx.lineTo(px, gTop + gH); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, pTop); ctx.lineTo(px, pTop + pH); ctx.stroke();
      ctx.fillStyle = T.muted; ctx.font = '11px "JetBrains Mono", monospace';
      const lbl = dec === 0 ? 'ωc' : (dec === 1 ? '10ωc' : (dec === -1 ? '0,1ωc' : `10^${dec}ωc`));
      ctx.fillText(lbl, px - 14, h - 8);
    }
    // Gain ticks
    [-40, -20, 0, 20].forEach(db => {
      const py = syG(db);
      ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(w - padR, py); ctx.stroke();
      ctx.fillStyle = T.muted; ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(`${db}dB`, 6, py + 4);
    });
    // Phase ticks
    [[-Math.PI, '-π'], [-Math.PI / 2, '-π/2'], [0, '0'], [Math.PI / 2, '+π/2'], [Math.PI, '+π']].forEach(([val, lbl]) => {
      const py = syP(val);
      ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(w - padR, py); ctx.stroke();
      ctx.fillStyle = T.muted; ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(lbl, 10, py + 4);
    });

    ctx.fillStyle = T.fg; ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Gain G_dB = 20 log₁₀ H(ω)', padL + 4, gTop - 6);
    ctx.fillText('Phase φ(ω) = arg H(jω)', padL + 4, pTop - 8);

    // Asymptotes (dashed)
    ctx.strokeStyle = T.c2; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (type === 'lp1') { ctx.moveTo(sx(-2), syG(0)); ctx.lineTo(sx(0), syG(0)); ctx.lineTo(sx(2), syG(-40)); }
    else if (type === 'hp1') { ctx.moveTo(sx(-2), syG(-40)); ctx.lineTo(sx(0), syG(0)); ctx.lineTo(sx(2), syG(0)); }
    else if (type === 'lp2') { ctx.moveTo(sx(-2), syG(0)); ctx.lineTo(sx(0), syG(0)); ctx.lineTo(sx(1.125), syG(-45)); }
    else if (type === 'hp2') { ctx.moveTo(sx(-1.125), syG(-45)); ctx.lineTo(sx(0), syG(0)); ctx.lineTo(sx(2), syG(0)); }
    else if (type === 'bp2') {
      const apex = -20 * Math.log10(Q);
      ctx.moveTo(sx(-2), syG(apex - 40)); ctx.lineTo(sx(0), syG(apex)); ctx.lineTo(sx(2), syG(apex - 40));
    } else {
      ctx.moveTo(sx(-2), syG(0)); ctx.lineTo(sx(2), syG(0));
    }
    ctx.stroke(); ctx.setLineDash([]);

    // Exact Gain curve
    ctx.strokeStyle = T.c1; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 300; i++) {
      const lx = minLog + (i / 300) * (maxLog - minLog);
      const x = Math.pow(10, lx);
      const db = 20 * Math.log10(evalFilter(type, x, Q).mag);
      const px = sx(lx), py = syG(db);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Exact Phase curve (split at x=1 for Notch discontinuity!)
    ctx.strokeStyle = T.c3; ctx.lineWidth = 2.3;
    ctx.beginPath();
    let prevPh = null;
    for (let i = 0; i <= 300; i++) {
      const lx = minLog + (i / 300) * (maxLog - minLog);
      const x = Math.pow(10, lx);
      const ph = evalFilter(type, x, Q).phase;
      const px = sx(lx), py = syP(ph);
      if (i === 0 || (prevPh !== null && Math.abs(ph - prevPh) > 1.5)) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
      prevPh = ph;
    }
    ctx.stroke();

    const names = {
      lp1: 'Passe-bas 1er ordre', hp1: 'Passe-haut 1er ordre',
      lp2: 'Passe-bas 2nd ordre', hp2: 'Passe-haut 2nd ordre',
      bp2: 'Passe-bande 2nd ordre', notch: 'Réjecteur de bande (Notch)',
    };
    const sigma = 1 / (2 * Q);
    titleEl.textContent = names[type];
    badgeEl.textContent = type.endsWith('1') ? 'Ordre 1 (±20 dB/déc)' : `Q = ${fmt(Q)} · σ = ${fmt(sigma)}`;
    badgeEl.style.background = T.accentSoft; badgeEl.style.color = T.c1;

    const atWc = evalFilter(type, 1, Q);
    const dbWc = type === 'notch' ? '−∞ dB' : `${fmt(20 * Math.log10(atWc.mag), 1)} dB`;
    let extra = '';
    if ((type === 'lp2' || type === 'hp2') && sigma > 1.001) {
      const w1 = sigma - Math.sqrt(sigma * sigma - 1), w2 = sigma + Math.sqrt(sigma * sigma - 1);
      extra = `<div class="divider"></div><div><strong>Factorisation (σ > 1) :</strong> ω₁ = ${fmt(w1)}·ωc, ω₂ = ${fmt(w2)}·ωc</div>`;
    } else if (type === 'bp2' || type === 'notch') {
      extra = `<div class="divider"></div><div>Largeur à −3 dB : Δω/ωc = 1/Q = <strong>${fmt(1 / Q, 3)}</strong></div>`;
    }

    readoutEl.innerHTML = `
      <div>À ω = ωc : G_dB = <strong>${dbWc}</strong></div>
      <div>Phase à ωc : <strong>${type === 'notch' ? 'Saut −π/2 → +π/2 (+π !)' : fmt(atWc.phase) + ' rad'}</strong></div>
      <div>Trait plein : courbe exacte · Tirets cuivre : asymptotes</div>
      ${extra}
    `;
    noteEl.innerHTML = '<strong>Astuce de colle :</strong> Compare la courbe du <em>Passe-haut 2nd</em> et du <em>Passe-bas 2nd</em> : la phase est exactement décalée de <strong>+π</strong>. Et sur le <em>Réjecteur</em>, observe le saut brutal de phase à ωc !';
    hintEl.textContent = 'Choisis l’un des 6 gabarits canoniques et varie Q pour observer résonance ou factorisation (σ > 1).';
  }

  /* ========================================================================
     TAB 4 : Synthèse de Fourier & Filtrage Spectral
     ======================================================================== */
  function fourierCoeffs(sig) {
    // Returns array of { n, a, b } for n = 0..25 (fundamental w1 = 1)
    const arr = [];
    if (sig === 'square') {
      arr.push({ n: 0, a: 0, b: 0 });
      for (let n = 1; n <= 25; n++) arr.push({ n, a: 0, b: n % 2 === 1 ? 4 / (Math.PI * n) : 0 });
    } else if (sig === 'triangle') {
      arr.push({ n: 0, a: 0, b: 0 });
      for (let n = 1; n <= 25; n++) arr.push({ n, a: n % 2 === 1 ? 8 / (Math.PI * Math.PI * n * n) : 0, b: 0 });
    } else if (sig === 'saw') {
      arr.push({ n: 0, a: 0, b: 0 });
      for (let n = 1; n <= 25; n++) arr.push({ n, a: 0, b: (2 * (n % 2 === 1 ? 1 : -1)) / (Math.PI * n) });
    } else {
      // rectified |sin(t/2)| -> period pi (fundamental w'=1 => harmonics n=1,2,3...)
      arr.push({ n: 0, a: 2 / Math.PI, b: 0 });
      for (let n = 1; n <= 25; n++) arr.push({ n, a: -4 / (Math.PI * (4 * n * n - 1)), b: 0 });
    }
    return arr;
  }

  function drawTab4(dim, T) {
    const { sig, flt, fcRatio, Q } = state.t4;
    const { w, h } = dim;
    const coeffs = fourierCoeffs(sig);

    const outCoeffs = coeffs.map(c => {
      if (c.n === 0) {
        const H0 = (flt === 'hp1' || flt === 'bp2') ? 0 : 1;
        return { n: 0, a: c.a * H0, b: 0, mag: Math.abs(c.a * H0), ph: 0 };
      }
      const x = c.n / fcRatio;
      const f = evalFilter(flt, x, Q);
      return { n: c.n, a: c.a * f.mag, b: c.b * f.mag, mag: Math.hypot(c.a, c.b) * f.mag, ph: f.phase };
    });

    // Top half : e(t) vs s(t) over 2 periods
    const wTop = 24, wH = h * 0.44, padL = 36, padR = 16, pw = w - padL - padR;
    const wyC = wTop + wH * 0.52, wyA = wH * 0.38;

    ctx.strokeStyle = T.border; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, wyC); ctx.lineTo(w - padR, wyC); ctx.stroke();
    ctx.fillStyle = T.fg; ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Signal d’entrée e(t) [tirets] vs Sortie filtrée s(t) [plein]', padL, wTop - 6);

    function evalWave(list, t, withPhase) {
      let v = list[0].a;
      for (let i = 1; i < list.length; i++) {
        const c = list[i], ph = withPhase ? c.ph : 0;
        v += c.a * Math.cos(c.n * t + ph) + c.b * Math.sin(c.n * t + ph);
      }
      return v;
    }

    // Input wave (dashed muted)
    ctx.strokeStyle = T.c5; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 260; i++) {
      const t = (i / 260) * 4 * Math.PI;
      const px = padL + (i / 260) * pw, py = wyC - evalWave(coeffs, t, false) * wyA;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke(); ctx.setLineDash([]);

    // Output wave (bold emerald)
    ctx.strokeStyle = T.c1; ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= 260; i++) {
      const t = (i / 260) * 4 * Math.PI;
      const px = padL + (i / 260) * pw, py = wyC - evalWave(outCoeffs, t, true) * wyA;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Bottom half : Harmonic spectrum bars (n = 0..11)
    const sTop = wTop + wH + 34, sH = h - sTop - 26;
    ctx.strokeStyle = T.border; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, sTop + sH); ctx.lineTo(w - padR, sTop + sH); ctx.stroke();
    ctx.fillStyle = T.fg; ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Spectre d’amplitude des harmoniques (entrée clair vs sortie cuivre)', padL, sTop - 8);

    const nBars = 12;
    const slotW = pw / nBars;
    const maxMag = Math.max(1.3, ...coeffs.slice(0, nBars).map(c => Math.hypot(c.a, c.b)));

    for (let n = 0; n < nBars; n++) {
      const inM = Math.hypot(coeffs[n].a, coeffs[n].b);
      const outM = outCoeffs[n].mag;
      const bx = padL + n * slotW + slotW * 0.2;
      const bw = slotW * 0.28;
      const hIn = (inM / maxMag) * (sH - 10);
      const hOut = (outM / maxMag) * (sH - 10);

      ctx.fillStyle = T.border;
      ctx.fillRect(bx, sTop + sH - hIn, bw, hIn);
      ctx.fillStyle = T.c2;
      ctx.fillRect(bx + bw + 2, sTop + sH - hOut, bw, hOut);

      ctx.fillStyle = T.muted; ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(n === 0 ? 'DC' : `${n}f₁`, bx - 2, sTop + sH + 15);
    }

    // Cutoff vertical marker on spectrum
    if (fcRatio < nBars) {
      const cx = padL + fcRatio * slotW + slotW * 0.45;
      ctx.strokeStyle = T.c3; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx, sTop); ctx.lineTo(cx, sTop + sH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = T.c3; ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText('fc', cx + 4, sTop + 12);
    }

    // Parseval RMS ratio
    let pIn = coeffs[0].a * coeffs[0].a, pOut = outCoeffs[0].a * outCoeffs[0].a;
    for (let i = 1; i < coeffs.length; i++) {
      pIn += 0.5 * (coeffs[i].a ** 2 + coeffs[i].b ** 2);
      pOut += 0.5 * (outCoeffs[i].mag ** 2);
    }
    const ratioPct = pIn > 0 ? Math.round((pOut / pIn) * 100) : 0;

    titleEl.textContent = 'Fourier & Filtrage spectral';
    badgeEl.textContent = `${ratioPct}% puissance transmise`;
    badgeEl.style.background = T.copperSoft; badgeEl.style.color = T.c2;

    readoutEl.innerHTML = `
      <div>Rapport coupure fc / f₁ = <strong>${fmt(fcRatio, 1)}</strong> &nbsp;|&nbsp; Q = <strong>${fmt(Q, 1)}</strong></div>
      <div class="divider"></div>
      <div>Fondamental : entrée = ${fmt(Math.hypot(coeffs[1].a, coeffs[1].b))} → sortie = <strong>${fmt(outCoeffs[1].mag)}</strong></div>
      <div>Harmonique 3 : entrée = ${fmt(Math.hypot(coeffs[3].a, coeffs[3].b))} → sortie = <strong>${fmt(outCoeffs[3].mag)}</strong></div>
      <div>Efficace (Parseval) : e_eff = ${fmt(Math.sqrt(pIn))} → s_eff = <strong>${fmt(Math.sqrt(pOut))}</strong></div>
    `;
    noteEl.innerHTML = '<strong>Expérience magique à tester :</strong> Choisis <em>Créneau</em> + <em>Passe-bas 1er</em> et descends fc/f₁ à <strong>0,3</strong> : le créneau devient un <strong>triangle</strong> (intégrateur) ! Choisis <em>Passe-bande</em> à fc/f₁ = <strong>1,0</strong> et Q = <strong>6</strong> : tu extrais une <strong>sinusoïde pure</strong> !';
    hintEl.textContent = 'Combine un signal périodique et un filtre puis déplace fc/f₁ pour sculpter le spectre en direct.';
  }

  /* ========================================================================
     Controls per Tab
     ======================================================================== */
  function renderControls() {
    if (activeTab === 0) {
      const s = state.t0;
      controlsEl.innerHTML = `
        <label class="lab-slider-label">
          <div class="lab-slider-top"><span>Amortissement σ = 1/(2Q)</span><strong id="p0-s-lbl">${fmt(s.sigma)}</strong></div>
          <input id="p0-s" type="range" min="0" max="1.8" step="0.02" value="${s.sigma}" />
        </label>
        <label class="lab-slider-label">
          <div class="lab-slider-top"><span>Pulsation propre ω₀</span><strong id="p0-w-lbl">${fmt(s.w0, 1)} rad/s</strong></div>
          <input id="p0-w" type="range" min="1.2" max="6.0" step="0.2" value="${s.w0}" />
        </label>
        <div class="lab-btn-row">
          <button class="lab-mini-btn" id="p0-play">${s.running ? 'Pause ⏸' : 'Lecture ▶'}</button>
          <button class="lab-mini-btn" id="p0-harm">Harmonique (σ=0)</button>
          <button class="lab-mini-btn" id="p0-ps">Pseudo (σ=0,12)</button>
          <button class="lab-mini-btn" id="p0-crit">Critique (σ=1)</button>
        </div>`;
      document.getElementById('p0-s').oninput = (e) => { s.sigma = parseFloat(e.target.value); s.t = 0; document.getElementById('p0-s-lbl').textContent = fmt(s.sigma); };
      document.getElementById('p0-w').oninput = (e) => { s.w0 = parseFloat(e.target.value); document.getElementById('p0-w-lbl').textContent = `${fmt(s.w0, 1)} rad/s`; };
      document.getElementById('p0-play').onclick = (e) => { s.running = !s.running; e.target.textContent = s.running ? 'Pause ⏸' : 'Lecture ▶'; };
      document.getElementById('p0-harm').onclick = () => { s.sigma = 0; s.t = 0; renderControls(); };
      document.getElementById('p0-ps').onclick = () => { s.sigma = 0.12; s.t = 0; renderControls(); };
      document.getElementById('p0-crit').onclick = () => { s.sigma = 1.0; s.t = 0; renderControls(); };
    } else if (activeTab === 1) {
      const s = state.t1;
      controlsEl.innerHTML = `
        <label class="lab-slider-label">
          <div class="lab-slider-top"><span>Pulsation réduite x = ω/ω₀</span><strong id="p1-x-lbl">${fmt(s.x)}</strong></div>
          <input id="p1-x" type="range" min="0.25" max="2.5" step="0.02" value="${s.x}" />
        </label>
        <label class="lab-slider-label">
          <div class="lab-slider-top"><span>Facteur de qualité Q</span><strong id="p1-q-lbl">${fmt(s.Q, 1)}</strong></div>
          <input id="p1-q" type="range" min="0.4" max="5.0" step="0.1" value="${s.Q}" />
        </label>
        <div class="lab-btn-row">
          <button class="lab-mini-btn" id="p1-bf">Capacitif (x = 0,5)</button>
          <button class="lab-mini-btn" id="p1-res">Résonance (x = 1)</button>
          <button class="lab-mini-btn" id="p1-hf">Inductif (x = 1,8)</button>
        </div>`;
      document.getElementById('p1-x').oninput = (e) => { s.x = parseFloat(e.target.value); document.getElementById('p1-x-lbl').textContent = fmt(s.x); };
      document.getElementById('p1-q').oninput = (e) => { s.Q = parseFloat(e.target.value); document.getElementById('p1-q-lbl').textContent = fmt(s.Q, 1); };
      document.getElementById('p1-bf').onclick = () => { s.x = 0.5; renderControls(); };
      document.getElementById('p1-res').onclick = () => { s.x = 1.0; renderControls(); };
      document.getElementById('p1-hf').onclick = () => { s.x = 1.8; renderControls(); };
    } else if (activeTab === 2) {
      const s = state.t2;
      controlsEl.innerHTML = `
        <label class="lab-slider-label">
          <div class="lab-slider-top"><span>Facteur de qualité Q</span><strong id="p2-q-lbl">${fmt(s.Q)}</strong></div>
          <input id="p2-q" type="range" min="0.3" max="5.5" step="0.05" value="${s.Q}" />
        </label>
        <div class="lab-btn-row" style="margin-bottom:0.65rem">
          <button class="lab-mini-btn" id="p2-low">Q = 0,5 (amorti)</button>
          <button class="lab-mini-btn" id="p2-thr">Q = 1/√2 (seuil !)</button>
          <button class="lab-mini-btn" id="p2-hi">Q = 4,0 (aigu)</button>
        </div>
        <div class="lab-btn-row" style="font-size:0.8rem">
          <label style="display:inline-flex;align-items:center;gap:0.35rem;cursor:pointer"><input id="p2-i" type="checkbox" ${s.showI ? 'checked' : ''} style="accent-color:var(--accent)" /> I</label>
          <label style="display:inline-flex;align-items:center;gap:0.35rem;cursor:pointer"><input id="p2-c" type="checkbox" ${s.showUc ? 'checked' : ''} style="accent-color:var(--copper)" /> U_C</label>
          <label style="display:inline-flex;align-items:center;gap:0.35rem;cursor:pointer"><input id="p2-l" type="checkbox" ${s.showUl ? 'checked' : ''} style="accent-color:var(--cobalt)" /> U_L</label>
        </div>`;
      document.getElementById('p2-q').oninput = (e) => { s.Q = parseFloat(e.target.value); document.getElementById('p2-q-lbl').textContent = fmt(s.Q); draw(0); };
      document.getElementById('p2-low').onclick = () => { s.Q = 0.5; renderControls(); draw(0); };
      document.getElementById('p2-thr').onclick = () => { s.Q = 0.707; renderControls(); draw(0); };
      document.getElementById('p2-hi').onclick = () => { s.Q = 4.0; renderControls(); draw(0); };
      document.getElementById('p2-i').onchange = (e) => { s.showI = e.target.checked; draw(0); };
      document.getElementById('p2-c').onchange = (e) => { s.showUc = e.target.checked; draw(0); };
      document.getElementById('p2-l').onchange = (e) => { s.showUl = e.target.checked; draw(0); };
    } else if (activeTab === 3) {
      const s = state.t3;
      const types = [
        ['lp1', 'Passe-bas 1er'], ['hp1', 'Passe-haut 1er'],
        ['lp2', 'Passe-bas 2nd'], ['hp2', 'Passe-haut 2nd'],
        ['bp2', 'Passe-bande 2nd'], ['notch', 'Réjecteur (Notch)'],
      ];
      controlsEl.innerHTML = `
        <div class="lab-btn-row" style="margin-bottom:0.85rem">
          ${types.map(([k, l]) => `<button class="lab-mini-btn ${s.type === k ? 'active' : ''}" data-ftype="${k}">${l}</button>`).join('')}
        </div>
        <label class="lab-slider-label ${s.type.endsWith('1') ? 'hidden' : ''}">
          <div class="lab-slider-top"><span>Facteur de qualité Q (σ = ${fmt(1 / (2 * s.Q))})</span><strong id="p3-q-lbl">${fmt(s.Q)}</strong></div>
          <input id="p3-q" type="range" min="0.2" max="6.0" step="0.05" value="${s.Q}" />
        </label>`;
      controlsEl.querySelectorAll('[data-ftype]').forEach(btn => {
        btn.onclick = () => { s.type = btn.dataset.ftype; renderControls(); draw(0); };
      });
      const sq = document.getElementById('p3-q');
      if (sq) sq.oninput = (e) => { s.Q = parseFloat(e.target.value); renderControls(); draw(0); };
    } else if (activeTab === 4) {
      const s = state.t4;
      const sigs = [['square', 'Créneau'], ['triangle', 'Triangle'], ['saw', 'Dents de scie'], ['rect', 'Redressé |sin|']];
      const flts = [['lp1', 'Passe-bas 1er'], ['lp2', 'Passe-bas 2nd'], ['hp1', 'Passe-haut 1er'], ['bp2', 'Passe-bande'], ['notch', 'Réjecteur']];
      controlsEl.innerHTML = `
        <div style="font-size:0.74rem;color:var(--ink-muted);margin-bottom:0.35rem;font-weight:600">Signal d’entrée e(t)</div>
        <div class="lab-btn-row" style="margin-bottom:0.75rem">
          ${sigs.map(([k, l]) => `<button class="lab-mini-btn ${s.sig === k ? 'active' : ''}" data-sig="${k}">${l}</button>`).join('')}
        </div>
        <div style="font-size:0.74rem;color:var(--ink-muted);margin-bottom:0.35rem;font-weight:600">Filtre linéaire</div>
        <div class="lab-btn-row" style="margin-bottom:0.75rem">
          ${flts.map(([k, l]) => `<button class="lab-mini-btn ${s.flt === k ? 'active' : ''}" data-flt="${k}">${l}</button>`).join('')}
        </div>
        <label class="lab-slider-label">
          <div class="lab-slider-top"><span>Fréquence de coupure fc / f₁</span><strong id="p4-fc-lbl">${fmt(s.fcRatio, 1)}</strong></div>
          <input id="p4-fc" type="range" min="0.25" max="10.0" step="0.1" value="${s.fcRatio}" />
        </label>
        <label class="lab-slider-label ${s.flt.endsWith('1') ? 'hidden' : ''}">
          <div class="lab-slider-top"><span>Facteur de qualité Q</span><strong id="p4-q-lbl">${fmt(s.Q, 1)}</strong></div>
          <input id="p4-q" type="range" min="0.5" max="10.0" step="0.2" value="${s.Q}" />
        </label>`;
      controlsEl.querySelectorAll('[data-sig]').forEach(b => { b.onclick = () => { s.sig = b.dataset.sig; renderControls(); draw(0); }; });
      controlsEl.querySelectorAll('[data-flt]').forEach(b => { b.onclick = () => { s.flt = b.dataset.flt; renderControls(); draw(0); }; });
      document.getElementById('p4-fc').oninput = (e) => { s.fcRatio = parseFloat(e.target.value); document.getElementById('p4-fc-lbl').textContent = fmt(s.fcRatio, 1); draw(0); };
      const pq = document.getElementById('p4-q');
      if (pq) pq.oninput = (e) => { s.Q = parseFloat(e.target.value); document.getElementById('p4-q-lbl').textContent = fmt(s.Q, 1); draw(0); };
    }
  }

  function draw(dt) {
    if (!canvas) return;
    const dim = prepCanvas();
    if (!dim) return;
    const T = getTheme();
    if (activeTab === 0) drawTab0(dim, T, dt);
    else if (activeTab === 1) drawTab1(dim, T, dt);
    else if (activeTab === 2) drawTab2(dim, T);
    else if (activeTab === 3) drawTab3(dim, T);
    else if (activeTab === 4) drawTab4(dim, T);
  }

  function loop(ts) {
    const dt = lastTs ? (ts - lastTs) / 1000 : 0;
    lastTs = ts;
    const labView = document.getElementById('view-lab');
    if (labView && !labView.classList.contains('hidden')) {
      if (activeTab === 0 || activeTab === 1) draw(dt);
    }
    animId = requestAnimationFrame(loop);
  }

  function setTab(idx) {
    activeTab = idx;
    document.querySelectorAll('.lab-tab').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.tab, 10) === idx);
    });
    renderControls();
    draw(0);
  }

  window.PhysicsLab = {
    init() {
      canvas = document.getElementById('phys-canvas');
      if (!canvas) return;
      ctx = canvas.getContext('2d');
      controlsEl = document.getElementById('lab-controls');
      readoutEl = document.getElementById('lab-readout');
      titleEl = document.getElementById('lab-title');
      badgeEl = document.getElementById('lab-badge');
      noteEl = document.getElementById('lab-note');
      hintEl = document.getElementById('lab-hint');

      document.querySelectorAll('.lab-tab').forEach(btn => {
        btn.addEventListener('click', () => setTab(parseInt(btn.dataset.tab, 10)));
      });
      document.getElementById('lab-reset').addEventListener('click', () => {
        state.t0 = { sigma: 0.0, w0: 3.0, t: 0, running: true, trail: [] };
        state.t1 = { x: 1.0, Q: 2.0, phaseAnim: 0 };
        state.t2 = { Q: 2.0, showI: true, showUc: true, showUl: true };
        state.t3 = { type: 'lp2', Q: 2.0 };
        state.t4 = { sig: 'square', flt: 'lp1', fcRatio: 2.5, Q: 3.0 };
        renderControls();
        draw(0);
      });
      window.addEventListener('resize', () => draw(0));
      setTab(0);
      if (!animId) animId = requestAnimationFrame(loop);
    },
    redraw() { draw(0); },
  };
})();
