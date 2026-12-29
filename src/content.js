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

// Le lendemain du concert, la page annonce d'elle-même que la prochaine date est à venir.
export const concert = {
  debut: '2027-05-07T20:30:00',
  lieu: 'Salle Quai 9, Lanester',
};

export const contact = {
  email: 'munozic@orange.fr',
  // Clé Web3Forms : elle désigne l'adresse qui reçoit les messages du formulaire. Elle est publique, ce n'est pas un mot de passe.
  cle: '50cfd39e-fc43-479c-bca2-336101541f7e',
};
