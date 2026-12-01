// Documentation Swagger du module C (Stages & Conventions).
// Fusionné automatiquement dans src/config/swagger.js (voir la fin de ce fichier).

const parametreId = (nom = "id", description = "Identifiant numérique") => ({
  name: nom,
  in: "path",
  required: true,
  description,
  schema: { type: "integer" },
});

const reponseErreur = (description) => ({
  description,
  content: {
    "application/json": { schema: { $ref: "#/components/schemas/Erreur" } },
  },
});

const reponseOk = (description, schema) => ({
  description,
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: schema,
        },
      },
    },
  },
});

const reponsesCommunes = {
  401: reponseErreur("Authentification manquante"),
  403: reponseErreur("Rôle insuffisant"),
};

const corpsJson = (schema, requis = true) => ({
  required: requis,
  content: { "application/json": { schema } },
});

const STATUTS_CONVENTION = [
  "brouillon",
  "soumise",
  "validee",
  "refusee",
  "a_corriger",
];
const ORIGINES = ["initiative_etudiant", "envoi_departement", "demande_entreprise"];

const schemas = {
  Convention: {
    type: "object",
    properties: {
      id: { type: "integer" },
      stage_id: { type: "integer" },
      statut: { type: "string", enum: STATUTS_CONVENTION },
      motif: {
        type: "string",
        nullable: true,
        description: "Renseigné en cas de refus ou de correction",
      },
      soumise_le: { type: "string", format: "date-time", nullable: true },
      etudiant_id: { type: "integer" },
      etudiant: { type: "string" },
      entreprise_id: { type: "integer", nullable: true },
      entreprise: { type: "string", nullable: true },
      tuteur_id: { type: "integer", nullable: true },
      tuteur: { type: "string", nullable: true },
      encadrant_id: { type: "integer", nullable: true },
      encadrant: { type: "string", nullable: true },
      candidature_id: {
        type: "integer",
        nullable: true,
        description: "Lien par identifiant, sans clé étrangère",
      },
      origine: { type: "string", enum: ORIGINES },
      sujet: { type: "string", nullable: true },
      missions: { type: "string", nullable: true },
      gratification: { type: "number", nullable: true },
      date_debut: { type: "string", format: "date", nullable: true },
      date_fin: { type: "string", format: "date", nullable: true },
      statut_stage: { type: "string", enum: ["actif", "termine", "annule"] },
      created_at: { type: "string", format: "date-time" },
      updated_at: { type: "string", format: "date-time" },
    },
  },
  ConventionEntree: {
    type: "object",
    description:
      "Tous les champs sont facultatifs pour un brouillon ; les champs obligatoires sont vérifiés à la soumission.",
    properties: {
      entreprise_id: { type: "integer" },
      tuteur_id: {
        type: "integer",
        description: "Utilisateur de rôle « entreprise »",
      },
      candidature_id: { type: "integer" },
      origine: { type: "string", enum: ORIGINES },
      sujet: { type: "string" },
      missions: { type: "string" },
      gratification: { type: "number", minimum: 0 },
      date_debut: { type: "string", format: "date" },
      date_fin: {
        type: "string",
        format: "date",
        description: "Postérieure à date_debut",
      },
    },
  },
  HistoriqueConvention: {
    type: "object",
    properties: {
      ancien_statut: { type: "string", nullable: true },
      nouveau_statut: { type: "string" },
      commentaire: { type: "string", nullable: true },
      change_par: { type: "integer", nullable: true },
      auteur: { type: "string", nullable: true },
      change_le: { type: "string", format: "date-time" },
    },
  },
};

const paths = {
  "/conventions": {
    get: {
      summary: "Lister les conventions",
      description:
        "Étudiant : les siennes. Tuteur (`entreprise`) : celles où il est désigné. " +
        "Responsable : celles de ses stages. Admin : toutes. `a_traiter=true` ne garde que les conventions soumises.",
      tags: ["Conventions"],
      parameters: [
        {
          name: "a_traiter",
          in: "query",
          description: "true : conventions en attente de décision",
          schema: { type: "boolean" },
        },
        {
          name: "statut",
          in: "query",
          schema: { type: "string", enum: STATUTS_CONVENTION },
        },
      ],
      responses: {
        200: reponseOk("Liste des conventions", {
          type: "array",
          items: { $ref: "#/components/schemas/Convention" },
        }),
        ...reponsesCommunes,
      },
    },
    post: {
      summary: "Créer un stage et sa convention en brouillon (étudiant)",
      description:
        "Les champs obligatoires ne sont pas exigés pour un brouillon. Un seul stage actif par étudiant.",
      tags: ["Conventions"],
      requestBody: corpsJson(
        { $ref: "#/components/schemas/ConventionEntree" },
        false,
      ),
      responses: {
        201: reponseOk("Brouillon créé", {
          $ref: "#/components/schemas/Convention",
        }),
        400: reponseErreur(
          "Format invalide ou dates incohérentes (VALIDATION_ERROR, INVALID_DATES)",
        ),
        409: reponseErreur("Stage actif déjà existant (ACTIVE_STAGE_EXISTS)"),
        422: reponseErreur(
          "Entreprise introuvable ou tuteur invalide (ENTREPRISE_NOT_FOUND, INVALID_TUTOR)",
        ),
        ...reponsesCommunes,
      },
    },
  },
  "/conventions/options": {
    get: {
      summary: "Données du formulaire de convention",
      description:
        "Entreprises disposant d'un compte tuteur ; liste des encadrants pour admin / responsable.",
      tags: ["Conventions"],
      responses: {
        200: reponseOk("Options", {
          type: "object",
          properties: {
            entreprises: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "integer" },
                  raison_sociale: { type: "string" },
                  tuteur_id: { type: "integer" },
                },
              },
            },
            encadrants: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "integer" },
                  nom: { type: "string" },
                },
              },
            },
          },
        }),
        ...reponsesCommunes,
      },
    },
  },
  "/conventions/{id}": {
    get: {
      summary: "Fiche d'une convention avec historique",
      description:
        "404 si la convention n'est pas visible pour le rôle (existence non révélée).",
      tags: ["Conventions"],
      parameters: [parametreId()],
      responses: {
        200: reponseOk("Convention détaillée", {
          allOf: [
            { $ref: "#/components/schemas/Convention" },
            {
              type: "object",
              properties: {
                historique: {
                  type: "array",
                  items: { $ref: "#/components/schemas/HistoriqueConvention" },
                },
              },
            },
          ],
        }),
        404: reponseErreur("Introuvable ou non visible"),
        ...reponsesCommunes,
      },
    },
    put: {
      summary: "Modifier ou reprendre un brouillon (étudiant propriétaire)",
      description:
        "Possible pour les statuts « brouillon » et « a_corriger » uniquement.",
      tags: ["Conventions"],
      parameters: [parametreId()],
      requestBody: corpsJson({ $ref: "#/components/schemas/ConventionEntree" }),
      responses: {
        200: reponseOk("Convention modifiée", {
          $ref: "#/components/schemas/Convention",
        }),
        400: reponseErreur("Format invalide ou dates incohérentes"),
        404: reponseErreur("Introuvable ou appartenant à un autre étudiant"),
        409: reponseErreur("Convention verrouillée (LOCKED)"),
        422: reponseErreur("Entreprise introuvable ou tuteur invalide"),
        ...reponsesCommunes,
      },
    },
  },
  "/conventions/{id}/soumettre": {
    post: {
      summary: "Soumettre la convention (étudiant propriétaire)",
      description:
        "Vérifie les champs obligatoires. Notifie le tuteur et l'encadrant (à défaut, les administrateurs).",
      tags: ["Conventions"],
      parameters: [parametreId()],
      responses: {
        200: reponseOk("Convention soumise", {
          $ref: "#/components/schemas/Convention",
        }),
        404: reponseErreur("Introuvable ou appartenant à un autre étudiant"),
        409: reponseErreur("Convention verrouillée (LOCKED)"),
        422: reponseErreur(
          "Champs obligatoires manquants (INCOMPLETE, champ error.manquants)",
        ),
        ...reponsesCommunes,
      },
    },
  },
  "/conventions/{id}/decision": {
    patch: {
      summary:
        "Valider, refuser ou demander une correction (encadrant du stage ou admin)",
      description:
        "Uniquement sur une convention « soumise ». Le motif est obligatoire pour `refusee` et `a_corriger`. L'étudiant est notifié.",
      tags: ["Conventions"],
      parameters: [parametreId()],
      requestBody: corpsJson({
        type: "object",
        required: ["decision"],
        properties: {
          decision: {
            type: "string",
            enum: ["validee", "refusee", "a_corriger"],
          },
          motif: { type: "string" },
        },
      }),
      responses: {
        200: reponseOk("Décision enregistrée", {
          $ref: "#/components/schemas/Convention",
        }),
        400: reponseErreur(
          "Décision invalide ou motif manquant (MOTIF_REQUIRED)",
        ),
        404: reponseErreur("Introuvable ou stage non affecté à cet encadrant"),
        409: reponseErreur("Convention non soumise (NOT_SUBMITTED)"),
        ...reponsesCommunes,
      },
    },
  },
  "/stages/{id}/encadrant": {
    patch: {
      summary:
        "Affecter un encadrant académique à un stage (admin / responsable)",
      description:
        "L'encadrant doit avoir le rôle `responsable`. L'encadrant et l'étudiant sont notifiés.",
      tags: ["Stages"],
      parameters: [parametreId("id", "Identifiant du stage")],
      requestBody: corpsJson({
        type: "object",
        required: ["encadrant_id"],
        properties: { encadrant_id: { type: "integer" } },
      }),
      responses: {
        200: reponseOk("Encadrant affecté", {
          type: "object",
          properties: {
            id: { type: "integer" },
            etudiant_id: { type: "integer" },
            encadrant_id: { type: "integer" },
          },
        }),
        400: reponseErreur("encadrant_id manquant"),
        404: reponseErreur("Stage introuvable"),
        422: reponseErreur("Encadrant invalide (INVALID_SUPERVISOR)"),
        ...reponsesCommunes,
      },
    },
  },
};

module.exports = { paths, schemas };