/* Écran d'accueil : vérifier la dernière version et relancer l'application. */
(function () {
  'use strict';
  const P = globalThis.PPC;
  const ui = P.ui;
  if (!ui || !P.majOutils) return;
  const { h, bouton } = ui;
  const O = P.majOutils;
  const V = globalThis.PPC_VERSION || { numero: 'inconnue', build: 'inconnue', date: '' };
  const CLE = 'ppc.maj';
  const DELAI_VERIF = 5 * 60 * 1000;
  const etat = { phase: 'repos', distante: null, derniere: 0 };

  /* Retour d'une mise à jour : le build visé avant le rechargement doit être celui qui tourne maintenant. */
  try {
    const vise = sessionStorage.getItem(CLE);
    if (vise) { sessionStorage.removeItem(CLE); etat.phase = O.resultatApresMaj(vise, V) || 'repos'; }
  } catch (e) { /* mémoire de session indisponible */ }

  async function lireDistante() {
    const r = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const v = await r.json();
    if (!v || typeof v.build !== 'string') throw new Error('version illisible');
    return v;
  }
  const rendre = () => { if (ui.surAccueil && ui.surAccueil()) ui.accueil(); };

  /* silencieux : au démarrage et au retour dans l'application, on ne dit rien tant qu'il n'y a rien de neuf. */
  async function verifier(silencieux) {
    if (!silencieux) { etat.phase = 'verification'; rendre(); }
    try {
      etat.distante = await lireDistante(); etat.derniere = Date.now();
      const d = O.decider(V, etat.distante);
      if (d === 'nouvelle') etat.phase = 'nouvelle';
      else if (d === 'a_jour') { if (!silencieux && etat.phase !== 'reussie') etat.phase = 'a_jour'; else if (etat.phase === 'nouvelle') etat.phase = 'a_jour'; }
      else if (!silencieux) etat.phase = 'erreur';
    } catch (e) { if (!silencieux) etat.phase = 'erreur'; }
    rendre();
  }
  /* Recharge sur une adresse unique : le build visé est mémorisé pour confirmer le résultat ensuite. */
  function relancer(build) {
    try { sessionStorage.setItem(CLE, build); } catch (e) { /* tant pis : pas de confirmation */ }
    location.replace(O.urlMaj(location.pathname, build, Date.now()));
  }
  async function mettreAJour() {
    await verifier(false);
    if (etat.phase === 'nouvelle') relancer(etat.distante.build);
  }

  function carteMaj() {
    const T = O.TEXTES; const p = etat.phase;
    const enCours = p === 'verification';
    const lignes = [h('p', { class: 'doux' }, `Tu utilises la ${O.descriptionVersion(V)}.`)];
    if (T[p]) lignes.push(h('p', { role: 'status' }, T[p]));
    if (etat.distante && (p === 'nouvelle')) lignes.push(h('p', { class: 'doux' }, `Dernière version publiée : ${O.descriptionVersion(etat.distante)}.`));
    if (p === 'echec') lignes.push(h('p', { class: 'doux' }, T.aide));
    const boutons = [];
    if (p === 'nouvelle') boutons.push(bouton('Mettre à jour maintenant', () => relancer(etat.distante.build), 'primaire'));
    else boutons.push(bouton(enCours ? 'Vérification...' : p === 'erreur' ? 'Réessayer' : 'Mettre à jour', mettreAJour, 'plein'));
    if (boutons.length && (p === 'a_jour' || p === 'reussie')) boutons.push(bouton('Recharger quand même', () => relancer(V.build), 'petit'));
    const noeud = h('div', { class: 'carte' }, h('h2', {}, 'Mise à jour'), ...lignes, ...boutons);
    const bouton0 = noeud.querySelector('button'); if (bouton0 && enCours) bouton0.disabled = true;
    return noeud;
  }
  function banniereMaj() {
    if (etat.phase !== 'nouvelle') return null;
    return h('div', { class: 'alerte', role: 'status' }, h('strong', {}, 'Une nouvelle version est disponible. '), bouton('Mettre à jour maintenant', () => relancer(etat.distante.build), 'petit'));
  }
  ui.carteMaj = carteMaj; ui.banniereMaj = banniereMaj;

  verifier(true);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - etat.derniere > DELAI_VERIF) verifier(true); });
})();
