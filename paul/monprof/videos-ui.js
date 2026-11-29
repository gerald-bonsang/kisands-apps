/* « Montre-moi en vidéo » : fenêtre au-dessus de l'écran en cours. La vidéo ne se charge qu'après l'appui sur le bouton. */
(function () {
  'use strict';
  const P = globalThis.PPC;
  const ui = P.ui;
  if (!ui || !P.videosPour) return;
  const { h, bouton } = ui;
  const BASE_LECTEUR = 'https://www.youtube-nocookie.com/embed/';
  const BASE_LIEN = 'https://www.youtube.com/watch?v=';
  let ouverte = null;

  function fermer() {
    if (!ouverte) return;
    document.removeEventListener('keydown', ouverte.touche);
    ouverte.noeud.remove(); document.body.style.overflow = ouverte.defilement;
    const retour = ouverte.retourFocus; ouverte = null;
    if (retour && retour.focus) retour.focus();
  }

  function ouvrir(id) {
    const videos = P.videosPour(id);
    if (!videos.length || ouverte) return;
    ui.maj((e) => P.enregistrerVideo(e, P.sujetVideo(id) || id, P.aujourdhui()));
    const zone = h('div', { class: 'video-zone' }); const infos = h('div', { class: 'video-infos' }); const choix = h('div', { class: 'ligne' });
    const afficher = (i) => {
      const v = videos[i];
      zone.replaceChildren(h('iframe', { src: `${BASE_LECTEUR}${v.id}?rel=0&modestbranding=1&playsinline=1`, title: v.t, allow: 'encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }));
      infos.replaceChildren(h('strong', {}, v.t), h('p', { class: 'doux' }, `${v.c} · ${P.dureeVideo(v.s)} · note ${String(v.n).replace('.', ',')} sur 5`),
        h('a', { href: `${BASE_LIEN}${v.id}`, target: '_blank', rel: 'noopener noreferrer', class: 'lien-video' }, 'Ouvrir sur YouTube'));
      choix.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    };
    if (videos.length > 1) videos.forEach((v, i) => choix.append(h('button', { type: 'button', class: 'btn petit', 'aria-pressed': 'false', onclick: () => afficher(i) }, `Vidéo ${i + 1}`)));
    const noeud = h('div', { class: 'video-fond', onclick: (e) => { if (e.target === noeud) fermer(); } },
      h('div', { class: 'video-fenetre', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Vidéo explicative' },
        h('div', { class: 'ligne espace' }, h('strong', {}, 'Montre-moi en vidéo'), bouton('Fermer', fermer, 'petit')),
        zone, infos, choix, h('p', { class: 'doux' }, "La vidéo vient de YouTube. Elle ne se charge que maintenant, parce que tu l'as demandée.")));
    ouverte = { noeud, defilement: document.body.style.overflow, retourFocus: document.activeElement, touche: (e) => { if (e.key === 'Escape') fermer(); } };
    document.addEventListener('keydown', ouverte.touche); document.body.style.overflow = 'hidden';
    document.body.append(noeud); afficher(0); noeud.querySelector('button').focus();
  }

  /* Bouton prêt à placer dans un écran : rien si aucune vidéo ne correspond. */
  ui.boutonVideo = (id, classe) => (id && P.videosPour(id).length ? bouton('Montre-moi en vidéo', () => ouvrir(id), classe || 'plein', 'lecture') : null);
  ui.ouvrirVideo = ouvrir;
})();
