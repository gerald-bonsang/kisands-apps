/* Photo d'équation : prendre une photo, encadrer l'équation sur laquelle on bloque, confirmer, la recopier avec le clavier mathématique.
   La photo entière reste dans la mémoire du téléphone. Seul l'extrait encadré peut partir, vers la lecture (lecture-ui.js), après l'accord de Paul. */
(function () {
  'use strict';
  const P = globalThis.PPC;
  const ui = P.ui;
  if (!ui || !P.photoOutils || !ui.saisie) return;
  const { h, bouton, icone, montrer } = ui;
  const O = P.photoOutils;
  const MAX_PHOTO = 1600;
  const MAX_EXTRAIT = 1200;
  const ZOOMS = [1, 1.5, 2, 3];
  const lectureActive = () => !!(ui.lecture && ui.lecture.disponible());

  /* ---------- 1. prendre ou choisir une photo ---------- */
  function ecranChoix(ctx, message) {
    const alerte = h('div', { class: 'alerte', role: 'alert', hidden: !message }, message || '');
    const lire = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) ouvrir(f, ctx, alerte); };
    const camera = h('input', { type: 'file', accept: 'image/*', capture: 'environment', class: 'cache', 'aria-label': 'Prendre une photo', onchange: lire });
    const galerie = h('input', { type: 'file', accept: 'image/*', class: 'cache', 'aria-label': 'Choisir une photo dans mes photos', onchange: lire });
    montrer(
      h('div', { class: 'entete' }, h('span', { class: 'doux' }, 'Photo de mon équation'), bouton('Retour', ctx.retour, 'petit')),
      h('h1', {}, 'Une photo de ton équation'),
      h('div', { class: 'carte' },
        h('p', {}, 'Pose ta feuille bien à plat, avec de la lumière. Cadre toute la page si tu veux.'),
        h('p', {}, 'Il y a plusieurs équations ? Pas de souci : tu choisiras celle sur laquelle tu bloques.'),
        h('p', { class: 'doux' }, lectureActive() ? "Ta photo reste sur ton téléphone. Si tu es d'accord, seule l'équation que tu encadres est envoyée pour être lue, puis effacée." : "Ta photo reste sur ton téléphone. Elle n'est jamais envoyée."),
        alerte, camera, galerie,
        bouton('Prendre une photo', () => camera.click(), 'primaire', 'appareil'), h('div', { style: 'height:10px' }),
        bouton('Choisir dans mes photos', () => galerie.click(), 'plein')));
  }
  function ouvrir(fichier, ctx, alerte) {
    if (!/^image\//.test(fichier.type)) { alerte.hidden = false; alerte.textContent = "Ce fichier n'est pas une photo."; return; }
    const url = URL.createObjectURL(fichier); const img = new Image();
    img.onload = () => {
      const d = O.dimensionsReduites(img.naturalWidth, img.naturalHeight, MAX_PHOTO);
      const source = document.createElement('canvas'); source.width = d.l; source.height = d.h;
      source.getContext('2d').drawImage(img, 0, 0, d.l, d.h);
      URL.revokeObjectURL(url); img.src = '';
      ecranCadrage(ctx, { source, cadre: null, extrait: null });
    };
    img.onerror = () => { URL.revokeObjectURL(url); alerte.hidden = false; alerte.textContent = "Je n'ai pas pu ouvrir cette photo. Essaie-en une autre."; };
    img.src = url;
  }

  /* ---------- 2. encadrer l'équation ---------- */
  function ecranCadrage(ctx, e) {
    const source = e.source; let cadre = e.cadre; let zoom = 0; let encadrer = true; let depart = null;
    const vue = document.createElement('canvas'); vue.width = source.width; vue.height = source.height; vue.className = 'photo-canvas';
    const g = vue.getContext('2d'); const zone = h('div', { class: 'photo-zone encadrer' }, vue);
    const etiquetteZoom = h('span', { class: 'doux' }); const valider = bouton('Valider mon encadrement', () => extraire(), 'primaire');
    const dessiner = () => {
      g.drawImage(source, 0, 0);
      if (!cadre) return;
      g.fillStyle = 'rgba(0,0,0,0.5)';
      g.fillRect(0, 0, vue.width, cadre.y); g.fillRect(0, cadre.y + cadre.h, vue.width, vue.height - cadre.y - cadre.h);
      g.fillRect(0, cadre.y, cadre.x, cadre.h); g.fillRect(cadre.x + cadre.l, cadre.y, vue.width - cadre.x - cadre.l, cadre.h);
      g.lineWidth = Math.max(4, vue.width / 250); g.strokeStyle = '#FF9FC2'; g.strokeRect(cadre.x, cadre.y, cadre.l, cadre.h);
    };
    const majEtat = () => {
      vue.style.width = `${ZOOMS[zoom] * 100}%`; etiquetteZoom.textContent = `Zoom ×${String(ZOOMS[zoom]).replace('.', ',')}`;
      zone.classList.toggle('encadrer', encadrer); valider.disabled = !O.cadreValide(cadre);
    };
    const point = (e) => O.pointImage(e, vue.getBoundingClientRect(), vue.width, vue.height);
    vue.addEventListener('pointerdown', (e) => {
      if (!encadrer) return;
      try { vue.setPointerCapture(e.pointerId); } catch (err) { /* le geste continue sans capture */ }
      depart = point(e); cadre = null; e.preventDefault();
    });
    vue.addEventListener('pointermove', (e) => { if (!depart) return; cadre = O.cadre(depart, point(e), vue.width, vue.height); dessiner(); });
    const fin = () => { depart = null; majEtat(); };
    vue.addEventListener('pointerup', fin); vue.addEventListener('pointercancel', fin);
    function extraire() {
      const t = O.tailleExtrait(cadre, MAX_EXTRAIT); const c = document.createElement('canvas'); c.width = t.l; c.height = t.h;
      c.getContext('2d').drawImage(source, cadre.x, cadre.y, cadre.l, cadre.h, 0, 0, t.l, t.h);
      ecranConfirmation(ctx, { source, cadre, extrait: c.toDataURL('image/jpeg', 0.9) });
    }
    montrer(
      h('div', { class: 'entete' }, h('span', { class: 'doux' }, 'Choisir mon équation'), bouton('Retour', () => ecranChoix(ctx), 'petit')),
      h('h1', {}, 'Laquelle te pose problème ?'),
      h('p', {}, "Entoure avec ton doigt l'équation sur laquelle tu bloques. Une seule à la fois."),
      zone,
      h('div', { class: 'ligne photo-outils' },
        bouton('−', () => { zoom = Math.max(0, zoom - 1); majEtat(); }, 'petit'), etiquetteZoom, bouton('+', () => { zoom = Math.min(ZOOMS.length - 1, zoom + 1); majEtat(); }, 'petit'),
        bouton("Déplacer la photo", function () { encadrer = !encadrer; this.textContent = encadrer ? 'Déplacer la photo' : "Encadrer l'équation"; majEtat(); }, 'petit')),
      h('div', { class: 'aideguide' }, valider,
        bouton('Il y a une seule équation : toute la photo', () => { cadre = O.toutLeCadre(vue.width, vue.height); dessiner(); majEtat(); extraire(); }, 'plein'),
        bouton('Reprendre une photo', () => ecranChoix(ctx), 'plein')));
    dessiner(); majEtat();
  }

  /* ---------- 3. confirmer que c'est la bonne équation ---------- */
  function ecranConfirmation(ctx, e) {
    montrer(
      h('div', { class: 'entete' }, h('span', { class: 'doux' }, 'Confirmer mon équation')),
      h('h1', {}, "C'est bien celle-là ?"),
      h('div', { class: 'carte' }, h('p', {}, "Voici l'équation que tu as encadrée. C'est celle sur laquelle tu bloques ?"),
        h('img', { src: e.extrait, alt: "Extrait de ta photo : l'équation que tu as encadrée", class: 'photo-extrait' })),
      h('div', { class: 'aideguide' },
        bouton("Oui, c'est celle-là", () => (lectureActive() ? ecranAccord(ctx, e) : ecranRecopie(ctx, e, '')), 'primaire'),
        bouton("Non, je l'encadre autrement", () => ecranCadrage(ctx, e), 'plein'),
        bouton('Reprendre une photo', () => ecranChoix(ctx), 'plein')));
  }

  /* ---------- 3 bis. accord avant l'envoi, puis lecture ---------- */
  function ecranAccord(ctx, e) {
    montrer(
      h('div', { class: 'entete' }, h('span', { class: 'doux' }, 'Lire mon équation')),
      h('h1', {}, 'Je la lis pour toi ?'),
      h('div', { class: 'carte' },
        h('p', {}, "Pour lire ton écriture, j'envoie seulement l'équation encadrée à un service d'intelligence artificielle."),
        h('img', { src: e.extrait, alt: "Ce qui sera envoyé : l'équation que tu as encadrée", class: 'photo-extrait' }),
        h('p', { class: 'doux' }, 'Rien d\'autre ne part. Elle est effacée après la lecture. Tu confirmes ensuite le résultat.')),
      h('div', { class: 'aideguide' },
        bouton("D'accord, lis-la", () => ecranLecture(ctx, e), 'primaire'),
        bouton('Non, je la tape moi-même', () => ecranRecopie(ctx, e, ''), 'plein'),
        bouton('Retour', () => ecranConfirmation(ctx, e), 'plein')));
  }
  async function ecranLecture(ctx, e) {
    montrer(h('div', { class: 'entete' }, h('span', { class: 'doux' }, 'Lecture en cours')), h('h1', {}, "Je lis ton équation…"),
      h('div', { class: 'carte' }, h('img', { src: e.extrait, alt: "L'équation en cours de lecture", class: 'photo-extrait' }), h('p', { class: 'doux', role: 'status' }, 'Ça prend quelques secondes.')));
    const r = await ui.lecture.lire(e.extrait);
    if (r.texte) ecranVerification(ctx, e, r.texte, true); else ecranRecopie(ctx, e, '', r.refus);
  }

  /* ---------- 4. la recopier avec le clavier, photo toujours visible ---------- */
  function ecranRecopie(ctx, e, texte, message) {
    const alerte = h('div', { class: 'alerte', role: 'alert', hidden: !message }, message || '');
    const verifier = (t) => {
      try { P.lireEquation(t); } catch (err) { if (err instanceof P.ErreurLecture) { alerte.hidden = false; alerte.textContent = err.message; return; } throw err; }
      ecranVerification(ctx, e, t);
    };
    const s = ui.saisie('equation', verifier);
    if (texte) { s.champ.value = texte; s.champ.dispatchEvent(new Event('input')); }
    montrer(
      h('div', { class: 'entete' }, h('span', { class: 'doux' }, 'Recopier mon équation'), bouton('Retour', () => ecranConfirmation(ctx, e), 'petit')),
      h('div', { class: 'photo-fixe' }, h('img', { src: e.extrait, alt: "Ton équation sur la photo", class: 'photo-extrait' })),
      h('p', { class: 'doux' }, lectureActive() ? 'La photo reste au-dessus. Tape ton équation avec le clavier.' : "Je ne sais pas encore lire l'écriture à la main. Recopie l'équation avec le clavier : la photo reste au-dessus."),
      h('div', { class: 'carte' }, h('div', { class: 'unite' }, 'Ton équation'), s.champ, s.vue, s.clavier, s.natif, alerte,
        bouton('Vérifier mon écriture', () => { if (s.champ.value.trim()) verifier(s.champ.value); else { alerte.hidden = false; alerte.textContent = "Tape d'abord l'équation."; } }, 'primaire')));
    s.champ.focus();
  }

  /* ---------- 5. dernière confirmation : la photo et ce qui a été lu, côte à côte ---------- */
  function ecranVerification(ctx, e, texte, lue) {
    const alerte = h('div', { class: 'alerte', role: 'alert', hidden: true });
    montrer(
      h('div', { class: 'entete' }, h('span', { class: 'doux' }, 'Dernière vérification')),
      h('h1', {}, 'Même équation ?'),
      h('div', { class: 'carte' }, h('div', { class: 'unite' }, 'Sur ta photo'), h('img', { src: e.extrait, alt: 'Ton équation sur la photo', class: 'photo-extrait' }),
        h('div', { class: 'unite', style: 'margin-top:14px' }, lue ? "Ce que j'ai lu" : "Ce que tu as tapé"), h('p', { class: 'etat' }, P.joli(texte)),
        h('p', {}, lue ? "Je peux me tromper. C'est exactement la même équation ?" : 'Est-ce exactement la même équation ?'), alerte),
      h('div', { class: 'aideguide' },
        bouton("Oui, guide-moi", () => { const m = ctx.valider(texte); if (m) { alerte.hidden = false; alerte.textContent = m; } }, 'primaire'),
        bouton('Non, je corrige', () => ecranRecopie(ctx, e, texte), 'plein')));
  }

  /* ctx.retour : revenir à l'écran de saisie ; ctx.valider(texte) : lance le guide, renvoie un message si l'équation est refusée. */
  ui.photo = { demarrer: (ctx) => ecranChoix(ctx) };
})();
