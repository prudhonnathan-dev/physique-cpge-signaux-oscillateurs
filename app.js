/* ==========================================================================
   app.js — Moteur de l'Atelier Physique CPGE (Signaux, Oscillateurs & Filtrage)
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'phys-cpge-majorant-v1';

  const CHAPTER_META = [
    { id: '1', short: 'Ch. 1', title: 'Oscillateur harmonique : modélisation & dynamique' },
    { id: '2', short: 'Ch. 2', title: 'Énergétique, moyennes, portrait de phase & amortissement' },
    { id: '3', short: 'Ch. 3', title: 'Dipôles linéaires en RSF, impédances & Fresnel' },
    { id: '4', short: 'Ch. 4', title: 'Théorèmes des réseaux (Millman, Thévenin) & puissance' },
    { id: '5', short: 'Ch. 5', title: 'La résonance en électricité (RLC série & parallèle)' },
    { id: '6', short: 'Ch. 6', title: 'Fonction de transfert, Bode & filtres du 1er ordre' },
    { id: '7', short: 'Ch. 7', title: 'Les 4 filtres canoniques du second ordre' },
    { id: '8', short: 'Ch. 8', title: 'Signaux périodiques, Fourier & filtrage spectral' },
  ];

  const COMPASS_DATA = [
    { clue: 'Ressort vertical ou sur plan incliné', action: 'Chercher d’abord $x_{\\text{eq}}$ par équilibre statique, puis poser $X = x - x_{\\text{eq}}$ : la gravité s’élimine totalement !', avoid: 'Ne pas garder $mg$ dans l’équation différentielle de $X$.' },
    { clue: 'Équation du mouvement sans frottement (pendule, LC, ressort)', action: 'Méthode énergétique ($dE_m/dt = 0$) : plus rapide que le PFD, et justifier la simplification par $\\dot{X}$ par continuité !', avoid: 'Ne pas oublier de justifier la division par $\\dot{X}$.' },
    { clue: 'Prédire la nature d’un filtre sans aucun calcul', action: 'En BF ($\\omega \\to 0$) : bobine = fil, condensateur = ouvert. En HF ($\\omega \\to \\infty$) : bobine = ouvert, condensateur = fil.', avoid: 'Ne jamais se lancer dans le calcul de $\\underline{H}(j\\omega)$ sans connaître la réponse attendue.' },
    { clue: 'Réseau complexe avec plusieurs branches sur un nœud', action: 'Dégainer le théorème de Millman : $\\underline{V}_N = \\dfrac{\\sum \\underline{Y}_k \\underline{V}_k}{\\sum \\underline{Y}_k}$.', avoid: 'Éviter 4 lois des mailles qui multiplient les erreurs de signe.' },
    { clue: 'Deux filtres branchés directement en cascade (sans AO suiveur)', action: 'Attention à l’**effet de charge** ! Recalculer via Millman ou équivalent de Thévenin du 1er étage.', avoid: 'Ne jamais écrire $\\underline{H} = \\underline{H}_1 \\underline{H}_2$ sans vérifier $i_s = 0$.' },
    { clue: 'Deux sources sinusoïdales de pulsations $\\omega_1 \\neq \\omega_2$', action: 'Théorème de superposition : calculer $s_1(t)$ en RSF à $\\omega_1$, repasser en **réel**, faire de même à $\\omega_2$, puis additionner.', avoid: 'Interdit d’additionner des amplitudes complexes de pulsations différentes !' },
    { clue: 'Puissance moyenne en RSF ou adaptation d’impédance', action: 'Utiliser $P = U_{\\text{eff}} I_{\\text{eff}}\\cos\\varphi = \\frac{1}{2}\\operatorname{Re}(\\underline{U}\\underline{I}^*) = R I_{\\text{eff}}^2$. Adaptation : $\\underline{Z}_u = \\underline{Z}_g^*$.', avoid: 'Ne jamais écrire $P = \\operatorname{Re}(\\underline{U}\\underline{I})$ ni confondre $U_m$ et $U_{\\text{eff}}$.' },
    { clue: 'Maximiser un module $|\\underline{H}(x)|$ (résonance $U_C, U_L$)', action: 'Minimiser le **carré du dénominateur** en posant $u = x^2$ (ou exploiter la symétrie $U_L(x) = U_C(1/x)$).', avoid: 'Ne jamais dériver une racine carrée.' },
    { clue: 'Signal créneau / triangle / redressé en entrée d’un filtre', action: 'Appliquer les **symétries de Fourier** (paire/impaire/demi-onde), puis multiplier chaque harmonique par $H(n\\omega)$ et déphaser de $\\varphi(n\\omega)$.', avoid: 'Ne pas intégrer $a_n$ et $b_n$ avant d’avoir testé parité et demi-onde !' },
    { clue: 'Oscillateurs couplés (2 masses ou 2 circuits LC)', action: 'Former les **coordonnées normales** $u = x_1 + x_2$ (mode symétrique) et $v = x_1 - x_2$ (mode antisymétrique) pour découpler !', avoid: 'Ne pas chercher une équation d’ordre 4 si la symétrie découple en deux ordres 2.' },
  ];

  const FLASHCARDS = [
    { cat: 'Oscillateur', q: 'Un ressort vertical de raideur $k$ et masse $m$ a-t-il une période différente du même ressort horizontal ?', a: '**NON !** La gravité ne fait que décaler la position d’équilibre de $\\Delta\\ell_{\\text{eq}} = \\frac{mg}{k}$. Autour de l’équilibre, $\\ddot{X} + \\frac{k}{m}X = 0$, donc même pulsation $\\omega_0 = \\sqrt{k/m}$ !' },
    { cat: 'Piège classique', q: 'Comment trouver sans erreur la phase $\\varphi$ de $X(t) = X_m\\cos(\\omega_0 t + \\varphi)$ à partir de $X(0) = X_0$ et $\\dot{X}(0) = v_0$ ?', a: 'On a $\\cos\\varphi = \\dfrac{X_0}{X_m}$ et **$\\sin\\varphi = -\\dfrac{v_0}{X_m \\omega_0}$** (attention au signe moins !). Il faut toujours les deux signes pour déterminer le quadrant.' },
    { cat: 'Oscillogramme', q: 'Sur un oscilloscope, le sommet de $u_2$ arrive $\\tau$ **avant** celui de $u_1$ (période $T$). Quel est le signe de $\\Delta\\varphi = \\varphi_2 - \\varphi_1$ ?', a: '$u_2$ passe par son maximum **en premier** $\\implies u_2$ est en **avance** sur $u_1$ $\\implies \\Delta\\varphi = +2\\pi\\dfrac{\\tau}{T} > 0$.' },
    { cat: 'Énergétique', q: 'Que dit le théorème d’équipartition de l’énergie pour un oscillateur harmonique, et à quelle pulsation oscillent $E_c(t)$ et $E_p(t)$ ?', a: '$\\langle E_c \\rangle = \\langle E_p \\rangle = \\dfrac{1}{2} E_m = \\dfrac{1}{4}kX_m^2$ (car $\\langle \\cos^2 \\rangle = \\langle \\sin^2 \\rangle = 1/2$). Et $E_c(t), E_p(t)$ oscillent à la **pulsation double $2\\omega_0$** !' },
    { cat: 'Portrait de phase', q: 'Quelle est la forme et le **sens de parcours** de la trajectoire de phase $(X, \\dot{X}/\\omega_0)$ d’un oscillateur harmonique ?', a: 'C’est un **cercle** de rayon $X_m$ (une ellipse dans $(X, \\dot{X})$), parcouru **toujours dans le sens horaire** (car quand $\\dot{X} > 0$, $X$ augmente donc le point va vers la droite !).' },
    { cat: 'Amortissement', q: 'Quels sont les 3 régimes libres de $\\ddot{X} + \\frac{\\omega_0}{Q}\\dot{X} + \\omega_0^2 X = 0$ selon $Q$ (ou $\\sigma = \\frac{1}{2Q}$) ?', a: '$Q > 1/2$ ($\\sigma < 1$) : **pseudo-périodique** (spirale horaire) ; $Q = 1/2$ ($\\sigma = 1$) : **critique** (retour le plus rapide sans oscillation) ; $Q < 1/2$ ($\\sigma > 1$) : **apériodique**.' },
    { cat: 'RSF & Impédances', q: 'Comportement limite en BF ($\\omega \\to 0$) et HF ($\\omega \\to \\infty$) d’une bobine $L$ et d’un condensateur $C$ ?', a: '**Bobine $L$** ($jL\\omega$) : **fil** en BF, **ouvert** en HF. **Condensateur $C$** ($1/(jC\\omega)$) : **ouvert** en BF, **fil** en HF.' },
    { cat: 'Fresnel', q: 'Quelle grandeur choisit-on comme origine des phases (axe horizontal) sur un diagramme de Fresnel **série** vs **parallèle** ?', a: 'En **série** : le **courant $\\underline{I}$** (commun à tous les dipôles). En **parallèle** : la **tension $\\underline{E}$** (commune à toutes les branches).' },
    { cat: 'Puissance RSF', q: 'Donner l’expression de la puissance moyenne active $P$ en RSF et la condition d’**adaptation d’impédance**.', a: '$P = U_{\\text{eff}} I_{\\text{eff}}\\cos\\varphi = \\frac{1}{2}\\operatorname{Re}(\\underline{U}\\underline{I}^*) = R I_{\\text{eff}}^2$. Puissance reçue maximale pour **$\\underline{Z}_u = \\underline{Z}_g^*$** (rendement $50\\,\\%$).' },
    { cat: 'Piège fatal', q: 'Pourquoi n’a-t-on pas le droit d’additionner les amplitudes complexes de deux sources de pulsations $\\omega_1 \\neq \\omega_2$ ?', a: 'Car le facteur temporel $e^{j\\omega t}$ qu’on simplifie est différent pour les deux sources ! Il faut résoudre séparément en RSF, repasser en **réel**, puis sommer $s_1(t) + s_2(t)$.' },
    { cat: 'Résonance', q: 'Dans un RLC série, donner la pulsation de résonance et la bande passante à $-3\\text{ dB}$ de l’**intensité $I(\\omega)$**.', a: 'Résonance **toujours** à $\\omega_r = \\omega_0 = 1/\\sqrt{LC}$ (pour tout $Q > 0$), $I_{\\max} = E/R$, bande passante exacte **$\\Delta\\omega = \\omega_2 - \\omega_1 = \\dfrac{\\omega_0}{Q}$**, et $\\omega_1 \\omega_2 = \\omega_0^2$.' },
    { cat: 'Résonance de charge', q: 'Condition d’existence et pulsation de résonance de la tension **$U_C(\\omega)$** dans un RLC série ?', a: 'Existe **uniquement si $Q > \\dfrac{1}{\\sqrt{2}}$** (soit $R < \\sqrt{2L/C}$), à **$\\omega_{r,C} = \\omega_0\\sqrt{1 - \\dfrac{1}{2Q^2}} < \\omega_0$**, avec surtension $U_{C,\\max} \\approx Q E$ pour $Q \\gg 1$ !' },
    { cat: 'Symétrie Centrale', q: 'Comment relier les courbes de résonance $U_L(x)$ et $U_C(x)$ dans un RLC série ?', a: '$U_L(x) = U_C(1/x)$ ! Donc résonance pour $Q > 1/\\sqrt{2}$, à $\\omega_{r,L} = \\dfrac{\\omega_0}{\\sqrt{1 - \\frac{1}{2Q^2}}} > \\omega_0$, avec $\\omega_{r,C}\\cdot\\omega_{r,L} = \\omega_0^2$ et $U_{L,\\max} = U_{C,\\max}$.' },
    { cat: 'Dualité', q: 'Comparer les formules du facteur de qualité $Q$ pour un RLC **série** et un RLC **parallèle**.', a: 'Série : **$Q_s = \\dfrac{1}{R}\\sqrt{\\dfrac{L}{C}}$** (grand $Q$ = petit $R$). Parallèle : **$Q_p = R\\sqrt{\\dfrac{C}{L}}$** (grand $Q$ = grand $R$).' },
    { cat: 'Bode', q: 'Que valent $G_{\\text{dB}}$ pour $H = 1$, $H = 1/\\sqrt{2}$, $H = 2$ et $H = 10$ ? Quelle base de logarithme utilise-t-on ?', a: 'Toujours **$\\log_{10}$** ($G_{\\text{dB}} = 20\\log_{10} H$) : $1 \\leftrightarrow 0\\text{ dB}$, $1/\\sqrt{2} \\leftrightarrow -3\\text{ dB}$, $2 \\leftrightarrow +6\\text{ dB}$, $10 \\leftrightarrow +20\\text{ dB}$.' },
    { cat: 'Filtres 1er ordre', q: 'Dans quelle zone fréquentielle un passe-bas 1er ordre est-il **intégrateur**, et un passe-haut 1er ordre est-il **dérivateur** ?', a: 'Passe-bas en **HF** ($\\omega \\gg \\omega_c$, zone $-20\\text{ dB/déc}$) : $\\underline{s} \\approx \\frac{\\omega_c}{j\\omega}\\underline{e} \\implies$ **intégrateur**. Passe-haut en **BF** ($\\omega \\ll \\omega_c$, zone $+20\\text{ dB/déc}$) : $\\underline{s} \\approx \\frac{j\\omega}{\\omega_c}\\underline{e} \\implies$ **dérivateur**.' },
    { cat: 'Filtre 2nd ordre', q: 'Que se passe-t-il pour un passe-bas du 2nd ordre lorsque $\\sigma > 1$ ($Q < 1/2$) ?', a: 'Il se **factorise en produit de deux passe-bas du 1er ordre** de pulsations $\\omega_1 = \\omega_c(\\sigma - \\sqrt{\\sigma^2 - 1})$ et $\\omega_2 = \\omega_c(\\sigma + \\sqrt{\\sigma^2 - 1})$ (avec $\\omega_1\\omega_2 = \\omega_c^2$) !' },
    { cat: 'Réjecteur (Notch)', q: 'Que fait la phase $\\varphi(\\omega)$ d’un filtre réjecteur de bande $\\dfrac{1 - x^2}{1 - x^2 + jx/Q}$ au passage par $\\omega = \\omega_c$ ?', a: 'Elle subit une **discontinuité brutale de $+\\pi$** : elle tend vers $-\\frac{\\pi}{2}$ en $x \\to 1^-$ et repart à $+\\frac{\\pi}{2}$ en $x \\to 1^+$ (car $\\underline{H}$ passe par $0$ et change de signe !).' },
    { cat: 'Effet de charge', q: 'Si l’on met deux cellules $RC$ identiques directement en cascade (sans AO suiveur), obtient-on $\\underline{H} = \\underline{H}_1^2$ ?', a: '**NON !** L’effet de charge donne $\\underline{H}(j\\omega) = \\dfrac{1}{1 + 3jRC\\omega - (RC\\omega)^2}$ ($\\sigma = 3/2 > 1$, factorisé par le nombre d’or !) au lieu de $1 + 2jRC\\omega - (RC\\omega)^2$.' },
    { cat: 'Fourier', q: 'Quels coefficients de Fourier s’annulent si $e(t)$ est paire, impaire, ou antisymétrique demi-onde ($e(t + T/2) = -e(t)$) ?', a: 'Paire $\\implies b_n = 0$. Impaire $\\implies a_0 = a_n = 0$. Demi-onde $e(t+T/2) = -e(t) \\implies$ **tous les harmoniques pairs sont nuls** ($a_{2p} = b_{2p} = 0$, ex. créneau et triangle centrés !).' },
    { cat: 'Parseval', q: 'Énoncer la relation de Parseval reliant valeur efficace $e_{\\text{eff}}$ et coefficients de Fourier $(a_0, a_n, b_n)$.', a: '$$e_{\\text{eff}}^2 = \\langle e(t)^2 \\rangle = a_0^2 + \\frac{1}{2}\\sum_{n=1}^{\\infty} (a_n^2 + b_n^2).$$ La puissance totale est la somme des puissances de chaque harmonique.' },
    { cat: 'Culture X-ENS', q: 'Dans un oscillateur avec frottement solide de Coulomb, comment décroît l’amplitude et où s’arrête la masse ?', a: 'L’amplitude décroît **linéairement** de $2 x_s$ par demi-période ($x_s = fmg/k$), la période reste **inchangée** ($T_0$), et la masse s’arrête en un **temps fini** dans la zone d’adhérence $[-x_s, +x_s]$ !' },
  ];

  // --- Progress Persistence ---
  function loadProgress() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        doneChapters: new Set(raw.doneChapters || []),
        solvedExos: new Set(raw.solvedExos || []),
        knownCards: new Set(raw.knownCards || []),
      };
    } catch {
      return { doneChapters: new Set(), solvedExos: new Set(), knownCards: new Set() };
    }
  }

  const progress = loadProgress();

  function saveProgress() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      doneChapters: Array.from(progress.doneChapters),
      solvedExos: Array.from(progress.solvedExos),
      knownCards: Array.from(progress.knownCards),
    }));
    updateProgressUI();
  }

  function getRank(pct) {
    if (pct >= 90) return 'Niveau X-ENS · Majorant';
    if (pct >= 65) return 'Niveau Mines-Ponts / Centrale';
    if (pct >= 40) return 'Classiques maîtrisés';
    if (pct >= 18) return 'Solide en DS & CCINP';
    return 'Fondations en cours';
  }

  function updateProgressUI() {
    const chCount = progress.doneChapters.size;
    const exCount = progress.solvedExos.size;
    const total = CHAPTER_META.length + 30;
    const done = chCount + exCount;
    const pct = Math.round((done / total) * 100);

    const chip = document.getElementById('header-progress');
    if (chip) chip.textContent = `${done}/${total} · ${pct}%`;

    const fill = document.getElementById('home-prog-fill');
    if (fill) fill.style.width = `${pct}%`;

    const rankEl = document.getElementById('home-rank');
    if (rankEl) rankEl.textContent = getRank(pct);

    const stCh = document.getElementById('stat-chapters');
    if (stCh) stCh.textContent = `${chCount} / ${CHAPTER_META.length}`;

    const stEx = document.getElementById('stat-exos');
    if (stEx) stEx.textContent = `${exCount} / 30`;

    const stFc = document.getElementById('stat-cards');
    if (stFc) stFc.textContent = `${progress.knownCards.size} / ${FLASHCARDS.length}`;

    document.querySelectorAll('.chapter-pill-card').forEach(card => {
      card.classList.toggle('done', progress.doneChapters.has(card.dataset.chap));
    });
    document.querySelectorAll('.chap-chip[data-chap]').forEach(chipBtn => {
      chipBtn.classList.toggle('done', progress.doneChapters.has(chipBtn.dataset.chap));
    });
  }

  // --- Bulletproof Markdown + KaTeX + SVG Diagrams Renderer ---
  function renderMd(md) {
    const blocks = [], inlines = [], codes = [], diagrams = [];
    let safe = md.replace(/^:::diagram\[([a-z0-9-]+)(?:\|([^\]]+))?\]:::\s*$/gm, (_, id, cap) => {
      diagrams.push({ id, cap: cap || '' });
      return `\n\n@@DIAGRAM_${diagrams.length - 1}@@\n\n`;
    });
    safe = safe.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
      blocks.push(tex.replace(/^\s*>\s?/gm, '').trim());
      return `@@MATHBLOCK_${blocks.length - 1}@@`;
    });
    safe = safe.replace(/`[^`\n]+`/g, (m) => {
      codes.push(m);
      return `@@CODE_${codes.length - 1}@@`;
    });
    safe = safe.replace(/(^|[^\\])\$([^\n$]+?)\$/g, (full, pre, tex) => {
      inlines.push(tex);
      return `${pre}@@MATHINLINE_${inlines.length - 1}@@`;
    });
    safe = safe.replace(/@@CODE_(\d+)@@/g, (_, i) => codes[Number(i)]);

    marked.setOptions({ gfm: true, breaks: false });
    let html = marked.parse(safe);

    html = html.replace(/<p>\s*@@DIAGRAM_(\d+)@@\s*<\/p>|@@DIAGRAM_(\d+)@@/g, (_, i1, i2) => {
      const d = diagrams[Number(i1 !== undefined ? i1 : i2)];
      return window.PhysicsDiagrams ? window.PhysicsDiagrams.render(d.id, d.cap) : '';
    });
    html = html.replace(/<p>\s*@@MATHBLOCK_(\d+)@@\s*<\/p>|@@MATHBLOCK_(\d+)@@/g, (_, i1, i2) => {
      const tex = blocks[Number(i1 !== undefined ? i1 : i2)];
      return katex.renderToString(tex, { displayMode: true, throwOnError: false });
    });
    html = html.replace(/@@MATHINLINE_(\d+)@@/g, (_, i) => {
      return katex.renderToString(inlines[Number(i)], { displayMode: false, throwOnError: false });
    });
    return html;
  }

  function renderInlineTex(str) {
    let out = str.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) =>
      katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false })
    );
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    out = out.replace(/(^|[^\\])\$([^\n$]+?)\$/g, (_, pre, tex) =>
      pre + katex.renderToString(tex, { displayMode: false, throwOnError: false })
    );
    return out;
  }

  function slugify(str) {
    return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function enhanceProse(container, defaultOpen) {
    const alertMeta = {
      NOTE: { cls: 'note', label: 'Note physique' },
      TIP: { cls: 'tip', label: 'Réflexe de majorant' },
      IMPORTANT: { cls: 'important', label: 'Essentiel concours' },
      WARNING: { cls: 'warning', label: 'Attention — Piège classique' },
      CAUTION: { cls: 'caution', label: 'Alerte rouge — Interdiction absolue' },
    };

    container.querySelectorAll('blockquote').forEach(bq => {
      const firstP = bq.querySelector('p');
      if (!firstP) return;
      const html = firstP.innerHTML.trim();
      const m = html.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:<br\s*\/?>|\n)?([\s\S]*)$/i);
      if (m) {
        const info = alertMeta[m[1].toUpperCase()];
        const div = document.createElement('div');
        div.className = `callout ${info.cls}`;
        const title = document.createElement('div');
        title.className = 'callout-title';
        title.textContent = info.label;
        div.appendChild(title);
        firstP.innerHTML = m[2];
        if (!firstP.textContent.trim() && !firstP.querySelector('*')) firstP.remove();
        while (bq.firstChild) div.appendChild(bq.firstChild);
        bq.replaceWith(div);
        return;
      }
      if (firstP.textContent.trim().startsWith('Indice de déblocage')) {
        const det = document.createElement('details');
        det.className = 'hint-drawer';
        const sum = document.createElement('summary');
        sum.textContent = 'Voir l’indice de déblocage (après 5–10 min de recherche)';
        const body = document.createElement('div');
        body.className = 'drawer-body';
        while (bq.firstChild) body.appendChild(bq.firstChild);
        det.appendChild(sum);
        det.appendChild(body);
        bq.replaceWith(det);
      }
    });

    Array.from(container.querySelectorAll('h4, h5')).forEach(h => {
      if (!/correction remarquable/i.test(h.textContent)) return;
      const lvl = Number(h.tagName[1]);
      const det = document.createElement('details');
      det.className = 'correction-drawer';
      det.open = !!defaultOpen;
      const sum = document.createElement('summary');
      sum.textContent = h.textContent.trim();
      const body = document.createElement('div');
      body.className = 'drawer-body';
      let cur = h.nextElementSibling;
      while (cur) {
        const tag = cur.tagName;
        if (tag === 'HR' || (/^H[1-6]$/.test(tag) && Number(tag[1]) <= lvl)) break;
        const next = cur.nextElementSibling;
        body.appendChild(cur);
        cur = next;
      }
      det.appendChild(sum);
      det.appendChild(body);
      h.replaceWith(det);
    });

    Array.from(container.querySelectorAll('h3, h4')).forEach(h => {
      if (!/^Petit Exercice/i.test(h.textContent.trim())) return;
      const hLevel = Number(h.tagName[1]);
      const box = document.createElement('div');
      box.className = 'mini-exo-block';
      h.parentNode.insertBefore(box, h);
      box.appendChild(h);
      let cur = box.nextElementSibling;
      while (cur) {
        const tag = cur.tagName;
        if (tag === 'HR' || (/^H[1-6]$/.test(tag) && Number(tag[1]) <= hLevel)) break;
        const next = cur.nextElementSibling;
        box.appendChild(cur);
        cur = next;
      }
    });
  }

  // --- Course Loader & Chapter Renderer ---
  let courseChapters = null;
  let activeCourseFilter = 'all';
  let courseDrawersOpen = false;

  function ensureCourseLoaded() {
    if (courseChapters) return courseChapters;
    const raw = (window.SITE_CONTENT && window.SITE_CONTENT.courseMd) || '';
    if (!raw) throw new Error('Contenu du cours introuvable dans content.js');
    const parts = raw.split(/(?=^# [1-8]\. )/m);
    const intro = parts[0] || '';
    const map = {};
    parts.slice(1).forEach(chunk => {
      const m = chunk.match(/^# ([1-8])\. /);
      if (m) map[m[1]] = chunk;
    });
    courseChapters = { intro, map, full: raw };
    return courseChapters;
  }

  function renderCourseView(filterId) {
    if (filterId !== undefined) activeCourseFilter = String(filterId);
    const sheet = document.getElementById('course-sheet');
    document.querySelectorAll('.chap-chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.chap === activeCourseFilter);
    });

    try {
      const data = ensureCourseLoaded();
      const mdToRender = activeCourseFilter === 'all' ? data.full : (data.map[activeCourseFilter] || data.full);
      sheet.innerHTML = `<article class="prose">${renderMd(mdToRender)}</article>`;
      enhanceProse(sheet, courseDrawersOpen);

      if (activeCourseFilter !== 'all') {
        const idx = CHAPTER_META.findIndex(c => c.id === activeCourseFilter);
        const isDone = progress.doneChapters.has(activeCourseFilter);
        const nextChap = CHAPTER_META[idx + 1];
        const prevChap = CHAPTER_META[idx - 1];

        const footer = document.createElement('div');
        footer.className = 'chapter-footer';
        footer.innerHTML = `
          <button id="chap-mastery-btn" class="mastery-btn ${isDone ? 'done' : ''}">
            ${isDone ? '✓ Chapitre ' + activeCourseFilter + ' maîtrisé' : 'Marquer le Chapitre ' + activeCourseFilter + ' comme maîtrisé'}
          </button>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
            ${prevChap ? `<button class="btn-secondary" id="btn-prev-chap" style="padding:0.55rem 1rem;font-size:0.84rem">← Ch. ${prevChap.id}</button>` : ''}
            ${nextChap ? `<button class="btn-primary" id="btn-next-chap" style="padding:0.55rem 1.05rem;font-size:0.84rem">Chapitre ${nextChap.id} →</button>` : `<button class="btn-primary" id="btn-go-exos" style="padding:0.55rem 1.05rem;font-size:0.84rem">Passer aux 30 Exos Concours →</button>`}
          </div>`;
        sheet.appendChild(footer);

        document.getElementById('chap-mastery-btn').onclick = function () {
          if (progress.doneChapters.has(activeCourseFilter)) progress.doneChapters.delete(activeCourseFilter);
          else progress.doneChapters.add(activeCourseFilter);
          saveProgress();
          const d = progress.doneChapters.has(activeCourseFilter);
          this.classList.toggle('done', d);
          this.textContent = d ? `✓ Chapitre ${activeCourseFilter} maîtrisé` : `Marquer le Chapitre ${activeCourseFilter} comme maîtrisé`;
          buildCourseTOC();
        };
        const bp = document.getElementById('btn-prev-chap');
        if (bp) bp.onclick = () => { renderCourseView(prevChap.id); window.scrollTo({ top: 0, behavior: 'smooth' }); };
        const bn = document.getElementById('btn-next-chap');
        if (bn) bn.onclick = () => { renderCourseView(nextChap.id); window.scrollTo({ top: 0, behavior: 'smooth' }); };
        const bg = document.getElementById('btn-go-exos');
        if (bg) bg.onclick = () => navigate('exercices');
      } else {
        sheet.querySelectorAll('h1').forEach(h1 => {
          const m = h1.textContent.match(/^([1-8])\.\s/);
          if (!m) return;
          const cid = m[1];
          const btn = document.createElement('button');
          const syncBtn = () => {
            const d = progress.doneChapters.has(cid);
            btn.className = `mastery-btn ${d ? 'done' : ''}`;
            btn.style.cssText = 'padding:0.3rem 0.7rem;font-size:0.75rem;margin-left:0.75rem;vertical-align:middle;';
            btn.textContent = d ? '✓ Maîtrisé' : 'Marquer maîtrisé';
          };
          syncBtn();
          btn.onclick = () => {
            if (progress.doneChapters.has(cid)) progress.doneChapters.delete(cid);
            else progress.doneChapters.add(cid);
            saveProgress();
            syncBtn();
            buildCourseTOC();
          };
          h1.appendChild(btn);
        });
      }
      buildCourseTOC();
    } catch (err) {
      sheet.innerHTML = `<div class="callout caution"><div class="callout-title">Erreur</div><p>${err.message}</p></div>`;
    }
  }

  function buildCourseTOC() {
    const sheet = document.getElementById('course-sheet');
    const tocEl = document.getElementById('course-toc-list');
    const query = (document.getElementById('toc-search').value || '').trim().toLowerCase();
    tocEl.innerHTML = '';
    const used = {};
    sheet.querySelectorAll('h1, h2').forEach(h => {
      if (h.closest('details')) return;
      const clone = h.cloneNode(true);
      clone.querySelectorAll('button').forEach(b => b.remove());
      const label = clone.textContent.trim();
      let id = slugify(label);
      if (used[id]) { used[id]++; id += '-' + used[id]; } else { used[id] = 1; }
      h.id = id;
      if (query && !label.toLowerCase().includes(query)) return;

      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#' + id;
      a.className = `toc-link lvl-${h.tagName[1]}`;
      const cm = label.match(/^([1-8])\.\s/);
      const isDone = cm && progress.doneChapters.has(cm[1]);
      a.innerHTML = `<span>${label}</span>${isDone ? '<span class="toc-check">✓</span>' : ''}`;
      li.appendChild(a);
      tocEl.appendChild(li);
    });
  }

  // --- Exercises Loader & Renderer (30 Concours Problems) ---
  let parsedExos = null;
  let activeLevelFilter = 'all';
  let activeStatusFilter = 'all';
  let exoDrawersOpen = false;

  function ensureExosLoaded() {
    if (parsedExos) return parsedExos;
    const raw = (window.SITE_CONTENT && window.SITE_CONTENT.exercisesMd) || '';
    if (!raw) throw new Error('Contenu des exercices introuvable dans content.js');

    const partSplit = raw.split(/^# Partie II — /m);
    const manifestoMd = (partSplit[0] || '').replace(/^# De Minorant à Majorant[^\n]*\n+---\n+/m, '').trim();
    const part2 = partSplit[1] || '';

    const levelChunks = part2.split(/(?=^## NIVEAU \d)/m).filter(c => /^## NIVEAU \d/.test(c));
    const levels = levelChunks.map(chunk => {
      const lines = chunk.split('\n');
      const headerLine = lines[0].replace(/^##\s*/, '').trim();
      const numMatch = headerLine.match(/NIVEAU (\d)/);
      const num = numMatch ? Number(numMatch[1]) : 1;
      const subLine = (lines[1] || '').trim().replace(/^\*|\*$/g, '');

      const exChunks = chunk.split(/(?=^### Exercice \d\.\d)/m).filter(c => /^### Exercice \d\.\d/.test(c));
      const exercises = exChunks.map(ec => {
        const firstNL = ec.indexOf('\n');
        const headRaw = firstNL > -1 ? ec.slice(0, firstNL) : ec;
        const bodyMd = firstNL > -1 ? ec.slice(firstNL + 1).replace(/\n---\s*$/, '').trim() : '';
        const idM = headRaw.match(/Exercice (\d\.\d)/);
        const id = idM ? idM[1] : '0.0';
        const tagM = headRaw.match(/`\[Niveau \d\s*·\s*([^\]]+)\]`/);
        const concoursTag = tagM ? tagM[1].trim() : '';
        const titleMd = headRaw
          .replace(/^###\s*Exercice \d\.\d\s*—\s*/, '')
          .replace(/`\[[^\]]+\]`\s*$/, '')
          .trim();
        return { id, level: num, concoursTag, titleMd, bodyMd };
      });
      return { num, title: headerLine, subtitle: subLine, exercises };
    });

    parsedExos = { manifestoMd, levels };
    return parsedExos;
  }

  function renderExosView() {
    const container = document.getElementById('exo-content');
    document.querySelectorAll('.level-pill[data-level]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.level === activeLevelFilter);
    });
    document.querySelectorAll('.level-pill[data-status]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.status === activeStatusFilter);
    });

    try {
      const data = ensureExosLoaded();
      container.innerHTML = '';

      if (activeLevelFilter === 'manifesto') {
        const sheet = document.createElement('div');
        sheet.className = 'reading-sheet';
        sheet.innerHTML = `<article class="prose">${renderMd(data.manifestoMd)}</article>`;
        enhanceProse(sheet, exoDrawersOpen);
        container.appendChild(sheet);
        return;
      }

      const targetLevels = activeLevelFilter === 'all'
        ? data.levels
        : data.levels.filter(l => String(l.num) === activeLevelFilter);

      let shown = 0;
      targetLevels.forEach(lvl => {
        const matching = lvl.exercises.filter(ex => {
          const solved = progress.solvedExos.has(ex.id);
          if (activeStatusFilter === 'todo') return !solved;
          if (activeStatusFilter === 'done') return solved;
          return true;
        });
        if (!matching.length) return;

        const banner = document.createElement('div');
        banner.className = 'level-banner';
        banner.innerHTML = `<h2>${lvl.title}</h2><p>${lvl.subtitle}</p>`;
        container.appendChild(banner);

        matching.forEach(ex => {
          shown++;
          const isSolved = progress.solvedExos.has(ex.id);
          const card = document.createElement('article');
          card.className = `exo-card ${isSolved ? 'solved' : ''}`;
          card.innerHTML = `
            <div class="exo-card-head">
              <div>
                <div class="exo-meta-line">
                  <span class="level-tag l${ex.level}">Niveau ${ex.level}</span>
                  ${ex.concoursTag ? `<span class="concours-tag">${ex.concoursTag}</span>` : ''}
                  <span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--ink-muted)">Exercice ${ex.id}</span>
                </div>
                <h3 class="exo-card-title">${renderInlineTex(ex.titleMd)}</h3>
              </div>
              <button class="solve-toggle ${isSolved ? 'solved' : ''}" data-ex="${ex.id}">
                ${isSolved ? '✓ Réussi' : 'Marquer réussi'}
              </button>
            </div>
            <div class="prose exo-body">${renderMd(ex.bodyMd)}</div>`;
          enhanceProse(card.querySelector('.exo-body'), exoDrawersOpen);

          card.querySelector('.solve-toggle').onclick = function () {
            if (progress.solvedExos.has(ex.id)) progress.solvedExos.delete(ex.id);
            else progress.solvedExos.add(ex.id);
            saveProgress();
            const now = progress.solvedExos.has(ex.id);
            card.classList.toggle('solved', now);
            this.classList.toggle('solved', now);
            this.textContent = now ? '✓ Réussi' : 'Marquer réussi';
          };
          container.appendChild(card);
        });
      });

      if (shown === 0) {
        container.innerHTML = `<div class="reading-sheet" style="text-align:center;padding:2.5rem"><p style="color:var(--ink-muted);margin:0">Aucun exercice pour ce filtre. Essaie « Tous » !</p></div>`;
      }
    } catch (err) {
      container.innerHTML = `<div class="callout caution"><div class="callout-title">Erreur</div><p>${err.message}</p></div>`;
    }
  }

  // --- Colle Flashcards & Boussole ---
  let cardIndex = 0;
  let cardRevealed = false;

  function renderFlashcard() {
    const fc = FLASHCARDS[cardIndex];
    const isKnown = progress.knownCards.has(cardIndex);
    document.getElementById('flash-cat').textContent = fc.cat;
    document.getElementById('flash-counter').textContent = `Carte ${cardIndex + 1} / ${FLASHCARDS.length} · ${progress.knownCards.size} maîtrisées`;
    document.getElementById('flash-question').innerHTML = renderInlineTex(fc.q);
    const ansEl = document.getElementById('flash-answer');
    ansEl.innerHTML = renderInlineTex(fc.a);
    ansEl.classList.toggle('hidden', !cardRevealed);
    document.getElementById('flash-hint-click').textContent = cardRevealed ? 'Réponse affichée' : 'Clique sur la carte pour révéler la réponse du colleur';
    const btnK = document.getElementById('btn-card-known');
    btnK.classList.toggle('done', isKnown);
    btnK.textContent = isKnown ? '✓ Maîtrisée' : 'Je la connais ✓';
  }

  function renderCompass(query) {
    const listEl = document.getElementById('compass-list');
    const q = (query || '').trim().toLowerCase();
    const items = COMPASS_DATA.filter(it => !q || (it.clue + ' ' + it.action + ' ' + it.avoid).toLowerCase().includes(q));
    if (!items.length) {
      listEl.innerHTML = '<p style="font-size:0.86rem;color:var(--ink-muted)">Aucun indice trouvé. Essaie « Millman », « Fourier », « cascade », « ressort », « puissance »…</p>';
      return;
    }
    listEl.innerHTML = items.map(it => `
      <div class="compass-item">
        <div class="compass-clue">${renderInlineTex(it.clue)}</div>
        <div class="compass-action">→ ${renderInlineTex(it.action)}</div>
        <div class="compass-avoid">${renderInlineTex(it.avoid)}</div>
      </div>`).join('');
  }

  // --- Animated Hero Oscilloscope Canvas (Beats / Lissajous / Damped Phase Spiral) ---
  let heroMode = 0;
  let heroT = 0;
  let heroAnimId = null;

  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const lbl = document.getElementById('hero-mode-label');
    const modeNames = ['Battements · 2 modes couplés', 'Lissajous · Δφ évolutif', 'Portrait de phase · Spirale'];

    canvas.addEventListener('click', () => {
      heroMode = (heroMode + 1) % 3;
      if (lbl) lbl.textContent = modeNames[heroMode];
    });

    function drawHero() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        const dpr = window.devicePixelRatio || 1;
        if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
          canvas.width = Math.round(rect.width * dpr);
          canvas.height = Math.round(rect.height * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const w = rect.width, h = rect.height, cx = w / 2, cy = h / 2;
        const cs = getComputedStyle(document.documentElement);
        const c1 = (cs.getPropertyValue('--chart-1') || '#126d5b').trim();
        const c2 = (cs.getPropertyValue('--chart-2') || '#c14c1a').trim();
        const hairline = (cs.getPropertyValue('--hairline') || '#d4dfda').trim();

        ctx.clearRect(0, 0, w, h);

        // Subtle oscilloscope axes
        ctx.strokeStyle = hairline; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(12, cy); ctx.lineTo(w - 12, cy); ctx.moveTo(cx, 12); ctx.lineTo(cx, h - 12); ctx.stroke();

        if (heroMode === 0) {
          // Coupled beats waveform + slow envelope
          const pad = 16, amp = h * 0.36;
          ctx.strokeStyle = c2; ctx.globalAlpha = 0.4; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4;
          for (const sgn of [1, -1]) {
            ctx.beginPath();
            for (let i = 0; i <= 180; i++) {
              const u = (i / 180) * 4 * Math.PI;
              const env = Math.cos(0.5 * u - heroT * 0.5);
              const px = pad + (i / 180) * (w - 2 * pad), py = cy - sgn * env * amp;
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
          ctx.setLineDash([]); ctx.globalAlpha = 1;
          ctx.strokeStyle = c1; ctx.lineWidth = 2.3;
          ctx.beginPath();
          for (let i = 0; i <= 260; i++) {
            const u = (i / 260) * 4 * Math.PI;
            const val = Math.cos(0.5 * u - heroT * 0.5) * Math.cos(5.5 * u - heroT * 2.2);
            const px = pad + (i / 260) * (w - 2 * pad), py = cy - val * amp;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        } else if (heroMode === 1) {
          // Lissajous phase curve (3:2 ratio with slowly drifting phase)
          const rx = w * 0.38, ry = h * 0.38;
          ctx.strokeStyle = c1; ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let i = 0; i <= 320; i++) {
            const th = (i / 320) * 2 * Math.PI;
            const px = cx + rx * Math.sin(3 * th + heroT * 0.45);
            const py = cy - ry * Math.sin(2 * th);
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
          const dotTh = (heroT * 0.9) % (2 * Math.PI);
          ctx.fillStyle = c2;
          ctx.beginPath();
          ctx.arc(cx + rx * Math.sin(3 * dotTh + heroT * 0.45), cy - ry * Math.sin(2 * dotTh), 5.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Damped phase portrait spiral
          const R = Math.min(w, h) * 0.4;
          ctx.strokeStyle = c1; ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= 360; i++) {
            const t = (i / 360) * 22;
            const env = Math.exp(-0.11 * t);
            const px = cx + env * Math.cos(t) * R;
            const py = cy + env * Math.sin(t) * R; // clockwise!
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
          const tDot = (heroT * 2.2) % 22;
          const eDot = Math.exp(-0.11 * tDot);
          ctx.fillStyle = c2;
          ctx.beginPath();
          ctx.arc(cx + eDot * Math.cos(tDot) * R, cy + eDot * Math.sin(tDot) * R, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      heroT += 0.018;
      heroAnimId = requestAnimationFrame(drawHero);
    }

    if (!heroAnimId) drawHero();
  }

  // --- Navigation Router ---
  function navigate(view, subParam) {
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.toggle('hidden', sec.id !== `view-${view}`);
    });
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    if (view === 'cours') {
      renderCourseView(subParam !== undefined ? subParam : activeCourseFilter);
    } else if (view === 'exercices') {
      if (subParam !== undefined) activeLevelFilter = String(subParam);
      renderExosView();
    } else if (view === 'colle') {
      renderFlashcard();
      renderCompass(document.getElementById('compass-search').value);
    } else if (view === 'lab') {
      if (window.PhysicsLab) requestAnimationFrame(() => window.PhysicsLab.redraw());
    }

    const hash = subParam ? `#${view}/${subParam}` : `#${view}`;
    if (location.hash !== hash) history.replaceState(null, '', hash);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  window.addEventListener('scroll', () => {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = h > 0 ? `${Math.min(100, (window.scrollY / h) * 100)}%` : '0%';
  }, { passive: true });

  window.addEventListener('DOMContentLoaded', () => {
    const chapList = document.getElementById('home-chapters');
    if (chapList) {
      chapList.innerHTML = CHAPTER_META.map(c => `
        <button class="chapter-pill-card ${progress.doneChapters.has(c.id) ? 'done' : ''}" data-chap="${c.id}">
          <div>
            <div class="chapter-pill-code">${c.short}</div>
            <div class="chapter-pill-name">${c.title}</div>
          </div>
          <span class="chapter-done-dot" aria-hidden="true">✓</span>
        </button>`).join('');
      chapList.querySelectorAll('.chapter-pill-card').forEach(b => {
        b.addEventListener('click', () => navigate('cours', b.dataset.chap));
      });
    }

    const chapChips = document.getElementById('course-chapter-chips');
    if (chapChips) {
      chapChips.innerHTML = `<button class="chap-chip active" data-chap="all">Tout le cours</button>` +
        CHAPTER_META.map(c => `<button class="chap-chip ${progress.doneChapters.has(c.id) ? 'done' : ''}" data-chap="${c.id}">${c.short}</button>`).join('');
      chapChips.querySelectorAll('.chap-chip').forEach(b => {
        b.addEventListener('click', () => renderCourseView(b.dataset.chap));
      });
    }

    document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => navigate(b.dataset.view)));
    document.getElementById('brand-home').addEventListener('click', () => navigate('accueil'));
    document.querySelectorAll('[data-goto]').forEach(el => el.addEventListener('click', () => navigate(el.dataset.goto, el.dataset.sub)));

    document.getElementById('toc-search').addEventListener('input', buildCourseTOC);
    document.getElementById('btn-course-fold').addEventListener('click', function () {
      courseDrawersOpen = !courseDrawersOpen;
      document.querySelectorAll('#course-sheet details.correction-drawer').forEach(d => { d.open = courseDrawersOpen; });
      this.textContent = courseDrawersOpen ? 'Replier corrections' : 'Déplier corrections';
    });

    document.querySelectorAll('.level-pill[data-level]').forEach(b => b.addEventListener('click', () => { activeLevelFilter = b.dataset.level; renderExosView(); }));
    document.querySelectorAll('.level-pill[data-status]').forEach(b => b.addEventListener('click', () => { activeStatusFilter = b.dataset.status; renderExosView(); }));
    document.getElementById('btn-exo-fold').addEventListener('click', function () {
      exoDrawersOpen = !exoDrawersOpen;
      document.querySelectorAll('#exo-content details.correction-drawer').forEach(d => { d.open = exoDrawersOpen; });
      this.textContent = exoDrawersOpen ? 'Replier corrections' : 'Déplier corrections';
    });

    const flashFace = document.getElementById('flash-face');
    flashFace.addEventListener('click', () => { cardRevealed = !cardRevealed; renderFlashcard(); });
    flashFace.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cardRevealed = !cardRevealed; renderFlashcard(); }
    });
    document.getElementById('btn-card-prev').addEventListener('click', () => { cardIndex = (cardIndex - 1 + FLASHCARDS.length) % FLASHCARDS.length; cardRevealed = false; renderFlashcard(); });
    document.getElementById('btn-card-next').addEventListener('click', () => { cardIndex = (cardIndex + 1) % FLASHCARDS.length; cardRevealed = false; renderFlashcard(); });
    document.getElementById('btn-card-shuffle').addEventListener('click', () => {
      let next = cardIndex;
      while (next === cardIndex && FLASHCARDS.length > 1) next = Math.floor(Math.random() * FLASHCARDS.length);
      cardIndex = next; cardRevealed = false; renderFlashcard();
    });
    document.getElementById('btn-card-known').addEventListener('click', () => {
      if (progress.knownCards.has(cardIndex)) progress.knownCards.delete(cardIndex);
      else progress.knownCards.add(cardIndex);
      saveProgress(); renderFlashcard();
    });

    document.getElementById('compass-search').addEventListener('input', (e) => renderCompass(e.target.value));

    const btnTheme = document.getElementById('btn-theme');
    btnTheme.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark');
      localStorage.setItem('phys-cpge-theme', isDark ? 'dark' : 'light');
      btnTheme.textContent = isDark ? 'Mode clair' : 'Mode sombre';
      if (window.PhysicsLab) window.PhysicsLab.redraw();
    });
    btnTheme.textContent = document.documentElement.classList.contains('dark') ? 'Mode clair' : 'Mode sombre';

    if (window.PhysicsLab) window.PhysicsLab.init();
    initHeroCanvas();
    updateProgressUI();

    const rawHash = (location.hash || '').replace(/^#/, '');
    const [v, sub] = rawHash.split('/');
    if (['accueil', 'cours', 'exercices', 'colle', 'lab'].includes(v)) navigate(v, sub);
    else navigate('accueil');
  });
})();
