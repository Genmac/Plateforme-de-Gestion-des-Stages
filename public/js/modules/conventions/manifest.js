// Manifeste du module C : Stages & Conventions
import { monter } from './index.js';

export const manifest = {
  id: 'conventions',
  label: 'Conventions',
  route: '#conventions',
  roles: ['admin', 'responsable', 'etudiant', 'entreprise'],
  monter
};