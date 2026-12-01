import { session } from '../../core/session.js';
import { afficherEntreprises } from './entreprises.js';
import { afficherCandidatures } from './candidatures.js';

/*
 * Appelé par le routeur du socle avec le conteneur #app-content. Sous-routes :
 *   #entreprises                              liste, recherche, formulaire, validation
 *   #entreprises/candidatures                 « Mes candidatures »
 *   #entreprises/candidatures/<id>            détail d'une candidature
 *   #entreprises/candidatures/nouvelle[/<id>] nouveau formulaire (entreprise présélectionnée)
 */
export async function monter(conteneur) {
  const [, section, a, b] = location.hash.slice(1).split('/');
  const role = session.getCurrentRole();
  const surCandidatures = section === 'candidatures';

  const actif = 'border-b-2 border-indigo-600 text-indigo-700';
  const inactif = 'text-slate-500 hover:text-slate-800';

  conteneur.innerHTML = `
    <div class="flex gap-6 border-b border-slate-200 mb-6">
      <a href="#entreprises" class="pb-3 text-sm font-medium ${surCandidatures ? inactif : actif}">Entreprises</a>
      <a href="#entreprises/candidatures" class="pb-3 text-sm font-medium ${surCandidatures ? actif : inactif}">
        ${role === 'etudiant' ? 'Mes candidatures' : 'Candidatures'}
      </a>
    </div>
    <div id="module-vue"></div>`;

  // Zone neuve à chaque affichage : si l'utilisateur navigue pendant un chargement,
  // l'ancienne zone n'est plus dans la page (isConnected = false) et ses réponses sont ignorées.
  const vue = conteneur.querySelector('#module-vue');

  try {
    if (surCandidatures) {
      await afficherCandidatures(vue, role, {
        id: a && /^\d+$/.test(a) ? a : null,
        nouvelle: a === 'nouvelle',
        entrepriseId: b && /^\d+$/.test(b) ? b : null
      });
    } else {
      await afficherEntreprises(vue, role);
    }
  } catch (err) {
    console.error('Module entreprises :', err);
    if (vue.isConnected) {
      vue.innerHTML = `<div class="px-4 py-3 rounded-lg border bg-red-50 text-red-800 border-red-200 text-sm">
        Une erreur est survenue à l'affichage de cette page.</div>`;
    }
  }
}