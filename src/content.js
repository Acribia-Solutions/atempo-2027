// Les informations qui changent d'une saison à l'autre sont toutes ici.

export const tarifs = {
  coursMineurLanester: 37, // € par mois, élève mineur résidant à Lanester
  coursAutre: 53, // € par mois, élève majeur ou ne résidant pas à Lanester
  adhesion: 35, // € par famille et par an
  orchestreDebutant: 50, // € par an, moins de 15 ans, toujours en plus des cours
  orchestreEleve: 70, // € par an, ado ou adulte déjà inscrit aux cours
  orchestreSeul: 110, // € par an, adulte sans cours individuel
  mois: 10, // de septembre à juin
};

// Mettre la nouvelle date suffit : la page annonce le concert tant qu'il n'est pas passé,
// puis affiche d'elle-même la période du prochain (`prochain`).
export const concert = {
  debut: '2026-05-16T20:30:00',
  prochain: 'mai 2027', // période annoncée tant que la date n'est pas fixée
  titre: 'Best of des 30 ans',
  lieu: 'Salle Quai 9, Lanester',
  entrees: [
    ["Jusqu'à 6 ans", 'Gratuit'],
    ['De 7 à 12 ans', '5 €'],
    ['À partir de 13 ans', '9 €'],
  ],
};

export const contact = {
  email: 'munozic@orange.fr',
  // Clé Web3Forms : elle désigne l'adresse qui reçoit les messages du formulaire. Elle est publique, ce n'est pas un mot de passe.
  cle: '50cfd39e-fc43-479c-bca2-336101541f7e',
};
