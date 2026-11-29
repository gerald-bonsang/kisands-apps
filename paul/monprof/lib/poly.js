/* Algèbre exacte en x : polynômes, fractions rationnelles, lecture d'expressions et d'équations tapées au téléphone. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const { Frac, nettoyerSaisie, pgcd } = P;
  const Z = new Frac(0);
  const U = new Frac(1);

  class ErreurLecture extends Error {}

  class Poly {
    constructor(c) {
      const a = c.slice();
      while (a.length && a[a.length - 1].estZero()) a.pop();
      this.c = a;
    }
    static cst(f) { return new Poly([f]); }
    static de(...n) { return new Poly(n.map((v) => new Frac(v))); }
    deg() { return this.c.length - 1; }
    estZero() { return !this.c.length; }
    coef(i) { return this.c[i] || Z; }
    add(o) {
      const n = Math.max(this.c.length, o.c.length); const r = [];
      for (let i = 0; i < n; i++) r.push(this.coef(i).add(o.coef(i)));
      return new Poly(r);
    }
    neg() { return new Poly(this.c.map((a) => a.neg())); }
    sub(o) { return this.add(o.neg()); }
    mul(o) {
      if (this.estZero() || o.estZero()) return new Poly([]);
      const r = Array.from({ length: this.c.length + o.c.length - 1 }, () => Z);
      this.c.forEach((a, i) => o.c.forEach((b, j) => { r[i + j] = r[i + j].add(a.mul(b)); }));
      return new Poly(r);
    }
    scale(f) { return new Poly(this.c.map((a) => a.mul(f))); }
    pow(n) { let r = Poly.cst(U); for (let i = 0; i < n; i++) r = r.mul(this); return r; }
    eq(o) { return this.c.length === o.c.length && this.c.every((a, i) => a.eq(o.c[i])); }
    eval(x) { return this.c.reduceRight((acc, a) => acc.mul(x).add(a), Z); }
    /* Division euclidienne par un polynôme non nul : { q, r }. */
    divmod(d) {
      let r = this; const q = Array.from({ length: Math.max(0, this.deg() - d.deg() + 1) }, () => Z);
      while (!r.estZero() && r.deg() >= d.deg()) {
        const k = r.coef(r.deg()).div(d.coef(d.deg())); const s = r.deg() - d.deg(); q[s] = k;
        r = r.sub(new Poly(Array.from({ length: s }, () => Z).concat(d.c.map((a) => a.mul(k)))));
      }
      return { q: new Poly(q), r };
    }
    /* k tel que this = k × o (k non nul), sinon null. */
    prop(o) {
      if (this.estZero() || o.estZero() || this.deg() !== o.deg()) return null;
      const k = this.coef(this.deg()).div(o.coef(o.deg()));
      return this.eq(o.scale(k)) ? k : null;
    }
  }

  const monic = (p) => (p.estZero() ? p : p.scale(U.div(p.coef(p.deg()))));
  function gcd(a, b) { while (!b.estZero()) { const r = a.divmod(b).r; a = b; b = r; } return monic(a); }
  function lcm(a, b) { return a.mul(b.divmod(gcd(a, b)).q); }
  const ppcmInt = (a, b) => (a / pgcd(a, b)) * b;

  /* Multiple entier du polynôme : coefficients entiers premiers entre eux, coefficient dominant positif. */
  function primitif(p) {
    let m = 1; p.c.forEach((a) => { m = ppcmInt(m, a.d); });
    let q = p.scale(new Frac(m)); let g = 0; q.c.forEach((a) => { g = pgcd(g, a.n); });
    if (g > 1) q = q.scale(new Frac(1, g));
    return q.coef(q.deg()).n < 0 ? q.neg() : q;
  }
  function diviseurs(n) {
    n = Math.abs(n); const r = [];
    for (let d = 1; d * d <= n; d++) if (n % d === 0) { r.push(d); if (d * d !== n) r.push(n / d); }
    return r.sort((a, b) => a - b);
  }
  /* Racines rationnelles distinctes, triées (théorème des racines rationnelles). */
  function racinesRationnelles(p) {
    if (p.deg() < 1) return [];
    let w = primitif(p); const out = [];
    if (w.coef(0).estZero()) { out.push(Z); while (w.coef(0).estZero()) w = new Poly(w.c.slice(1)); }
    if (w.deg() >= 1) {
      const a0 = w.coef(0).n; const an = w.coef(w.deg()).n;
      for (const pn of diviseurs(a0)) for (const qd of diviseurs(an)) for (const s of [1, -1]) {
        const r = new Frac(s * pn, qd);
        if (w.eval(r).estZero() && !out.some((x) => x.eq(r))) out.push(r);
      }
    }
    return out.sort((x, y) => x.valeur() - y.valeur());
  }
  /* Racines rationnelles avec multiplicité, et reste (sans racine rationnelle). */
  function factoriser(p) {
    const racines = []; let reste = p;
    for (const r of racinesRationnelles(p)) {
      let m = 0;
      for (;;) {
        if (reste.deg() < 1) break;
        const { q, r: rem } = reste.divmod(new Poly([r.neg(), U]));
        if (!rem.estZero()) break;
        reste = q; m++;
      }
      if (m) racines.push({ r, m });
    }
    return { racines, reste };
  }
  const carreParfait = (n) => { const r = Math.round(Math.sqrt(n)); return n >= 0 && r * r === n ? r : null; };
  /* Racine carrée exacte d'une fraction positive, sinon null. */
  function racineFrac(f) {
    if (f.n < 0) return null;
    const a = carreParfait(f.n); const b = carreParfait(f.d);
    return a !== null && b !== null ? new Frac(a, b) : null;
  }

  /* ---------- fractions rationnelles : n / d, avec la liste des facteurs qui ne doivent pas s'annuler ---------- */
  const normaliser = (r) => {
    if (r.d.deg() === 0) return { n: r.n.scale(U.div(r.d.coef(0))), d: Poly.cst(U), ce: r.ce };
    return r;
  };
  const ajoutCE = (...listes) => listes.flat();
  const RF = {
    cst: (f) => ({ n: Poly.cst(f), d: Poly.cst(U), ce: [] }),
    x: () => ({ n: Poly.de(0, 1), d: Poly.cst(U), ce: [] }),
    neg: (a) => ({ n: a.n.neg(), d: a.d, ce: a.ce }),
    add(a, b) {
      const d = lcm(a.d, b.d);
      return normaliser({ n: a.n.mul(d.divmod(a.d).q).add(b.n.mul(d.divmod(b.d).q)), d, ce: ajoutCE(a.ce, b.ce) });
    },
    sub(a, b) { return RF.add(a, RF.neg(b)); },
    mul(a, b) { return normaliser({ n: a.n.mul(b.n), d: a.d.mul(b.d), ce: ajoutCE(a.ce, b.ce) }); },
    div(a, b) {
      if (b.n.estZero()) throw new ErreurLecture('Je ne peux pas diviser par 0.');
      return normaliser({ n: a.n.mul(b.d), d: a.d.mul(b.n), ce: ajoutCE(a.ce, b.ce, b.n.deg() >= 1 ? [b.n] : []) });
    },
    pow(a, k) { return normaliser({ n: a.n.pow(k), d: a.d.pow(k), ce: a.ce }); },
  };

  /* ---------- lecture : jetons, arbre, fraction rationnelle ---------- */
  function jetons(texte) {
    const s = nettoyerSaisie(texte).replace(/\s+/g, '').replace(/[·*×]/g, '*').replace(/[:÷]/g, '/').replace(/,/g, '.').replace(/X/g, 'x');
    const out = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9.]/.test(c)) {
        let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
        const f = Frac.lire(s.slice(i, j));
        if (!f) throw new ErreurLecture(`Je ne comprends pas le nombre « ${s.slice(i, j)} ».`);
        out.push({ t: 'num', v: f.frac }); i = j;
      } else if (c === 'x') { out.push({ t: 'x' }); i++; }
      else if ('+-*/^()'.includes(c)) { out.push({ t: c }); i++; }
      else if (/[a-wyzA-WYZ]/.test(c)) throw new ErreurLecture('Je ne connais que la lettre x.');
      else throw new ErreurLecture(`Je ne comprends pas le signe « ${c} ».`);
    }
    return out;
  }
  const mul2 = (a, b) => ({ t: 'mul', fs: [...(a.t === 'mul' ? a.fs : [a]), b] });

  function arbre(tokens) {
    let i = 0;
    const peek = () => tokens[i];
    const debutAtome = (k) => k.t === 'num' || k.t === 'x' || k.t === '(';
    function expr() {
      let a = terme();
      while (peek() && (peek().t === '+' || peek().t === '-')) { const op = tokens[i++].t; a = { t: op === '+' ? 'add' : 'sub', a, b: terme() }; }
      return a;
    }
    function terme() {
      let a = unaire();
      for (;;) {
        const k = peek();
        if (!k) break;
        if (k.t === '*') { i++; a = mul2(a, unaire()); }
        else if (k.t === '/') { i++; a = { t: 'div', a, b: unaire() }; }
        else if (debutAtome(k)) a = mul2(a, unaire());
        else break;
      }
      return a;
    }
    function unaire() {
      if (peek() && peek().t === '-') { i++; return { t: 'neg', a: unaire() }; }
      if (peek() && peek().t === '+') { i++; return unaire(); }
      return puissance();
    }
    function puissance() {
      let a = atome();
      while (peek() && peek().t === '^') {
        i++; const e = tokens[i++];
        if (!e || e.t !== 'num' || !e.v.estEntier() || e.v.n < 0 || e.v.n > 6) throw new ErreurLecture("L'exposant doit être un entier de 0 à 6.");
        a = { t: 'pow', a, n: e.v.n };
      }
      return a;
    }
    function atome() {
      const k = tokens[i++];
      if (!k) throw new ErreurLecture("Il manque quelque chose à la fin de l'écriture.");
      if (k.t === 'num') return { t: 'num', v: k.v };
      if (k.t === 'x') return { t: 'x' };
      if (k.t === '(') {
        const e = expr();
        if (!tokens[i] || tokens[i].t !== ')') throw new ErreurLecture('Il manque une parenthèse fermante.');
        i++; return { t: 'grp', a: e };
      }
      throw new ErreurLecture(k.t === ')' ? 'Il y a une parenthèse fermante en trop.' : `Je ne comprends pas « ${k.t} » à cet endroit.`);
    }
    if (!tokens.length) throw new ErreurLecture("Il n'y a rien d'écrit.");
    const a = expr();
    if (i < tokens.length) throw new ErreurLecture(tokens[i].t === ')' ? 'Il y a une parenthèse fermante en trop.' : 'Je ne comprends pas la fin de cette écriture.');
    return a;
  }
  function versRF(a) {
    switch (a.t) {
      case 'num': return RF.cst(a.v);
      case 'x': return RF.x();
      case 'grp': return versRF(a.a);
      case 'neg': return RF.neg(versRF(a.a));
      case 'add': return RF.add(versRF(a.a), versRF(a.b));
      case 'sub': return RF.sub(versRF(a.a), versRF(a.b));
      case 'mul': return a.fs.map(versRF).reduce(RF.mul);
      case 'div': return RF.div(versRF(a.a), versRF(a.b));
      case 'pow': return RF.pow(versRF(a.a), a.n);
      default: throw new ErreurLecture('Écriture non reconnue.');
    }
  }
  const lireExpression = (texte) => { const ast = arbre(jetons(texte)); return { ast, rf: versRF(ast) }; };
  function lireEquation(texte) {
    const morceaux = nettoyerSaisie(texte).split('=');
    if (morceaux.length < 2) throw new ErreurLecture('Il manque le signe =.');
    if (morceaux.length > 2) throw new ErreurLecture('Il y a plusieurs signes = : une équation en a un seul.');
    if (!morceaux[0].trim() || !morceaux[1].trim()) throw new ErreurLecture("Il manque quelque chose d'un côté du signe =.");
    return { g: lireExpression(morceaux[0]), d: lireExpression(morceaux[1]), texte };
  }
  /* Expression sans fraction en x : polynôme, sinon erreur de lecture. */
  function lirePoly(texte) {
    const e = lireExpression(texte);
    if (e.rf.d.deg() > 0) throw new ErreurLecture('Cette écriture contient encore une fraction avec x en bas.');
    return { ast: e.ast, poly: e.rf.n };
  }

  /* ---------- analyse de l'arbre ---------- */
  const sansGrp = (a) => (a.t === 'grp' ? sansGrp(a.a) : a);
  /* Une expression est « développée » quand c'est une somme de monômes : pas de parenthèse à supprimer. */
  function monome(a) {
    a = sansGrp(a);
    if (a.t === 'num' || a.t === 'x') return true;
    if (a.t === 'neg') return monome(a.a);
    if (a.t === 'pow') return sansGrp(a.a).t === 'x';
    if (a.t === 'div') return sansGrp(a.b).t === 'num' && monome(a.a);
    /* produit de constantes et d'au plus une puissance de x : 3x, −6x, (1/2)x², 2x³ */
    if (a.t === 'mul') return a.fs.every(monome) && a.fs.filter((f) => versRF(f).n.deg() >= 1).length <= 1;
    return false;
  }
  function estDeveloppe(a) {
    a = sansGrp(a);
    if (a.t === 'add' || a.t === 'sub') return estDeveloppe(a.a) && estDeveloppe(a.b);
    if (a.t === 'neg') return estDeveloppe(a.a);
    return monome(a);
  }
  /* Facteurs de degré au moins 1 si l'expression est écrite comme un produit, sinon liste d'un seul élément. */
  function facteursProduit(a) {
    const rec = (n) => {
      n = n.t === 'grp' && ['mul', 'pow', 'neg'].includes(sansGrp(n).t) ? sansGrp(n) : n;
      if (n.t === 'mul') return n.fs.flatMap(rec);
      if (n.t === 'neg') return rec(n.a);
      if (n.t === 'pow' && n.n >= 2 && sansGrp(n.a).t !== 'x' && sansGrp(n.a).t !== 'num') return Array.from({ length: n.n }, () => sansGrp(n.a)).flatMap(rec);
      return [n];
    };
    return rec(a).filter((f) => { try { return versRF(f).n.deg() >= 1; } catch (e) { return false; } });
  }

  /* ---------- affichage ---------- */
  const fmtAbs = (a, entier) => (a.estEntier() ? String(a.n) : entier ? `(${a.n}/${a.d})` : `${a.n}/${a.d}`);
  function fmtPoly(p) {
    if (p.estZero()) return '0';
    const t = [];
    for (let k = p.deg(); k >= 0; k--) {
      const c = p.coef(k); if (c.estZero()) continue;
      const neg = c.n < 0; const a = neg ? c.neg() : c;
      const x = k === 0 ? '' : k === 1 ? 'x' : `x${P.exposant(k)}`;
      t.push({ neg, s: (k === 0 ? fmtAbs(a, false) : a.eq(U) ? '' : fmtAbs(a, true)) + x });
    }
    return t.map((e, i) => (i === 0 ? (e.neg ? '−' : '') : e.neg ? ' − ' : ' + ') + e.s).join('');
  }
  /* Parenthèses seulement quand le polynôme a plusieurs termes (ou un signe moins). */
  const entre = (p) => (p.c.filter((a) => !a.estZero()).length > 1 || p.coef(p.deg()).n < 0 ? `(${fmtPoly(p)})` : fmtPoly(p));
  const fmtRF = (r) => (r.d.deg() === 0 ? fmtPoly(r.n) : `${entre(r.n)}/${entre(r.d)}`);
  const fmtEq = (g, d) => `${fmtPoly(g)} = ${fmtPoly(d)}`;
  /* Texte tapé, mis en forme pour l'écran. */
  const joli = (t) => nettoyerSaisie(t).replace(/\*/g, ' × ').replace(/\^(\d+)/g, (m, d) => P.exposant(+d)).replace(/-/g, '−').replace(/\./g, ',').replace(/\s+/g, ' ').trim();

  Object.assign(P, { Poly, RF, ErreurLecture, gcd, lcm, primitif, diviseurs, racinesRationnelles, factoriser, carreParfait, racineFrac,
    lireExpression, lireEquation, lirePoly, estDeveloppe, facteursProduit, fmtPoly, fmtRF, fmtEq, joli, versRF, monic });
})(globalThis);
