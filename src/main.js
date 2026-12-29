import { tarifs, concert, contact } from './content.js';

const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Menu */
const menu = $('#menu');
const burger = $('.burger');
const setMenu = (open) => {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.textContent = open ? 'Fermer' : 'Menu';
};
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', () => setMenu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* Tarifs */
$('#grille').innerHTML = [
  ['Cours individuel', 'Élève mineur résidant à Lanester', tarifs.coursMineurLanester, 'par mois'],
  ['Cours individuel', 'Élève majeur, ou résidant ailleurs', tarifs.coursAutre, 'par mois'],
  ['Orchestre des débutants', 'Moins de 15 ans, en plus des cours', tarifs.orchestreDebutant, 'par an'],
  ['Orchestre', 'Ados et adultes, en plus des cours', tarifs.orchestreEleve, 'par an'],
  ['Orchestre seul', 'Adultes, sans cours individuel', tarifs.orchestreSeul, 'par an'],
  ["Adhésion à l'association", 'Une seule pour toute la famille', tarifs.adhesion, 'par an'],
].map(([a, b, prix, unite]) => `<div><dt><strong>${a}</strong>${b}</dt><dd>${prix} €<small>${unite}</small></dd></div>`).join('');

const calc = $('#calc');
function estimate() {
  // L'orchestre sans cours est réservé aux adultes.
  const seul = $('#c-orchestre');
  seul.disabled = !$('#c-adulte').checked;
  if (seul.disabled && seul.checked) $('#c-deux').checked = true;
  const { age, ville, formule } = Object.fromEntries(new FormData(calc));
  const mensuel = age !== 'adulte' && ville === 'lanester' ? tarifs.coursMineurLanester : tarifs.coursAutre;
  const lignes = [];
  let total = tarifs.adhesion;
  if (formule !== 'orchestre') {
    total += mensuel * tarifs.mois;
    lignes.push(`${tarifs.mois} mois de cours à ${mensuel} €`);
  }
  if (formule !== 'cours') {
    const avecCours = age === 'enfant' ? tarifs.orchestreDebutant : tarifs.orchestreEleve;
    const prix = formule === 'deux' ? avecCours : tarifs.orchestreSeul;
    total += prix;
    lignes.push(`orchestre ${prix} €`);
  }
  lignes.push(`adhésion familiale ${tarifs.adhesion} €`);
  const detail = lignes.join(', ');
  $('#total').textContent = `${total} €`;
  $('#detail').textContent = `${detail[0].toUpperCase()}${detail.slice(1)}. Estimation pour un élève, de septembre à juin.`;
}
calc.addEventListener('change', estimate);
estimate();

/* Concert */
const date = new Date(concert.debut);
const jour = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const heure = `${date.getHours()} h ${String(date.getMinutes()).padStart(2, '0')}`;
const passe = Date.now() > date.getTime() + 4 * 3600e3;
$('#concert').innerHTML = `
  <div>
    <h2>${passe ? `Prochain grand concert en ${concert.prochain}` : `Grand concert, ${jour}`}</h2>
    <p class="wide">${passe
      ? `La date exacte reste à fixer. Le dernier, « ${concert.titre} », a eu lieu le ${jour} : ${concert.lieu}.`
      : `« ${concert.titre} », ${heure}. ${concert.lieu}.`}</p>
    <a class="btn" href="tel:+33782648556">${passe ? 'Appeler pour en savoir plus' : 'Réserver au 07 82 64 85 56'}</a>
  </div>
  <div><h3>${passe ? 'Entrées du dernier concert' : 'Entrées'}</h3><dl>${concert.entrees.map(([q, p]) => `<div><dt><strong>${q}</strong></dt><dd>${p}</dd></div>`).join('')}</dl></div>`;

/* Message */
$('#message').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const bouton = form.querySelector('button');
  const note = $('#m-note');
  if (bouton.disabled) return;
  const f = Object.fromEntries(new FormData(form));
  bouton.disabled = true;
  bouton.textContent = 'Envoi en cours';
  note.textContent = '';
  try {
    const r = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        access_key: contact.cle,
        subject: `Site A Tempo : ${f.instrument}, ${f.nom}`,
        from_name: 'Site A Tempo',
        name: f.nom,
        email: f.email, // « Répondre » écrit directement au visiteur
        Téléphone: f.tel,
        Adresse: f.adresse || 'Non indiquée',
        Instrument: f.instrument,
        message: f.texte,
        botcheck: Boolean(f.botcheck),
      }),
    });
    const { success } = await r.json();
    if (!success) throw new Error(`Refus du service (${r.status})`);
    form.reset();
    note.textContent = 'Merci, votre message est envoyé. Nous vous répondrons par e-mail ou par téléphone.';
  } catch {
    note.textContent = `Le message n'est pas parti. Réessayez, écrivez à ${contact.email} ou appelez le 07 82 64 85 56.`;
  }
  bouton.disabled = false;
  bouton.textContent = 'Envoyer';
});

/* Défilement */
const phrase = $('#phrase');
phrase.innerHTML = phrase.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' ');
const words = [...phrase.children];
const soufflet = $('.soufflet');
const clamp = (v) => Math.min(1, Math.max(0, v));

function onScroll() {
  if (still) return;
  const vh = innerHeight;
  const p = phrase.getBoundingClientRect();
  const lit = clamp((vh * 0.86 - p.top) / (p.height + vh * 0.3)) * words.length;
  words.forEach((w, i) => w.classList.toggle('off', i > lit));
  soufflet.style.setProperty('--p', clamp((vh * 0.98 - soufflet.getBoundingClientRect().top) / (vh * 0.55)).toFixed(3));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();
