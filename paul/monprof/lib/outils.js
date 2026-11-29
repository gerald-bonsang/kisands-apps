/* Outils purs partagés : aucun accès au DOM. Chargé dans le navigateur et dans Node. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
  const SUPCHARS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

  /* Générateur pseudo-aléatoire à graine (mulberry32) : tirages reproductibles. */
  function rng(graine) {
    let a = graine >>> 0;
    const f = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.int = (min, max) => min + Math.floor(f() * (max - min + 1));
    f.pick = (tab) => tab[Math.floor(f() * tab.length)];
    f.bool = (p = 0.5) => f() < p;
    f.shuffle = (tab) => {
      const r = tab.slice();
      for (let i = r.length - 1; i > 0; i--) {
        const j = Math.floor(f() * (i + 1));
        [r[i], r[j]] = [r[j], r[i]];
      }
      return r;
    };
    return f;
  }

  function pgcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) [a, b] = [b, a % b];
    return a;
  }

  /* Normalise une saisie : exposants et indices Unicode, signes moins, espaces. */
  function nettoyerSaisie(s) {
    return String(s == null ? '' : s)
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (m) => '^' + [...m].map((c) => SUP[c]).join(''))
      .replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080))
      .replace(/[\u2212\u2013\u2014\u2012]/g, '-')
      .replace(/[  ]/g, ' ')
      .trim();
  }

  const UNITES = /(kg|mg|g\/mol|g\/l|mol\/l|l\/mol|g|mol|ml|cl|dl|l|m|entités|entites|molécules|molecules|atomes|ions)$/i;

  /* Lit un nombre : 56,04 ; 6e23 ; 6.10^23 ; 6 · 10²³ ; 1/5 ; unité finale ignorée. */
  function lireNombre(brut) {
    let s = nettoyerSaisie(brut).replace(/\s+/g, '').replace(/,/g, '.');
    if (!s) return null;
    s = s.replace(UNITES, '');
    let m;
    if ((m = s.match(/^([+-]?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/))) {
      const d = +m[2];
      return d ? { valeur: +m[1] / d, sci: false } : null;
    }
    if ((m = s.match(/^([+-]?\d+(?:\.\d+)?)[eE]([+-]?\d+)$/)) ||
        (m = s.match(/^([+-]?\d+(?:\.\d+)?)(?:\.|·|×|x|\*)10\^([+-]?\d+)$/))) {
      return { valeur: Number(m[1] + 'e' + m[2]), sci: true, mant: +m[1], exp: +m[2] };
    }
    if ((m = s.match(/^10\^([+-]?\d+)$/))) {
      return { valeur: Number('1e' + m[1]), sci: true, mant: 1, exp: +m[1] };
    }
    if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return { valeur: +s, sci: false };
    return null;
  }
  const parseNombre = (s) => { const r = lireNombre(s); return r ? r.valeur : null; };

  function exposant(n) {
    return String(n).split('').map((c) => (c === '-' ? '⁻' : SUPCHARS[+c])).join('');
  }
  /* Affichage : virgule décimale, chiffres significatifs, notation scientifique si besoin. */
  function fmtSci(x, sig = 3) {
    if (x === 0) return '0';
    let e = Math.floor(Math.log10(Math.abs(x)));
    let mant = x / Math.pow(10, e);
    mant = Number(mant.toPrecision(sig));
    if (Math.abs(mant) >= 10) { mant /= 10; e += 1; }
    return `${String(mant).replace('.', ',')} · 10${exposant(e)}`;
  }
  function fmtSig(x, sig = 3) {
    if (x === 0) return '0';
    const a = Math.abs(x);
    if (a >= 1e6 || a < 1e-3) return fmtSci(x, sig);
    return String(Number(x.toPrecision(sig))).replace('.', ',');
  }
  function fmtDec(x, dec = 2) {
    return (Math.round(x * Math.pow(10, dec)) / Math.pow(10, dec)).toFixed(dec).replace('.', ',');
  }

  function proche(a, b, tol = 0.01) {
    if (a === b) return true;
    const d = Math.abs(a - b);
    return d < 1e-12 || d <= tol * Math.max(Math.abs(a), Math.abs(b));
  }
  /* k tel que a ≈ b · 10^k (k entier non nul), sinon null. */
  function facteur10(a, b, tol = 0.02) {
    if (!(a > 0 && b > 0)) return null;
    const k = Math.round(Math.log10(a / b));
    if (k === 0 || Math.abs(k) > 6) return null;
    return proche(a / Math.pow(10, k), b, tol) ? k : null;
  }

  function normTexte(s) {
    return String(s == null ? '' : s).toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
  }

  /* Évaluateur d'expressions sûr (sans eval) pour les formules à transformer. */
  const VARS = ['NA', 'Vm', 'MM', 'N', 'n', 'm', 'V', 'C', 'γ'];
  function evalExpr(brut, vars) {
    let s = nettoyerSaisie(brut).replace(/ɣ|gamma|Γ/g, 'γ').replace(/\s+x\s+/g, ' * ');
    s = s.replace(/[·×]/g, '*').replace(/[:÷]/g, '/').replace(/,/g, '.');
    const jetons = [];
    for (let i = 0; i < s.length;) {
      const c = s[i];
      if (c === ' ') { i++; continue; }
      if (/[0-9.]/.test(c)) {
        let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
        jetons.push({ t: 'v', v: parseFloat(s.slice(i, j)) }); i = j; continue;
      }
      const nom = VARS.slice().sort((a, b) => b.length - a.length).find((v) => s.startsWith(v, i));
      if (nom) { jetons.push({ t: 'v', v: vars[nom] }); i += nom.length; continue; }
      if ('+-*/^()'.includes(c)) { jetons.push({ t: c }); i++; continue; }
      return null;
    }
    const liste = [];
    jetons.forEach((j, i) => {
      const prec = jetons[i - 1];
      if (prec && (prec.t === 'v' || prec.t === ')') && (j.t === 'v' || j.t === '(')) liste.push({ t: '*' });
      liste.push(j);
    });
    let pos = 0;
    const lire = () => liste[pos++];
    const regarde = () => liste[pos];
    function expr() {
      let a = terme();
      while (regarde() && (regarde().t === '+' || regarde().t === '-')) {
        const op = lire().t; const b = terme(); a = op === '+' ? a + b : a - b;
      }
      return a;
    }
    function terme() {
      let a = facteur();
      while (regarde() && (regarde().t === '*' || regarde().t === '/')) {
        const op = lire().t; const b = facteur(); a = op === '*' ? a * b : a / b;
      }
      return a;
    }
    function facteur() {
      const a = unaire();
      if (regarde() && regarde().t === '^') { lire(); return Math.pow(a, facteur()); }
      return a;
    }
    function unaire() {
      if (regarde() && regarde().t === '-') { lire(); return -unaire(); }
      return primaire();
    }
    function primaire() {
      const j = lire();
      if (!j) throw new Error('fin');
      if (j.t === 'v') { if (typeof j.v !== 'number' || Number.isNaN(j.v)) throw new Error('variable'); return j.v; }
      if (j.t === '(') { const a = expr(); const f = lire(); if (!f || f.t !== ')') throw new Error('paren'); return a; }
      throw new Error('jeton');
    }
    try {
      const r = expr();
      return pos === liste.length && Number.isFinite(r) ? r : null;
    } catch (e) { return null; }
  }

  Object.assign(P, { rng, pgcd, nettoyerSaisie, lireNombre, parseNombre, fmtSci, fmtSig, fmtDec, proche, facteur10, normTexte, evalExpr, exposant, VARS });
})(globalThis);
