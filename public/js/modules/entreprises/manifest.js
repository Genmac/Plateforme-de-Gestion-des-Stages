// Manifeste du module B : Entreprises & Candidatures
import { monter } from './index.js';

export const manifest = {
  id: 'entreprises',
  label: 'Entreprises & Candidatures',
  route: '#entreprises',
  roles: ['admin', 'responsable', 'etudiant'],
  monter
};