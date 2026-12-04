/* ==========================================================================
   diagrams.js — Bibliothèque de 38 schémas SVG techniques (norme IEC / CPGE)
   Thème-adaptatif (clair & sombre), netteté vectorielle infinie.
   ========================================================================== */

(function () {
  const INK = 'var(--ink)';
  const MUTED = 'var(--ink-muted)';
  const BG = 'var(--paper-elevated)';
  const SUB = 'var(--paper-subtle)';
  const C1 = 'var(--chart-1)'; // Émeraude (courants, courbes principales)
  const C2 = 'var(--chart-2)'; // Cuivre (tensions, forces, flèches)
  const C3 = 'var(--chart-3)'; // Cobalt (bobines / vecteurs secondaires)
  const C4 = 'var(--chart-4)'; // Carmin (résultantes / alertes)

  const FONT_SANS = '"Plus Jakarta Sans", system-ui, sans-serif';
  const FONT_MONO = '"JetBrains Mono", ui-monospace, monospace';

  let svgCounter = 0;

  /* ---------- Primitives SVG réutilisables (norme européenne IEC) ---------- */
  function svgWrap(w, h, inner) {
    const p = `m${++svgCounter}`;
    const scoped = inner.replace(/url\(#arr-(ink|c1|c2|c3|c4)\)/g, `url(#${p}-arr-$1)`);
    return `<svg class="phys-svg" viewBox="0 0 ${w} ${h}" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="${p}-arr-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${INK}" />
        </marker>
        <marker id="${p}-arr-c1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${C1}" />
        </marker>
        <marker id="${p}-arr-c2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${C2}" />
        </marker>
        <marker id="${p}-arr-c3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${C3}" />
        </marker>
        <marker id="${p}-arr-c4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${C4}" />
        </marker>
      </defs>
      ${scoped}
    </svg>`;
  }

  const line = (x1, y1, x2, y2, col = INK, sw = 1.8, dash = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''} />`;

  const dot = (x, y, r = 3.2, col = INK) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" />`;

  const openDot = (x, y, r = 3.5) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${BG}" stroke="${INK}" stroke-width="1.8" />`;

  const txt = (x, y, str, { col = INK, size = 12, weight = 600, anchor = 'middle', italic = false, mono = false } = {}) =>
    `<text x="${x}" y="${y}" fill="${col}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" font-family='${mono ? FONT_MONO : FONT_SANS}'${italic ? ' font-style="italic"' : ''}>${str}</text>`;

  function resH(x1, x2, y, label = 'R', pos = 'top') {
    const mx = (x1 + x2) / 2, rw = 20, rh = 7;
    const ly = pos === 'top' ? y - 13 : y + 20;
    return [
      line(x1, y, mx - rw, y),
      `<rect x="${mx - rw}" y="${y - rh}" width="${2 * rw}" height="${2 * rh}" fill="${BG}" stroke="${INK}" stroke-width="1.8" rx="1.5" />`,
      line(mx + rw, y, x2, y),
      label ? txt(mx, ly, label, { size: 12 }) : '',
    ].join('');
  }

  function resV(x, y1, y2, label = 'R', side = 'right') {
    const my = (y1 + y2) / 2, rh = 19, rw = 7;
    const lx = side === 'right' ? x + 14 : x - 14;
    const anchor = side === 'right' ? 'start' : 'end';
    return [
      line(x, y1, x, my - rh),
      `<rect x="${x - rw}" y="${my - rh}" width="${2 * rw}" height="${2 * rh}" fill="${BG}" stroke="${INK}" stroke-width="1.8" rx="1.5" />`,
      line(x, my + rh, x, y2),
      label ? txt(lx, my + 4, label, { size: 12, anchor }) : '',
    ].join('');
  }

  function indH(x1, x2, y, label = 'L', pos = 'top') {
    const mx = (x1 + x2) / 2, sx = mx - 24;
    const ly = pos === 'top' ? y - 15 : y + 18;
    const d = `M ${sx} ${y} a 6 8 0 0 1 12 0 a 6 8 0 0 1 12 0 a 6 8 0 0 1 12 0 a 6 8 0 0 1 12 0`;
    return [
      line(x1, y, sx, y),
      `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />`,
      line(sx + 48, y, x2, y),
      label ? txt(mx, ly, label, { size: 12 }) : '',
    ].join('');
  }

  function indV(x, y1, y2, label = 'L', side = 'right') {
    const my = (y1 + y2) / 2, sy = my - 22;
    const lx = side === 'right' ? x + 15 : x - 15;
    const anchor = side === 'right' ? 'start' : 'end';
    const d = `M ${x} ${sy} a 8 5.5 0 0 1 0 11 a 8 5.5 0 0 1 0 11 a 8 5.5 0 0 1 0 11 a 8 5.5 0 0 1 0 11`;
    return [
      line(x, y1, x, sy),
      `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />`,
      line(x, sy + 44, x, y2),
      label ? txt(lx, my + 4, label, { size: 12, anchor }) : '',
    ].join('');
  }

  function capH(x1, x2, y, label = 'C', pos = 'top') {
    const mx = (x1 + x2) / 2;
    const ly = pos === 'top' ? y - 17 : y + 25;
    return [
      line(x1, y, mx - 4, y),
      line(mx - 4, y - 12, mx - 4, y + 12, INK, 2.2),
      line(mx + 4, y - 12, mx + 4, y + 12, INK, 2.2),
      line(mx + 4, y, x2, y),
      label ? txt(mx, ly, label, { size: 12 }) : '',
    ].join('');
  }

  function capV(x, y1, y2, label = 'C', side = 'right') {
    const my = (y1 + y2) / 2;
    const lx = side === 'right' ? x + 18 : x - 18;
    const anchor = side === 'right' ? 'start' : 'end';
    return [
      line(x, y1, x, my - 4),
      line(x - 12, my - 4, x + 12, my - 4, INK, 2.2),
      line(x - 12, my + 4, x + 12, my + 4, INK, 2.2),
      line(x, my + 4, x, y2),
      label ? txt(lx, my + 4, label, { size: 12, anchor }) : '',
    ].join('');
  }

  function vSourceV(x, yTop, yBot, label = 'e(t)', side = 'left') {
    const my = (yTop + yBot) / 2, r = 15;
    const lx = side === 'left' ? x - 24 : x + 24;
    const anchor = side === 'left' ? 'end' : 'start';
    return [
      line(x, yTop, x, my - r),
      `<circle cx="${x}" cy="${my}" r="${r}" fill="${BG}" stroke="${INK}" stroke-width="1.8" />`,
      `<path d="M ${x - 8} ${my} q 4 -7 8 0 t 8 0" fill="none" stroke="${C2}" stroke-width="1.7" />`,
      line(x, my + r, x, yBot),
      `<line x1="${x + (side === 'left' ? -22 : 22)}" y1="${my + 18}" x2="${x + (side === 'left' ? -22 : 22)}" y2="${my - 18}" stroke="${C2}" stroke-width="1.7" marker-end="url(#arr-c2)" />`,
      txt(lx + (side === 'left' ? -6 : 6), my + 4, label, { col: C2, size: 12, anchor }),
    ].join('');
  }

  function iSourceV(x, yTop, yBot, label = 'i(t)') {
    const my = (yTop + yBot) / 2, r = 15;
    return [
      line(x, yTop, x, my - r),
      `<circle cx="${x}" cy="${my}" r="${r}" fill="${BG}" stroke="${INK}" stroke-width="1.8" />`,
      `<line x1="${x}" y1="${my + 9}" x2="${x}" y2="${my - 9}" stroke="${C1}" stroke-width="1.8" marker-end="url(#arr-c1)" />`,
      line(x, my + r, x, yBot),
      txt(x - 22, my + 4, label, { col: C1, size: 12, anchor: 'end' }),
    ].join('');
  }

  function gnd(x, y) {
    return [
      line(x, y, x, y + 9),
      line(x - 10, y + 9, x + 10, y + 9, INK, 1.8),
      line(x - 6, y + 13, x + 6, y + 13, INK, 1.5),
      line(x - 2.5, y + 17, x + 2.5, y + 17, INK, 1.3),
    ].join('');
  }

  function vArrowV(x, yBot, yTop, label, side = 'right', col = C2) {
    const mk = col === C1 ? 'arr-c1' : col === C3 ? 'arr-c3' : col === C4 ? 'arr-c4' : 'arr-c2';
    const lx = side === 'right' ? x + 8 : x - 8;
    const anchor = side === 'right' ? 'start' : 'end';
    return `<line x1="${x}" y1="${yBot}" x2="${x}" y2="${yTop}" stroke="${col}" stroke-width="1.7" marker-end="url(#${mk})" />` +
      txt(lx, (yBot + yTop) / 2 + 4, label, { col, size: 12, anchor });
  }

  function vArrowH(x1, x2, y, label, pos = 'bottom', col = C2) {
    const mk = col === C1 ? 'arr-c1' : col === C3 ? 'arr-c3' : col === C4 ? 'arr-c4' : 'arr-c2';
    const ly = pos === 'bottom' ? y + 15 : y - 8;
    return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${col}" stroke-width="1.7" marker-end="url(#${mk})" />` +
      txt((x1 + x2) / 2, ly, label, { col, size: 11.5 });
  }

  function iArrowH(x, y, dir = 1, label = 'i(t)', pos = 'top') {
    const dx = 12 * dir;
    const ly = pos === 'top' ? y - 9 : y + 16;
    return `<line x1="${x - dx}" y1="${y}" x2="${x + dx}" y2="${y}" stroke="${C1}" stroke-width="2" marker-end="url(#arr-c1)" />` +
      (label ? txt(x, ly, label, { col: C1, size: 11.5 }) : '');
  }

  function iArrowV(x, y, dir = 1, label = 'i', side = 'right') {
    const dy = 11 * dir;
    const lx = side === 'right' ? x + 10 : x - 10;
    const anchor = side === 'right' ? 'start' : 'end';
    return `<line x1="${x}" y1="${y - dy}" x2="${x}" y2="${y + dy}" stroke="${C1}" stroke-width="2" marker-end="url(#arr-c1)" />` +
      (label ? txt(lx, y + 4, label, { col: C1, size: 11.5, anchor }) : '');
  }

  function springH(x1, x2, y, coils = 8, amp = 9, label = 'k', pos = 'top') {
    const pad = 12, sx = x1 + pad, ex = x2 - pad, span = ex - sx;
    let d = `M ${x1} ${y} L ${sx} ${y}`;
    for (let i = 0; i < coils; i++) {
      const px = sx + ((i + 0.5) / coils) * span;
      const py = y + (i % 2 === 0 ? -amp : amp);
      d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
    }
    d += ` L ${ex} ${y} L ${x2} ${y}`;
    const ly = pos === 'top' ? y - amp - 6 : y + amp + 14;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />` +
      (label ? txt((x1 + x2) / 2, ly, label, { size: 12, italic: true }) : '');
  }

  function springV(x, y1, y2, coils = 8, amp = 9, label = 'k', side = 'left') {
    const pad = 10, sy = y1 + pad, ey = y2 - pad, span = ey - sy;
    let d = `M ${x} ${y1} L ${x} ${sy}`;
    for (let i = 0; i < coils; i++) {
      const py = sy + ((i + 0.5) / coils) * span;
      const px = x + (i % 2 === 0 ? -amp : amp);
      d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
    }
    d += ` L ${x} ${ey} L ${x} ${y2}`;
    const lx = side === 'left' ? x - amp - 8 : x + amp + 8;
    const anchor = side === 'left' ? 'end' : 'start';
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" />` +
      (label ? txt(lx, (y1 + y2) / 2 + 4, label, { size: 12, anchor, italic: true }) : '');
  }

  function damperV(x, y1, y2, label = 'α') {
    const my = (y1 + y2) / 2;
    return [
      line(x, y1, x, my - 2),
      line(x - 7, my - 2, x + 7, my - 2, INK, 2),
      `<path d="M ${x - 10} ${my - 10} L ${x - 10} ${my + 10} L ${x + 10} ${my + 10} L ${x + 10} ${my - 10}" fill="none" stroke="${INK}" stroke-width="1.8" />`,
      line(x, my + 10, x, y2),
      txt(x + 16, my + 4, label, { size: 12, anchor: 'start', italic: true }),
    ].join('');
  }

  function wallV(x, y1, y2, left = true) {
    let h = line(x, y1, x, y2, INK, 2.2);
    const dx = left ? -8 : 8;
    for (let y = y1 + 4; y < y2; y += 8) {
      h += line(x, y, x + dx, y + 6, MUTED, 1.1);
    }
    return h;
  }

  function wallH(x1, x2, y, above = true) {
    let h = line(x1, y, x2, y, INK, 2.2);
    const dy = above ? -7 : 7;
    for (let x = x1 + 4; x < x2; x += 9) {
      h += line(x, y, x - 6, y + dy, MUTED, 1.1);
    }
    return h;
  }

  function massBox(cx, cy, w = 44, h = 34, label = 'm', col = C1) {
    return `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="5" fill="${SUB}" stroke="${col}" stroke-width="2" />` +
      txt(cx, cy + 4, label, { col: INK, size: 13, italic: true });
  }

  /* ==========================================================================
     CATALOGUE COMPLET DES 38 SCHÉMAS TECHNIQUES
     ========================================================================== */
  const DIAGRAMS = {
    /* 1. Masse-ressort horizontal */
    'spring-horiz': () => svgWrap(440, 155, `
      ${wallV(44, 28, 108, true)}
      ${wallH(44, 405, 106, false)}
      ${springH(44, 232, 74, 9, 10, 'k, ℓ₀')}
      ${massBox(256, 74, 48, 36, 'm')}
      ${line(196, 42, 196, 122, MUTED, 1.2, '4,3')}
      ${txt(196, 136, 'x = ℓ₀ (X = 0)', { col: MUTED, size: 11 })}
      ${line(256, 92, 256, 122, C1, 1.2, '3,3')}
      ${vArrowH(196, 256, 118, 'X > 0', 'bottom', C1)}
      ${vArrowH(232, 178, 50, 'Fᵣ = −kX eₓ', 'top', C2)}
      <line x1="44" y1="142" x2="395" y2="142" stroke="${INK}" stroke-width="1.3" marker-end="url(#arr-ink)" />
      ${txt(406, 146, 'x', { size: 12, italic: true })}
    `),

    /* 2. Masse-ressort vertical */
    'spring-vert': () => svgWrap(440, 210, `
      ${wallH(40, 395, 22, true)}
      ${springV(105, 22, 102, 7, 8, 'ℓ₀', 'left')}
      ${txt(105, 126, 'À vide', { col: MUTED, size: 11 })}

      ${springV(215, 22, 132, 8, 8, 'k', 'left')}
      ${massBox(215, 148, 38, 30, 'm')}
      ${line(105, 102, 340, 102, MUTED, 1, '3,3')}
      ${line(215, 148, 345, 148, C1, 1.1, '4,3')}
      ${txt(215, 194, 'Équilibre : ℓ_eq = ℓ₀ + mg/k', { col: MUTED, size: 11 })}

      ${springV(325, 22, 152, 8, 8, '', 'left')}
      ${massBox(325, 168, 38, 30, 'm', C2)}
      ${vArrowV(362, 148, 168, 'X', 'right', C1)}
      ${vArrowV(300, 168, 128, 'Fᵣ', 'left', C3)}
      ${vArrowV(300, 168, 200, 'P = mg', 'left', C2)}

      <line x1="402" y1="26" x2="402" y2="195" stroke="${INK}" stroke-width="1.4" marker-end="url(#arr-ink)" />
      ${txt(414, 196, 'x', { size: 12, italic: true })}
    `),

    /* 3. Oscillogramme déphasage */
    'osc-dephasage': () => {
      const w = 440, h = 175, x0 = 42, x1 = 415, cy = 92;
      let p1 = '', p2 = '';
      for (let i = 0; i <= 180; i++) {
        const u = (i / 180) * 4.4 * Math.PI;
        const x = x0 + (i / 180) * (x1 - x0);
        const y1 = cy - 42 * Math.sin(u);
        const y2 = cy - 58 * Math.sin(u - 0.65);
        p1 += (i === 0 ? 'M' : 'L') + `${x.toFixed(1)} ${y1.toFixed(1)} `;
        p2 += (i === 0 ? 'M' : 'L') + `${x.toFixed(1)} ${y2.toFixed(1)} `;
      }
      const Tpx = (2 * Math.PI / (4.4 * Math.PI)) * (x1 - x0);
      const t1 = x0 + Tpx * 0.5, t2 = t1 + Tpx, t3 = t2 + (0.65 / (2 * Math.PI)) * Tpx;
      return svgWrap(w, h, `
        <line x1="${x0}" y1="${cy}" x2="${x1 + 8}" y2="${cy}" stroke="${INK}" stroke-width="1.3" marker-end="url(#arr-ink)" />
        <line x1="${x0}" y1="${h - 14}" x2="${x0}" y2="14" stroke="${INK}" stroke-width="1.3" marker-end="url(#arr-ink)" />
        ${txt(x0 - 16, 22, 'x(t)', { size: 11.5, italic: true })}
        ${txt(x1 + 12, cy + 4, 't', { size: 11.5, italic: true })}
        <path d="${p1}" fill="none" stroke="${C1}" stroke-width="2.1" />
        <path d="${p2}" fill="none" stroke="${C2}" stroke-width="2.1" />
        ${line(t1, 30, t1, cy + 48, MUTED, 1.1, '3,3')}
        ${line(t2, 30, t2, cy + 48, MUTED, 1.1, '3,3')}
        ${line(t3, 30, t3, cy + 48, C2, 1.1, '3,3')}
        <line x1="${t1}" y1="28" x2="${t2}" y2="28" stroke="${INK}" stroke-width="1.3" marker-start="url(#arr-ink)" marker-end="url(#arr-ink)" />
        ${txt((t1 + t2) / 2, 21, 'T = t₂ − t₁', { size: 11 })}
        <line x1="${t2}" y1="${cy + 42}" x2="${t3}" y2="${cy + 42}" stroke="${C2}" stroke-width="1.5" />
        ${txt((t2 + t3) / 2 + 8, cy + 58, 'τ = t₃ − t₂', { col: C2, size: 11 })}
        ${txt(110, 162, '— x₁(t) en avance', { col: C1, size: 11 })}
        ${txt(270, 162, '— x₂(t) en retard (Δφ = −2π τ/T)', { col: C2, size: 11 })}
      `);
    },

    /* 4. Portrait de phase harmonique vs amorti */
    'phase-portrait': () => {
      let spiral = '';
      for (let i = 0; i <= 200; i++) {
        const th = (i / 200) * 6.5 * Math.PI;
        const r = 54 * Math.exp(-0.11 * th);
        const px = 330 + r * Math.cos(th), py = 95 + r * Math.sin(th);
        spiral += (i === 0 ? 'M' : 'L') + `${px.toFixed(1)} ${py.toFixed(1)} `;
      }
      return svgWrap(440, 185, `
        ${txt(110, 18, 'Harmonique (Em = Cte)', { size: 12, col: C1 })}
        <line x1="36" y1="95" x2="188" y2="95" stroke="${MUTED}" stroke-width="1.2" marker-end="url(#arr-ink)" />
        <line x1="110" y1="166" x2="110" y2="26" stroke="${MUTED}" stroke-width="1.2" marker-end="url(#arr-ink)" />
        <circle cx="110" cy="95" r="52" fill="none" stroke="${C1}" stroke-width="2.2" />
        <path d="M 106 43 L 116 43" stroke="${C1}" stroke-width="2.2" marker-end="url(#arr-c1)" />
        <path d="M 114 147 L 104 147" stroke="${C1}" stroke-width="2.2" marker-end="url(#arr-c1)" />
        ${txt(194, 99, 'X', { size: 11, italic: true })}
        ${txt(126, 33, 'Ẋ/ω₀', { size: 11 })}
        ${txt(166, 112, 'Xₘ', { col: C1, size: 11 })}
        ${txt(110, 178, 'Sens horaire ↻', { col: MUTED, size: 11 })}

        ${line(220, 18, 220, 174, 'var(--hairline)', 1)}

        ${txt(330, 18, 'Pseudo-périodique (Q > 1/2)', { size: 11.5, col: C2 })}
        <line x1="256" y1="95" x2="408" y2="95" stroke="${MUTED}" stroke-width="1.2" marker-end="url(#arr-ink)" />
        <line x1="330" y1="166" x2="330" y2="26" stroke="${MUTED}" stroke-width="1.2" marker-end="url(#arr-ink)" />
        <path d="${spiral}" fill="none" stroke="${C2}" stroke-width="2.1" />
        ${dot(384, 95, 3.8, C2)}
        ${dot(330, 95, 3.5, C4)}
        ${txt(414, 99, 'X', { size: 11, italic: true })}
        ${txt(346, 33, 'Ẋ/ω₀', { size: 11 })}
        ${txt(330, 178, 'Spirale vers l’équilibre (0, 0)', { col: MUTED, size: 11 })}
      `);
    },

    /* 5. Circuit LC idéal */
    'lc-ideal': () => svgWrap(340, 145, `
      ${capV(105, 32, 116, 'C', 'left')}
      ${indV(235, 32, 116, 'L', 'right')}
      ${line(105, 32, 235, 32)}
      ${line(105, 116, 235, 116)}
      ${iArrowH(170, 32, 1, 'i(t)')}
      ${vArrowV(132, 104, 44, 'u_C(t)', 'right', C2)}
      ${txt(170, 136, 'ω₀ = 1 / √(LC)', { col: MUTED, size: 11.5, mono: true })}
    `),

    /* 6. Deux ressorts en parallèle vs série */
    'springs-assoc': () => svgWrap(450, 155, `
      ${txt(110, 18, 'Parallèle : k_eq = k₁ + k₂', { size: 12, col: C1 })}
      ${wallV(28, 34, 124, true)}
      ${springH(28, 152, 58, 7, 7, 'k₁', 'top')}
      ${springH(28, 152, 102, 7, 7, 'k₂', 'bottom')}
      ${massBox(176, 80, 44, 62, 'm', C1)}

      ${line(226, 16, 226, 144, 'var(--hairline)', 1)}

      ${txt(340, 18, 'Série : 1/k_eq = 1/k₁ + 1/k₂', { size: 12, col: C2 })}
      ${wallV(246, 46, 116, true)}
      ${springH(246, 322, 80, 6, 8, 'k₁', 'top')}
      ${dot(322, 80, 3.6, C2)}
      ${txt(322, 102, 'J', { col: C2, size: 11 })}
      ${springH(322, 396, 80, 6, 8, 'k₂', 'top')}
      ${massBox(418, 80, 36, 36, 'm', C2)}
    `),

    /* 7. Plan incliné + Pendule simple */
    'incline-pendulum': () => svgWrap(450, 175, `
      ${txt(115, 18, 'Plan incliné d’angle α', { size: 12, col: C1 })}
      <polygon points="36,148 212,148 36,44" fill="${SUB}" stroke="${INK}" stroke-width="1.6" />
      <g transform="translate(36,44) rotate(30.5)">
        ${wallV(0, -24, 2, true)}
        ${springH(0, 96, -12, 7, 6, 'k', 'top')}
        <rect x="96" y="-26" width="32" height="24" rx="4" fill="${BG}" stroke="${C1}" stroke-width="2" />
        ${txt(112, -10, 'm', { size: 12, italic: true })}
      </g>
      ${txt(172, 141, 'α', { col: C2, size: 12, italic: true })}

      ${line(240, 16, 240, 162, 'var(--hairline)', 1)}

      ${txt(348, 18, 'Pendule simple (m, ℓ)', { size: 12, col: C3 })}
      ${wallH(298, 398, 32, true)}
      ${line(348, 32, 348, 152, MUTED, 1.1, '4,3')}
      ${line(348, 32, 394, 134, INK, 2)}
      <circle cx="394" cy="134" r="11" fill="${SUB}" stroke="${C3}" stroke-width="2" />
      ${txt(394, 138, 'm', { size: 11, italic: true })}
      <path d="M 348 80 A 48 48 0 0 0 368 75" fill="none" stroke="${C2}" stroke-width="1.6" />
      ${txt(362, 92, 'θ', { col: C2, size: 12, italic: true })}
      ${txt(382, 82, 'ℓ', { size: 12, italic: true })}
      ${vArrowV(394, 145, 170, 'mg', 'right', C2)}
    `),

    /* 8. Sismographe / Accéléromètre (Mines-Ponts) */
    'sismographe': () => svgWrap(450, 195, `
      <rect x="92" y="24" width="166" height="142" rx="8" fill="none" stroke="${INK}" stroke-width="2.2" />
      ${txt(175, 16, 'Boîtier lié au sol zₛ(t)', { col: C2, size: 11.5 })}
      ${springV(142, 24, 96, 7, 8, 'k', 'left')}
      ${damperV(208, 24, 96, 'α')}
      ${massBox(175, 114, 96, 34, 'masse m', C1)}
      ${vArrowV(58, 152, 54, 'zₛ(t)', 'left', C2)}
      ${line(223, 114, 306, 114, C1, 1.2, '3,3')}
      ${vArrowV(296, 150, 114, 'y(t) = z − zₛ − z_eq', 'right', C1)}
      ${wallH(70, 280, 166, false)}
    `),

    /* 9. Deux oscillateurs couplés (X-ENS) */
    'coupled-osc': () => svgWrap(450, 140, `
      ${wallV(26, 30, 108, true)}
      ${wallV(424, 30, 108, false)}
      ${wallH(26, 424, 104, false)}
      ${springH(26, 126, 72, 7, 8, 'k')}
      ${massBox(150, 72, 48, 36, 'm₁ = m', C1)}
      ${springH(174, 276, 72, 7, 9, 'K (couplage)', 'top')}
      ${massBox(300, 72, 48, 36, 'm₂ = m', C3)}
      ${springH(324, 424, 72, 7, 8, 'k')}
      ${vArrowH(150, 184, 118, 'x₁(t)', 'bottom', C1)}
      ${vArrowH(300, 334, 118, 'x₂(t)', 'bottom', C3)}
    `),

    /* 10. Étouffeur de vibrations de Frahm (ENS / Taipei 101) */
    'frahm-absorber': () => svgWrap(450, 148, `
      ${wallV(28, 30, 108, true)}
      ${wallH(28, 426, 104, false)}
      ${springH(28, 140, 72, 7, 9, 'k₁')}
      ${massBox(172, 72, 64, 42, 'm₁', C1)}
      ${vArrowH(172, 224, 34, 'F(t) = F₀ cos(ωt)', 'top', C4)}
      ${springH(204, 320, 72, 7, 8, 'k₂ (accordé)', 'top')}
      ${massBox(346, 72, 52, 34, 'm₂', C2)}
      ${vArrowH(172, 206, 120, 'x₁ → 0 !', 'bottom', C1)}
      ${vArrowH(346, 384, 120, 'x₂(t)', 'bottom', C2)}
    `),

    /* 11. Frottement solide de Coulomb (X-ENS) */
    'coulomb-friction': () => svgWrap(450, 175, `
      ${txt(112, 18, 'Support rugueux (coeff. f)', { size: 11.5, col: C2 })}
      ${wallV(20, 36, 118, true)}
      ${wallH(20, 212, 112, false)}
      ${springH(20, 118, 86, 6, 8, 'k')}
      ${massBox(142, 86, 48, 36, 'm', C1)}
      ${vArrowH(118, 172, 124, 'T = ±fmg', 'bottom', C2)}
      ${txt(118, 158, 'Zone d’adhérence [−xₛ, +xₛ]', { col: MUTED, size: 10.5 })}

      ${line(226, 16, 226, 165, 'var(--hairline)', 1)}

      ${txt(338, 18, 'Demi-cercles décalés (±xₛ)', { size: 11.5, col: C1 })}
      <line x1="244" y1="95" x2="434" y2="95" stroke="${MUTED}" stroke-width="1.2" marker-end="url(#arr-ink)" />
      <line x1="338" y1="162" x2="338" y2="28" stroke="${MUTED}" stroke-width="1.2" marker-end="url(#arr-ink)" />
      <rect x="326" y="89" width="24" height="12" fill="${C2}" opacity="0.22" />
      ${dot(350, 95, 3, C2)} ${txt(354, 86, '+xₛ', { col: C2, size: 10 })}
      ${dot(326, 95, 3, C3)} ${txt(322, 109, '−xₛ', { col: C3, size: 10 })}
      <path d="M 412 95 A 62 62 0 0 1 288 95" fill="none" stroke="${C1}" stroke-width="2" />
      <path d="M 288 95 A 38 38 0 0 1 364 95" fill="none" stroke="${C3}" stroke-width="2" />
      <path d="M 364 95 A 14 14 0 0 1 336 95" fill="none" stroke="${C1}" stroke-width="2" />
      ${dot(336, 95, 3.8, C4)}
      ${txt(338, 170, 'Arrêt définitif dans [−xₛ, +xₛ]', { col: C4, size: 10.5 })}
    `),

    /* 12. Les 3 dipôles R, L, C en convention récepteur */
    'dipoles-rlc': () => svgWrap(450, 145, `
      ${resH(22, 132, 54, 'R')}
      ${iArrowH(42, 54, 1, 'i')}
      ${vArrowH(110, 44, 82, 'u = R i', 'bottom', C2)}
      ${txt(77, 125, 'Z = R  (φ = 0)', { col: MUTED, size: 11, mono: true })}

      ${indH(168, 282, 54, 'L')}
      ${iArrowH(184, 54, 1, 'i')}
      ${vArrowH(258, 192, 82, 'u = jLω i', 'bottom', C2)}
      ${txt(225, 125, 'BF: fil · HF: ouvert', { col: C3, size: 11 })}

      ${capH(318, 428, 54, 'C')}
      ${iArrowH(338, 54, 1, 'i')}
      ${vArrowH(406, 340, 82, 'u = i / (jCω)', 'bottom', C2)}
      ${txt(373, 125, 'BF: ouvert · HF: fil', { col: C2, size: 11 })}
    `),

    /* 13. Double diagramme de Fresnel (Série & Parallèle) */
    'fresnel-serie-par': () => svgWrap(450, 178, `
      ${txt(112, 18, 'RLC Série (origine : I)', { size: 12, col: C1 })}
      <line x1="32" y1="128" x2="188" y2="128" stroke="${MUTED}" stroke-width="1" stroke-dasharray="3,3" />
      <line x1="32" y1="128" x2="132" y2="128" stroke="${C1}" stroke-width="2.3" marker-end="url(#arr-c1)" />
      ${txt(82, 144, 'R I', { col: C1, size: 11.5 })}
      <line x1="132" y1="128" x2="132" y2="38" stroke="${C3}" stroke-width="2.2" marker-end="url(#arr-c3)" />
      ${txt(124, 62, 'Lω I', { col: C3, size: 11.5, anchor: 'end' })}
      <line x1="139" y1="38" x2="139" y2="78" stroke="${C2}" stroke-width="2.2" marker-end="url(#arr-c2)" />
      ${txt(147, 62, 'I/(Cω)', { col: C2, size: 11, anchor: 'start' })}
      <line x1="32" y1="128" x2="132" y2="78" stroke="${C4}" stroke-width="2.3" marker-end="url(#arr-c4)" />
      ${txt(72, 94, 'E', { col: C4, size: 12.5 })}
      ${txt(94, 120, 'φ', { col: C4, size: 11.5, italic: true })}
      ${txt(112, 166, 'I horizontale', { col: MUTED, size: 10.5 })}

      ${line(225, 16, 225, 168, 'var(--hairline)', 1)}

      ${txt(338, 18, 'RLC Parallèle (origine : E)', { size: 12, col: C2 })}
      <line x1="254" y1="98" x2="414" y2="98" stroke="${MUTED}" stroke-width="1" stroke-dasharray="3,3" />
      <line x1="254" y1="98" x2="352" y2="98" stroke="${C2}" stroke-width="2.3" marker-end="url(#arr-c2)" />
      ${txt(302, 114, 'E / R', { col: C2, size: 11.5 })}
      <line x1="352" y1="98" x2="352" y2="42" stroke="${C1}" stroke-width="2.2" marker-end="url(#arr-c1)" />
      ${txt(344, 68, 'Cω E', { col: C1, size: 11.5, anchor: 'end' })}
      <line x1="359" y1="42" x2="359" y2="146" stroke="${C3}" stroke-width="2.2" marker-end="url(#arr-c3)" />
      ${txt(367, 124, 'E/(Lω)', { col: C3, size: 11, anchor: 'start' })}
      <line x1="254" y1="98" x2="352" y2="146" stroke="${C4}" stroke-width="2.3" marker-end="url(#arr-c4)" />
      ${txt(292, 138, 'I', { col: C4, size: 12.5 })}
      ${txt(338, 166, 'E horizontale', { col: MUTED, size: 10.5 })}
    `),

    /* 14. Circuit RLC série complet */
    'rlc-serie': () => svgWrap(440, 168, `
      ${vSourceV(68, 38, 134, 'e(t)', 'left')}
      ${resH(68, 186, 38, 'R')}
      ${indH(186, 308, 38, 'L')}
      ${line(308, 38, 346, 38)}
      ${capV(346, 38, 134, 'C', 'right')}
      ${line(68, 134, 346, 134)}
      ${iArrowH(92, 38, 1, 'i(t)', 'bottom')}
      ${vArrowH(154, 102, 66, 'u_R', 'bottom', C2)}
      ${vArrowH(276, 218, 66, 'u_L', 'bottom', C3)}
      ${vArrowV(318, 122, 52, 'u_C', 'left', C2)}
    `),

    /* 15. Dipôle RL parallèle */
    'rl-parallele': () => svgWrap(380, 155, `
      ${vSourceV(72, 34, 126, 'u(t)', 'left')}
      ${line(72, 34, 294, 34)}
      ${line(72, 126, 294, 126)}
      ${resV(190, 34, 126, 'R', 'right')}
      ${indV(294, 34, 126, 'L', 'right')}
      ${dot(190, 34)} ${dot(190, 126)}
      ${iArrowH(132, 34, 1, 'i(t)')}
      ${iArrowV(190, 50, 1, 'i_R', 'left')}
      ${iArrowV(294, 50, 1, 'i_L', 'left')}
    `),

    /* 16. Théorème de Millman (Nœud A à 3 branches) */
    'millman-node': () => svgWrap(440, 168, `
      ${vSourceV(68, 42, 132, 'E₁', 'left')}
      ${resH(68, 210, 42, 'R (Y₁)')}
      ${dot(210, 42, 4, C2)}
      ${txt(210, 26, 'Nœud A (V_A)', { col: C2, size: 12 })}
      ${indV(210, 42, 132, 'L (Y₃)', 'right')}
      ${capH(210, 360, 42, 'C (Y₂)')}
      ${vSourceV(360, 42, 132, 'E₂', 'right')}
      ${line(68, 132, 360, 132)}
      ${dot(210, 132)}
      ${gnd(210, 132)}
    `),

    /* 17. Équivalence Thévenin <-> Norton */
    'thevenin-norton': () => svgWrap(476, 160, `
      ${txt(126, 18, 'Modèle de Thévenin', { size: 12, col: C1 })}
      ${vSourceV(70, 42, 126, 'E_th', 'left')}
      ${resH(70, 196, 42, 'Z_th')}
      ${line(70, 126, 196, 126)}
      ${openDot(196, 42)} ${openDot(196, 126)}
      ${vArrowV(208, 120, 48, 'u', 'right', C2)}
      ${iArrowH(176, 42, 1, 'i', 'bottom')}

      ${txt(250, 86, '⟺', { size: 22, col: C2 })}
      ${txt(250, 108, 'I_N = E_th/Z_th', { size: 10, mono: true, col: MUTED })}

      ${txt(370, 18, 'Modèle de Norton', { size: 12, col: C3 })}
      ${iSourceV(318, 42, 126, 'I_N')}
      ${line(318, 42, 434, 42)}
      ${line(318, 126, 434, 126)}
      ${resV(376, 42, 126, 'Z_N', 'right')}
      ${dot(376, 42)} ${dot(376, 126)}
      ${openDot(434, 42)} ${openDot(434, 126)}
      ${vArrowV(446, 120, 48, 'u', 'right', C2)}
    `),

    /* 18. Adaptation d'impédance en puissance */
    'adaptation-puissance': () => svgWrap(476, 158, `
      <rect x="26" y="24" width="206" height="114" rx="8" fill="none" stroke="${MUTED}" stroke-width="1.2" stroke-dasharray="5,4" />
      ${txt(128, 18, 'Générateur (Z_g = R_g + jL_gω)', { col: MUTED, size: 11 })}
      ${vSourceV(68, 44, 122, 'E_g', 'left')}
      ${resH(68, 148, 44, 'R_g')}
      ${indH(148, 224, 44, 'L_g')}
      ${line(224, 44, 336, 44)}
      ${line(68, 122, 336, 122)}
      ${resV(336, 44, 122, 'Z_u = R_u + jX_u', 'right')}
      ${iArrowH(276, 44, 1, 'I_eff')}
      ${txt(346, 148, 'P_max si Z_u = Z_g* (η = 50%)', { col: C1, size: 11 })}
    `),

    /* 19. Relèvement du facteur de puissance */
    'relevement-cosphi': () => svgWrap(440, 155, `
      ${vSourceV(116, 34, 124, '230V / 50Hz', 'left')}
      ${line(116, 34, 344, 34)}
      ${line(116, 124, 344, 124)}
      ${capV(228, 34, 124, 'C (ajouté)', 'right')}
      ${dot(228, 34)} ${dot(228, 124)}
      <rect x="318" y="54" width="52" height="48" rx="6" fill="${SUB}" stroke="${C2}" stroke-width="2" />
      ${line(344, 34, 344, 54)} ${line(344, 102, 344, 124)}
      ${txt(344, 76, 'Moteur', { size: 11 })}
      ${txt(344, 91, 'cos φ₁', { col: C2, size: 10.5 })}
      ${iArrowH(170, 34, 1, 'I_ligne')}
    `),

    /* 20. RLC Parallèle (source de courant) */
    'rlc-parallele': () => svgWrap(420, 155, `
      ${iSourceV(66, 34, 126, 'i(t)')}
      ${line(66, 34, 344, 34)}
      ${line(66, 126, 344, 126)}
      ${resV(154, 34, 126, 'R', 'right')}
      ${indV(250, 34, 126, 'L', 'right')}
      ${capV(344, 34, 126, 'C', 'right')}
      ${dot(154, 34)} ${dot(154, 126)} ${dot(250, 34)} ${dot(250, 126)}
      ${vArrowV(106, 118, 42, 'u(t)', 'right', C2)}
    `),

    /* 21. Circuit bouchon (C en parallèle avec bobine réelle L,r) */
    'circuit-bouchon': () => svgWrap(380, 165, `
      ${line(34, 80, 106, 80)}
      ${dot(106, 80)}
      ${line(106, 80, 106, 40)} ${line(106, 80, 106, 120)}
      ${capH(106, 274, 40, 'C')}
      ${resH(106, 188, 120, 'r', 'bottom')}
      ${indH(188, 274, 120, 'L', 'bottom')}
      ${line(274, 40, 274, 120)}
      ${dot(274, 80)}
      ${line(274, 80, 346, 80)}
      ${iArrowH(64, 80, 1, 'i(t)')}
      ${txt(190, 155, 'À ω₀ = 1/√(LC) : Z_max ≈ L / (rC) = Q₀² r', { col: C1, size: 11, mono: true })}
    `),

    /* 22. Pont de Maxwell (Mines-Ponts) */
    'pont-maxwell': () => svgWrap(440, 238, `
      ${/* Diamond A(220,24) M(96,118) B(220,212) N(344,118) — midpoints (158,71), (158,165), (282,71), (282,165) */ ''}
      ${line(220, 24, 96, 118, INK, 1.8)}
      ${line(96, 118, 220, 212, INK, 1.8)}
      ${line(220, 24, 344, 118, INK, 1.8)}
      ${line(344, 118, 220, 212, INK, 1.8)}

      ${/* Branch AM: real coil Z1 = r + jLw */ ''}
      <rect x="119" y="58" width="78" height="26" rx="5" fill="${BG}" stroke="${C3}" stroke-width="1.8" />
      ${txt(158, 75, 'r, L (Z₁)', { col: C3, size: 11 })}

      ${/* Branch MB: R2 */ ''}
      <rect x="135" y="152" width="46" height="26" rx="5" fill="${BG}" stroke="${INK}" stroke-width="1.8" />
      ${txt(158, 169, 'R₂', { size: 11.5 })}

      ${/* Branch AN: R3 */ ''}
      <rect x="259" y="58" width="46" height="26" rx="5" fill="${BG}" stroke="${INK}" stroke-width="1.8" />
      ${txt(282, 75, 'R₃', { size: 11.5 })}

      ${/* Branch NB: R4 || C4 */ ''}
      <rect x="242" y="152" width="80" height="26" rx="5" fill="${BG}" stroke="${C2}" stroke-width="1.8" />
      ${txt(282, 169, 'R₄ ∥ C₄', { col: C2, size: 11 })}

      ${/* Center detector M-N */ ''}
      ${line(96, 118, 198, 118, C1, 1.7)}
      ${line(242, 118, 344, 118, C1, 1.7)}
      <circle cx="220" cy="118" r="20" fill="${BG}" stroke="${C1}" stroke-width="1.8" />
      ${txt(220, 122, 'D = 0', { col: C1, size: 11 })}

      ${/* Nodes */ ''}
      ${dot(220, 24, 4, INK)} ${txt(220, 14, 'A (+E)', { size: 11.5 })}
      ${dot(220, 212, 4, INK)} ${txt(220, 229, 'B (Masse)', { size: 11.5 })}
      ${dot(96, 118, 4, C1)} ${txt(78, 122, 'M', { col: C1, size: 12 })}
      ${dot(344, 118, 4, C1)} ${txt(362, 122, 'N', { col: C1, size: 12 })}
      ${txt(16, 229, 'Équilibre : Z₁ = R₂R₃ Y₄', { col: MUTED, size: 10.5, anchor: 'start', mono: true })}
    `),

    /* 23. Échelle infinie de cellules LC (X) */
    'lc-ladder': () => svgWrap(476, 165, `
      ${openDot(56, 44)} ${openDot(56, 126)}
      ${indH(56, 156, 44, 'L')}
      ${capV(156, 44, 126, 'C', 'left')}
      ${dot(156, 44)} ${dot(156, 126)}

      ${/* Dashed cut showing self-similarity Z_c */ ''}
      ${line(178, 22, 178, 148, C2, 1.5, '5,4')}
      ${txt(194, 26, 'Vu vers la droite : encore Z_c !', { col: C2, size: 11, anchor: 'start' })}

      ${indH(156, 270, 44, 'L')}
      ${capV(270, 44, 126, 'C', 'left')}
      ${dot(270, 44)} ${dot(270, 126)}

      ${indH(270, 378, 44, 'L')}
      ${capV(378, 44, 126, 'C', 'left')}
      ${dot(378, 44)} ${dot(378, 126)}

      ${line(378, 44, 418, 44)}
      ${line(378, 126, 418, 126)}
      ${line(56, 126, 378, 126)}
      ${txt(442, 90, '⋯ ∞', { size: 18, col: MUTED })}
      ${vArrowV(44, 118, 52, 'Z_c', 'left', C1)}
      ${txt(238, 155, 'Coupure nette : ω_c = 2 / √(LC)', { col: C1, size: 11.5, mono: true })}
    `),

    /* 24. Quadripôle linéaire & Mise en cascade */
    'quadripole-cascade': () => svgWrap(470, 142, `
      ${openDot(42, 44)} ${openDot(42, 102)}
      ${vArrowV(32, 96, 50, 'e', 'left', C2)}
      ${line(42, 44, 90, 44)} ${line(42, 102, 90, 102)}
      <rect x="90" y="30" width="96" height="86" rx="7" fill="${SUB}" stroke="${C1}" stroke-width="2" />
      ${txt(138, 77, 'H₁(jω)', { col: C1, size: 13 })}
      ${line(186, 44, 262, 44)} ${line(186, 102, 262, 102)}
      ${iArrowH(224, 44, 1, 'i_s1 = 0 ?', 'top')}
      <rect x="262" y="30" width="96" height="86" rx="7" fill="${SUB}" stroke="${C3}" stroke-width="2" />
      ${txt(310, 77, 'H₂(jω)', { col: C3, size: 13 })}
      ${line(358, 44, 414, 44)} ${line(358, 102, 414, 102)}
      ${openDot(414, 44)} ${openDot(414, 102)}
      ${vArrowV(428, 96, 50, 's', 'right', C2)}
      ${txt(235, 134, 'Si i_s1 = 0 :  H = H₁ · H₂  ⇒  G_dB = G₁ + G₂  et  φ = φ₁ + φ₂', { col: MUTED, size: 11, mono: true })}
    `),

    /* 25. Filtre passe-bas RC */
    'rc-lowpass': () => svgWrap(380, 148, `
      ${openDot(54, 40)} ${openDot(54, 120)}
      ${vArrowV(42, 114, 46, 'e(t)', 'left', C2)}
      ${resH(54, 214, 40, 'R')}
      ${capV(214, 40, 120, 'C', 'left')}
      ${dot(214, 40)} ${dot(214, 120)}
      ${line(214, 40, 310, 40)} ${line(54, 120, 310, 120)}
      ${openDot(310, 40)} ${openDot(310, 120)}
      ${vArrowV(322, 114, 46, 's(t)', 'right', C1)}
      ${txt(185, 140, 'Passe-bas 1er ordre · ω_c = 1 / (RC)', { col: MUTED, size: 11, mono: true })}
    `),

    /* 26. Filtre passe-bas RL */
    'rl-lowpass': () => svgWrap(380, 148, `
      ${openDot(54, 40)} ${openDot(54, 120)}
      ${vArrowV(42, 114, 46, 'e(t)', 'left', C2)}
      ${indH(54, 214, 40, 'L')}
      ${resV(214, 40, 120, 'R', 'left')}
      ${dot(214, 40)} ${dot(214, 120)}
      ${line(214, 40, 310, 40)} ${line(54, 120, 310, 120)}
      ${openDot(310, 40)} ${openDot(310, 120)}
      ${vArrowV(322, 114, 46, 's(t)', 'right', C1)}
      ${txt(185, 140, 'Passe-bas 1er ordre · ω_c = R / L', { col: MUTED, size: 11, mono: true })}
    `),

    /* 27. Filtre passe-haut CR */
    'cr-highpass': () => svgWrap(380, 148, `
      ${openDot(54, 40)} ${openDot(54, 120)}
      ${vArrowV(42, 114, 46, 'e(t)', 'left', C2)}
      ${capH(54, 214, 40, 'C')}
      ${resV(214, 40, 120, 'R', 'left')}
      ${dot(214, 40)} ${dot(214, 120)}
      ${line(214, 40, 310, 40)} ${line(54, 120, 310, 120)}
      ${openDot(310, 40)} ${openDot(310, 120)}
      ${vArrowV(322, 114, 46, 's(t)', 'right', C1)}
      ${txt(185, 140, 'Passe-haut 1er ordre · ω_c = 1 / (RC)', { col: MUTED, size: 11, mono: true })}
    `),

    /* 28. Les 4 filtres du 2nd ordre sur RLC série */
    'rlc-filters-4': () => svgWrap(456, 234, `
      ${/* Top-left: Passe-bas (sortie sur C) */ ''}
      <g transform="translate(8,6)">
        ${txt(104, 14, 'Passe-bas (sortie sur C)', { col: C1, size: 11 })}
        ${resH(16, 86, 36, 'R', 'top')} ${indH(86, 158, 36, 'L', 'top')}
        ${capV(158, 36, 90, 'C', 'left')} ${line(16, 90, 194, 90)} ${line(158, 36, 194, 36)}
        ${dot(158, 36)} ${dot(158, 90)}
        ${vArrowV(198, 86, 40, 's', 'right', C1)}
      </g>
      ${/* Top-right: Passe-haut (sortie sur L) */ ''}
      <g transform="translate(234,6)">
        ${txt(104, 14, 'Passe-haut (sortie sur L)', { col: C3, size: 11 })}
        ${resH(16, 86, 36, 'R', 'top')} ${capH(86, 158, 36, 'C', 'top')}
        ${indV(158, 36, 90, 'L', 'left')} ${line(16, 90, 194, 90)} ${line(158, 36, 194, 36)}
        ${dot(158, 36)} ${dot(158, 90)}
        ${vArrowV(198, 86, 40, 's', 'right', C3)}
      </g>
      ${/* Bottom-left: Passe-bande (sortie sur R) */ ''}
      <g transform="translate(8,112)">
        ${txt(104, 14, 'Passe-bande (sortie sur R)', { col: C2, size: 11 })}
        ${indH(16, 86, 36, 'L', 'top')} ${capH(86, 158, 36, 'C', 'top')}
        ${resV(158, 36, 110, 'R', 'left')} ${line(16, 110, 194, 110)} ${line(158, 36, 194, 36)}
        ${dot(158, 36)} ${dot(158, 110)}
        ${vArrowV(198, 106, 40, 's', 'right', C2)}
      </g>
      ${/* Bottom-right: Réjecteur / Notch (sortie sur L+C) */ ''}
      <g transform="translate(234,112)">
        ${txt(104, 14, 'Réjecteur / Notch (sur L + C)', { col: C4, size: 11 })}
        ${resH(16, 134, 36, 'R', 'top')}
        ${indV(158, 36, 84, 'L', 'left')} ${capV(158, 84, 110, 'C', 'left')}
        ${line(134, 36, 194, 36)} ${line(16, 110, 194, 110)}
        ${dot(158, 36)} ${dot(158, 110)}
        ${vArrowV(198, 106, 40, 's', 'right', C4)}
      </g>
      ${line(228, 10, 228, 226, 'var(--hairline)', 1)}
      ${line(10, 105, 446, 105, 'var(--hairline)', 1)}
    `),

    /* 29. R en série avec (L || C) */
    'lc-par-bandpass': () => svgWrap(410, 152, `
      ${openDot(48, 38)} ${openDot(48, 122)}
      ${vArrowV(38, 116, 44, 'e(t)', 'left', C2)}
      ${resH(48, 184, 38, 'R')}
      ${line(184, 38, 336, 38)} ${line(48, 122, 336, 122)}
      ${indV(194, 38, 122, 'L', 'left')}
      ${capV(276, 38, 122, 'C', 'right')}
      ${dot(194, 38)} ${dot(194, 122)} ${dot(276, 38)} ${dot(276, 122)}
      ${openDot(336, 38)} ${openDot(336, 122)}
      ${vArrowV(348, 116, 44, 's(t)', 'right', C1)}
    `),

    /* 30. Pont de Wien (Classique Centrale/Mines) */
    'pont-wien': () => svgWrap(440, 160, `
      ${openDot(46, 40)} ${openDot(46, 124)}
      ${vArrowV(36, 118, 46, 'e(t)', 'left', C2)}
      ${resH(46, 134, 40, 'R')}
      ${capH(134, 218, 40, 'C')}
      ${line(218, 40, 366, 40)} ${line(46, 124, 366, 124)}
      ${resV(240, 40, 124, 'R', 'left')}
      ${capV(314, 40, 124, 'C', 'right')}
      ${dot(240, 40)} ${dot(240, 124)} ${dot(314, 40)} ${dot(314, 124)}
      ${openDot(366, 40)} ${openDot(366, 124)}
      ${vArrowV(378, 118, 46, 's(t)', 'right', C1)}
      ${txt(215, 148, 'Z₁ (série) + Z₂ (parallèle)  ⇒  H_max = 1/3,  Q = 1/3,  ω₀ = 1/(RC)', { col: MUTED, size: 10.5, mono: true })}
    `),

    /* 31. Deux filtres RC en cascade (Effet de charge) */
    'rc-cascade': () => svgWrap(460, 160, `
      ${openDot(56, 42)} ${openDot(56, 124)}
      ${vArrowV(46, 118, 48, 'e(t)', 'left', C2)}
      ${resH(56, 178, 42, 'R')}
      ${dot(178, 42, 4, C2)} ${txt(178, 24, 'A (V_A)', { col: C2, size: 11.5 })}
      ${capV(178, 42, 124, 'C', 'left')}
      ${iArrowH(206, 42, 1, 'i₂ ≠ 0', 'bottom')}
      ${resH(178, 328, 42, 'R')}
      ${capV(328, 42, 124, 'C', 'left')}
      ${dot(328, 42)} ${dot(328, 124)} ${dot(178, 124)}
      ${line(328, 42, 390, 42)} ${line(56, 124, 390, 124)}
      ${openDot(390, 42)} ${openDot(390, 124)}
      ${vArrowV(402, 118, 48, 's(t)', 'right', C1)}
      ${txt(230, 148, 'Effet de charge : dénominateur 1 + 3jRCω − (RCω)² (σ = 3/2)', { col: MUTED, size: 10.5, mono: true })}
    `),

    /* 32. Filtre passe-tout (Déphaseur pur) à AO idéal (Mines-Ponts) */
    'allpass-ao': () => svgWrap(440, 198, `
      ${/* Input node e */ ''}
      ${openDot(36, 98)} ${txt(20, 102, 'e', { col: C2, size: 13 })}
      ${line(36, 98, 66, 98)} ${dot(66, 98)}
      ${/* Upper path to (-) via R0 */ ''}
      ${line(66, 98, 66, 66)}
      ${resH(66, 186, 66, 'R₀')}
      ${dot(186, 66)}
      ${line(186, 66, 224, 66)}
      ${/* Feedback loop R0 from (-) to output */ ''}
      ${line(186, 66, 186, 26)}
      ${resH(186, 356, 26, 'R₀')}
      ${line(356, 26, 356, 96)}
      ${/* Lower path to (+) via R and C to ground */ ''}
      ${line(66, 98, 66, 126)}
      ${resH(66, 186, 126, 'R', 'bottom')}
      ${dot(186, 126)}
      ${line(186, 126, 224, 126)}
      ${capV(186, 126, 174, 'C', 'left')}
      ${gnd(186, 174)}
      ${/* Op-Amp triangle */ ''}
      <polygon points="224,48 224,144 316,96" fill="${SUB}" stroke="${C1}" stroke-width="2" />
      ${txt(238, 71, '−', { size: 15, col: C4 })}
      ${txt(238, 131, '+', { size: 15, col: C1 })}
      ${txt(262, 100, 'AO', { size: 11, col: MUTED })}
      ${/* Output */ ''}
      ${line(316, 96, 392, 96)}
      ${dot(356, 96)}
      ${openDot(392, 96)}
      ${txt(410, 100, 's', { col: C1, size: 13 })}
      ${txt(315, 176, '|H(jω)| = 1  ∀ω · φ : 0 → −π', { col: C1, size: 11, mono: true })}
    `),

    /* 33. Chaîne redressement + filtrage + spectres Fourier */
    'fourier-signals': () => {
      let rectP = '';
      for (let i = 0; i <= 120; i++) {
        const u = (i / 120) * 3 * Math.PI;
        const x = 158 + (i / 120) * 116;
        const y = 96 - 44 * Math.abs(Math.sin(u));
        rectP += (i === 0 ? 'M' : 'L') + `${x.toFixed(1)} ${y.toFixed(1)} `;
      }
      return svgWrap(450, 148, `
        <rect x="18" y="34" width="110" height="72" rx="7" fill="${SUB}" stroke="${C2}" stroke-width="1.8" />
        ${txt(73, 66, 'Pont de diodes', { size: 11.5, col: C2 })}
        ${txt(73, 84, 'E₀ |sin(ωt)|', { size: 11, mono: true })}
        <line x1="128" y1="70" x2="152" y2="70" stroke="${INK}" stroke-width="1.6" marker-end="url(#arr-ink)" />
        ${line(156, 96, 278, 96, MUTED, 1.1)}
        <path d="${rectP}" fill="none" stroke="${C2}" stroke-width="2.1" />
        ${line(156, 68, 278, 68, C1, 1.4, '4,3')}
        ${txt(216, 30, 'Période T’ = T/2 (2f)', { col: C2, size: 11 })}
        ${txt(216, 114, 'a₀ = 2E₀/π ≈ 0,64 E₀', { col: C1, size: 10.5, mono: true })}
        <line x1="282" y1="70" x2="306" y2="70" stroke="${INK}" stroke-width="1.6" marker-end="url(#arr-ink)" />
        <rect x="310" y="34" width="122" height="72" rx="7" fill="${SUB}" stroke="${C1}" stroke-width="1.8" />
        ${txt(371, 64, 'Passe-bas 2nd', { size: 11.5, col: C1 })}
        ${txt(371, 82, 's(t) ≈ a₀ ± 1%', { size: 11, mono: true })}
        ${txt(225, 138, 'Parseval : a₀ + 1er harmonique = 99,1% de la puissance totale', { col: MUTED, size: 10.5 })}
      `);
    },

    /* 34. Planche des 4 gabarits asymptotiques de Bode */
    'bode-summary': () => svgWrap(450, 165, `
      <g transform="translate(10,8)">
        ${txt(52, 12, 'Passe-bas 1er/2nd', { col: C1, size: 10.5 })}
        ${line(8, 34, 98, 34, MUTED, 1)} ${line(52, 22, 52, 118, MUTED, 1, '3,3')}
        <path d="M 10 34 L 52 34 L 94 76" fill="none" stroke="${C1}" stroke-width="2" />
        <path d="M 52 34 L 84 110" fill="none" stroke="${C2}" stroke-width="1.8" stroke-dasharray="4,3" />
        ${txt(78, 60, '−20', { col: C1, size: 9.5, mono: true })}
        ${txt(68, 108, '−40', { col: C2, size: 9.5, mono: true })}
        ${txt(52, 134, 'ω_c', { col: MUTED, size: 10 })}
      </g>
      <g transform="translate(120,8)">
        ${txt(52, 12, 'Passe-haut 1er/2nd', { col: C3, size: 10.5 })}
        ${line(8, 34, 98, 34, MUTED, 1)} ${line(52, 22, 52, 118, MUTED, 1, '3,3')}
        <path d="M 10 76 L 52 34 L 94 34" fill="none" stroke="${C3}" stroke-width="2" />
        <path d="M 20 110 L 52 34" fill="none" stroke="${C2}" stroke-width="1.8" stroke-dasharray="4,3" />
        ${txt(26, 56, '+20', { col: C3, size: 9.5, mono: true })}
        ${txt(34, 108, '+40', { col: C2, size: 9.5, mono: true })}
        ${txt(52, 134, 'ω_c', { col: MUTED, size: 10 })}
      </g>
      <g transform="translate(230,8)">
        ${txt(52, 12, 'Passe-bande 2nd', { col: C2, size: 10.5 })}
        ${line(8, 34, 98, 34, MUTED, 1)} ${line(52, 22, 52, 118, MUTED, 1, '3,3')}
        <path d="M 12 104 L 52 34 L 92 104" fill="none" stroke="${C2}" stroke-width="2" />
        ${txt(20, 66, '+20', { col: C2, size: 9.5, mono: true })}
        ${txt(84, 66, '−20', { col: C2, size: 9.5, mono: true })}
        ${txt(52, 134, 'Δω = ω_c/Q', { col: MUTED, size: 9.5, mono: true })}
      </g>
      <g transform="translate(340,8)">
        ${txt(52, 12, 'Réjecteur (Notch)', { col: C4, size: 10.5 })}
        ${line(8, 34, 98, 34, MUTED, 1)} ${line(52, 22, 52, 118, MUTED, 1, '3,3')}
        <path d="M 10 34 Q 44 36 52 114 Q 60 36 94 34" fill="none" stroke="${C4}" stroke-width="2" />
        ${txt(52, 134, 'Saut φ = +π', { col: C4, size: 9.5, mono: true })}
      </g>
    `),

    /* 35. Réseau Millman en T (E -> R -> A -> C || R) */
    'millman-t-node': () => svgWrap(410, 152, `
      ${vSourceV(58, 38, 122, 'E', 'left')}
      ${resH(58, 198, 38, 'R')}
      ${dot(198, 38, 4, C2)} ${txt(198, 22, 'A (V_A)', { col: C2, size: 12 })}
      ${capV(198, 38, 122, 'C', 'left')}
      ${line(198, 38, 312, 38)}
      ${resV(312, 38, 122, 'R', 'right')}
      ${line(58, 122, 312, 122)}
      ${dot(198, 122)} ${gnd(198, 122)}
    `),

    /* 36. Filtre Réjecteur de bande (Notch 50 Hz) RLC série */
    'notch-rlc': () => svgWrap(410, 172, `
      ${openDot(48, 36)} ${openDot(48, 146)}
      ${vArrowV(38, 138, 44, 'e(t)', 'left', C2)}
      ${resH(48, 220, 36, 'R')}
      ${indV(220, 36, 92, 'L', 'left')}
      ${capV(220, 92, 146, 'C', 'left')}
      ${dot(220, 36)} ${dot(220, 146)}
      ${line(220, 36, 336, 36)} ${line(48, 146, 336, 146)}
      ${openDot(336, 36)} ${openDot(336, 146)}
      ${vArrowV(348, 138, 44, 's(t)', 'right', C4)}
      ${txt(212, 165, 'Sortie aux bornes de (L + C) · s(ω₀) = 0 (réjection totale)', { col: C4, size: 10.5, mono: true })}
    `),

    /* 37. Modèle de l'électron élastiquement lié (Lorentz) */
    'lorentz-atom': () => svgWrap(440, 152, `
      <circle cx="96" cy="78" r="22" fill="${SUB}" stroke="${C2}" stroke-width="2" />
      ${txt(96, 83, '+e', { col: C2, size: 14 })}
      ${txt(96, 118, 'Noyau fixe', { col: MUTED, size: 10.5 })}
      ${springH(118, 246, 78, 7, 8, 'k = mω₀²')}
      <circle cx="264" cy="78" r="16" fill="${C1}" />
      ${txt(264, 83, '−e', { col: '#ffffff', size: 13 })}
      ${txt(264, 114, 'Électron (m)', { col: C1, size: 10.5 })}
      ${vArrowH(288, 378, 52, 'Onde E(t) = E₀ cos(ωt)', 'top', C3)}
      ${vArrowH(244, 198, 126, 'F_e = −e E(t)', 'bottom', C4)}
    `),

    /* 38. Filtrage d'un signal créneau (Entrée -> Filtre -> Sortie) */
    'square-filter-chain': () => svgWrap(450, 140, `
      ${/* Square wave icon */ ''}
      ${line(16, 74, 120, 74, MUTED, 1)}
      <path d="M 20 96 L 20 50 L 45 50 L 45 96 L 70 96 L 70 50 L 95 50 L 95 96 L 116 96" fill="none" stroke="${C2}" stroke-width="2.1" />
      ${txt(68, 34, 'Créneau e(t)', { col: C2, size: 11.5 })}
      ${txt(68, 116, 'f, 3f, 5f… (1/n)', { col: MUTED, size: 10, mono: true })}
      <line x1="126" y1="72" x2="158" y2="72" stroke="${INK}" stroke-width="1.6" marker-end="url(#arr-ink)" />
      <rect x="164" y="42" width="118" height="60" rx="7" fill="${SUB}" stroke="${C1}" stroke-width="2" />
      ${txt(223, 68, 'Filtre H(jω)', { col: C1, size: 12 })}
      ${txt(223, 86, 'PB ou P-Bande', { col: MUTED, size: 10.5 })}
      <line x1="282" y1="72" x2="314" y2="72" stroke="${INK}" stroke-width="1.6" marker-end="url(#arr-ink)" />
      ${line(320, 74, 434, 74, MUTED, 1)}
      <path d="M 324 74 Q 338 40 352 74 T 380 74 T 408 74 T 432 74" fill="none" stroke="${C1}" stroke-width="2.2" />
      ${txt(376, 34, 'Sortie s(t)', { col: C1, size: 11.5 })}
      ${txt(376, 116, 'Sinusoïde / Triangle / DC', { col: MUTED, size: 10 })}
    `),
  };

  window.PhysicsDiagrams = {
    render(id, caption) {
      const fn = DIAGRAMS[id];
      if (!fn) return '';
      return `<figure class="phys-figure">
        <div class="phys-figure-stage">${fn()}</div>
        ${caption ? `<figcaption class="phys-figcaption">${caption}</figcaption>` : ''}
      </figure>`;
    },
    ids: Object.keys(DIAGRAMS),
  };
})();
