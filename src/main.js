import { tarifs, concert, contact } from './content.js';
import { tempo, tempoName, tick, onBeat } from './tempo.js';
import { clic, unlock } from './audio.js';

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

/* Métronome */
const bpm = $('#bpm');
const readBpm = () => {
  tempo.bpm = +bpm.value;
  $('#tempo-nom').textContent = tempoName(tempo.bpm);
  $('#tempo-val').textContent = tempo.bpm;
};
bpm.addEventListener('input', readBpm);
readBpm();
$('#clic').addEventListener('click', (e) => {
  tempo.click = !tempo.click;
  if (tempo.click) unlock();
  e.currentTarget.setAttribute('aria-pressed', tempo.click);
  e.currentTarget.textContent = tempo.click ? 'Couper le métronome' : 'Écouter le métronome';
});
onBeat((n) => { if (tempo.click && !document.hidden) clic(n % 4 === 0); });

/* Tarifs */
$('#grille').innerHTML = [
  ['Cours individuel', 'Élève mineur résidant à Lanester', tarifs.coursMineurLanester, 'par mois'],
  ['Cours individuel', 'Élève majeur, ou résidant ailleurs', tarifs.coursAutre, 'par mois'],
  ['Orchestre', 'En plus des cours individuels', tarifs.orchestreEleve, 'par an'],
  ['Orchestre', 'Sans cours individuel', tarifs.orchestreSeul, 'par an'],
  ["Adhésion à l'association", 'Une seule pour toute la famille', tarifs.adhesion, 'par an'],
].map(([a, b, prix, unite]) => `<div><dt><strong>${a}</strong>${b}</dt><dd>${prix} €<small>${unite}</small></dd></div>`).join('');

const calc = $('#calc');
function estimate() {
  const { age, ville, formule } = Object.fromEntries(new FormData(calc));
  const mensuel = age === 'mineur' && ville === 'lanester' ? tarifs.coursMineurLanester : tarifs.coursAutre;
  const lignes = [];
  let total = tarifs.adhesion;
  if (formule !== 'orchestre') {
    total += mensuel * tarifs.mois;
    lignes.push(`${tarifs.mois} mois de cours à ${mensuel} €`);
  }
  if (formule !== 'cours') {
    const prix = formule === 'deux' ? tarifs.orchestreEleve : tarifs.orchestreSeul;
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
$('#message').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const corps = `${f.texte}\n\n${f.nom}${f.tel ? `\n${f.tel}` : ''}`;
  location.href = `mailto:${contact.email}?subject=${encodeURIComponent(`Demande d'information : ${f.instrument}`)}&body=${encodeURIComponent(corps)}`;
  $('#m-note').textContent = `Rien ne s'ouvre ? Écrivez directement à ${contact.email}.`;
});

/* Défilement */
const phrase = $('#phrase');
phrase.innerHTML = phrase.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' ');
const words = [...phrase.children];
const section = $('#instruments');
const cards = [...document.querySelectorAll('.cards article')];
const tabs = [...document.querySelectorAll('.tabs button')];
const orchestre = $('.orchestre figure');
const soufflet = $('.soufflet');
const clamp = (v) => Math.min(1, Math.max(0, v));

let shown = -1;
function show(i) {
  if (i === shown) return;
  shown = i;
  section.dataset.i = i;
  cards.forEach((c, k) => c.classList.toggle('on', k === i));
  tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === i));
}
show(0);
tabs.forEach((t, i) => t.addEventListener('click', () => {
  const track = section.offsetHeight - innerHeight;
  scrollTo({ top: section.offsetTop + (track * (i + 0.3)) / 3 });
}));

let hero;
let instruments;
function onScroll() {
  const vh = innerHeight;
  const s = section.getBoundingClientRect();
  const progress = clamp(-s.top / (s.height - vh)) * 3;
  if (instruments) instruments.progress = progress;
  // Le texte change au milieu du passage d'un instrument à l'autre.
  show(Math.min(2, Math.floor(progress + 0.16)));
  if (still) return;
  const p = phrase.getBoundingClientRect();
  const lit = clamp((vh * 0.86 - p.top) / (p.height + vh * 0.3)) * words.length;
  words.forEach((w, i) => w.classList.toggle('off', i > lit));
  orchestre.style.setProperty('--p', clamp((vh - orchestre.getBoundingClientRect().top) / (vh * 0.85)).toFixed(3));
  soufflet.style.setProperty('--p', clamp((vh * 0.98 - soufflet.getBoundingClientRect().top) / (vh * 0.55)).toFixed(3));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* 3D : chargée après le texte ; sans WebGL, la page reste complète avec le logo dessiné. */
(async () => {
  try {
    const [{ createHero }, { createInstruments }] = await Promise.all([
      import('./scenes/hero.js'), import('./scenes/instruments.js'),
    ]);
    hero = createHero($('#scene-logo'), still);
    instruments = createInstruments($('#scene-instruments'), still);
  } catch (err) {
    console.warn('Animations 3D indisponibles :', err);
    document.documentElement.classList.add('no3d');
    return;
  }
  onScroll();
  onBeat((n) => { if (!still) { hero.beat(n); instruments.beat(n); } });
  requestAnimationFrame(function frame(now) {
    const dt = tick(now);
    if (hero.visible) hero.update(dt);
    if (instruments.visible) instruments.update(dt);
    requestAnimationFrame(frame);
  });
})();
