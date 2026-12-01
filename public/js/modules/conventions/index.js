import { session } from '../../core/session.js';
import { afficherListe } from './liste.js';
import { afficherFormulaire } from './formulaire.js';
import { afficherFiche } from './fiche.js';

/*
 * Appelé par le routeur du socle (public/index.html) avec le conteneur #app-content.
 * Sous-routes lues dans le hash :
 *   #conventions                liste (selon le rôle)
 *   #conventions/nouvelle       formulaire en étapes (création)
 *   #conventions/<id>           fiche : statut, informations, historique
 *   #conventions/<id>/modifier  reprise d'un brouillon ou d'une convention à corriger
 */
export async function monter(conteneur) {
  const [, a, b] = location.hash.slice(1).split('/');
  const role = session.getCurrentRole();

  // Zone neuve à chaque affichage : si l'utilisateur navigue pendant un chargement,
  // l'ancienne zone n'est plus dans la page (isConnected = false) et ses réponses sont ignorées.
  const vue = document.createElement('div');
  conteneur.replaceChildren(vue);

  try {
    if (a === 'nouvelle') await afficherFormulaire(vue, role, null);
    else if (a && /^\d+$/.test(a) && b === 'modifier') await afficherFormulaire(vue, role, a);
    else if (a && /^\d+$/.test(a)) await afficherFiche(vue, role, a);
    else await afficherListe(vue, role);
  } catch (err) {
    console.error('Module conventions :', err);
    if (vue.isConnected) {
      vue.innerHTML = `<div class="px-4 py-3 rounded-lg border bg-red-50 text-red-800 border-red-200 text-sm">
        Une erreur est survenue à l'affichage de cette page.</div>`;
    }
  }
}