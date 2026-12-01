import comptesManifest from "../modules/comptes/manifest.js";
import { manifest as entreprises } from "../modules/entreprises/manifest.js";
import { manifest as conventions } from "../modules/conventions/manifest.js";

export const modulesManifest = [
  // Socle commun
  {
    id: "accueil",
    label: "Tableau de bord",
    route: "#accueil",
    roles: ["admin", "responsable", "etudiant", "entreprise"],
  },

  // Module A (Comptes & Utilisateurs)
  comptesManifest,

  // Module B (Entreprises & Candidatures)
  entreprises,

  // Module C (Stages & Conventions)
  conventions,
];