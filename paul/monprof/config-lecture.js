/* Lecture de la photo par un service d'IA. Vide = fonction éteinte : Paul recopie l'équation avec le clavier.
   Pour l'allumer : adresse du petit serveur (dossier serveur/ du dépôt privé), voir serveur/LISEZMOI.md. */
globalThis.PPC = globalThis.PPC || {};
globalThis.PPC.LECTURE = { url: 'https://kisands.be/paul-lecture/lecture.php' };
/* Rapport envoyé par e-mail au parent après chaque séance. Adresse vide = aucun envoi. Le destinataire est fixé côté serveur. */
globalThis.PPC.RAPPORT = { url: 'https://kisands.be/paul-lecture/rapport.php' };
