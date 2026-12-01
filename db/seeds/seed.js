// Execute db/seeds/*.sql (ordre alphabetique) puis hache les mots de passe en clair des comptes de demo.
require("dotenv").config();

const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const { pool } = require("../../src/config/db");

async function runSeeds() {
  // Interdire le seeding de données fictives en production avant toute connexion
  if (process.env.NODE_ENV === "production") {
    console.error(
      "Seed-Message(erreur) : L'exécution des seeds est interdite en production.",
    );
    process.exitCode = 1;
    await pool.end();
    return;
  }

  // Récupérer et trier les fichiers .sql présents dans le dossier actuel
  const fichiers = fs
    .readdirSync(__dirname)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  if (fichiers.length === 0) {
    console.log("Seed-Message : Aucun fichier de seed (.sql) trouvé.");
    await pool.end();
    return;
  }

  const client = await pool.connect();

  try {
    console.log(
      "Seed-Message : Démarrage de l'insertion des données de démo...",
    );

    await client.query("BEGIN");

    // Exécuter tous les fichiers SQL dans l'ordre alphabétique
    for (const fichier of fichiers) {
      console.log(`Seed-Message : Exécution du seed : ${fichier}`);

      const sql = fs.readFileSync(path.join(__dirname, fichier), "utf8");

      await client.query(sql);

      console.log(`Seed-Message(succes) : Seed chargé : ${fichier}`);
    }

    // Hacher les mots de passe en clair des comptes de démonstration
    const { rows } = await client.query(
      "SELECT id, mot_de_passe FROM utilisateurs WHERE mot_de_passe NOT LIKE '$2%'",
    );

    const rounds = Number(process.env.BCRYPT_ROUNDS) || 10;

    for (const utilisateur of rows) {
      const hash = await bcrypt.hash(utilisateur.mot_de_passe, rounds);

      await client.query(
        "UPDATE utilisateurs SET mot_de_passe = $1, premiere_connexion = FALSE WHERE id = $2",
        [hash, utilisateur.id],
      );
    }

    console.log(`Seed-Message : ${rows.length} mot(s) de passe haché(s).`);

    await client.query("COMMIT");

    console.log(
      "Seed-Message(succes) : Tous les seeds ont été insérés avec succès !",
    );
  } catch (error) {
    await client.query("ROLLBACK");

    console.error(
      "Seed-Message(erreur) : Échec et ROLLBACK des seeds :",
      error.message,
    );

    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

runSeeds();
