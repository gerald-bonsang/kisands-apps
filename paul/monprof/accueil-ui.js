/* Barre du haut : un appui sur le logo ramène à l'accueil, après confirmation. Sur l'accueil, il ne se passe rien. */
(function () {
  'use strict';
  const P = globalThis.PPC;
  const ui = P.ui;
  const marque = document.getElementById('marque');
  if (!ui || !marque) return;
  const { h, bouton } = ui;
  let ouverte = null;

  function fermer(retourFocus) {
    if (!ouverte) return;
    document.removeEventListener('keydown', ouverte.touche);
    ouverte.noeud.remove(); document.body.style.overflow = ouverte.defilement;
    const cible = retourFocus === false ? null : ouverte.retourFocus; ouverte = null;
    if (cible && cible.focus) cible.focus();
  }

  function confirmer() {
    if (ouverte) return;
    const rester = bouton('Non, je reste', () => fermer(), 'plein');
    const partir = bouton("Oui, retour à l'accueil", () => { fermer(false); ui.accueil(); }, 'primaire');
    const noeud = h('div', { class: 'video-fond', onclick: (e) => { if (e.target === noeud) fermer(); } },
      h('div', { class: 'video-fenetre', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'confirmer-titre', 'aria-describedby': 'confirmer-texte' },
        h('strong', { id: 'confirmer-titre' }, "Retourner à l'accueil ?"),
        h('p', { id: 'confirmer-texte' }, 'Ce que tu es en train de faire va s\'arrêter.'),
        h('div', { class: 'aideguide' }, partir, rester)));
    ouverte = { noeud, defilement: document.body.style.overflow, retourFocus: document.activeElement, touche: (e) => { if (e.key === 'Escape') fermer(); } };
    document.addEventListener('keydown', ouverte.touche); document.body.style.overflow = 'hidden';
    document.body.append(noeud); rester.focus();
  }

  marque.addEventListener('click', () => { if (ui.surAccueil()) window.scrollTo(0, 0); else confirmer(); });
})();
