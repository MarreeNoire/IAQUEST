import { readdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

// Installe toutes les leçons de scripts/lessons dans la base pointée par
// DATABASE_URL, sans passer par Supabase. Sert pour un déploiement où le
// contenu éditorial n'est pas disponible dans Supabase.
const dir = join("scripts", "lessons");
const entries = readdirSync(dir).filter((name) => name.endsWith(".mjs")).sort();
const modules = entries.filter((name) => !/^\d{3}-/.test(name));
const files = entries.filter((name) => /^\d{3}-.*\.mjs$/.test(name));

if (files.length === 0) {
  console.error("Aucun module de leçon dans scripts/lessons.");
  process.exit(1);
}

function run(script, file) {
  const result = spawnSync(process.execPath, [join("scripts", script), join(dir, file)], { stdio: "inherit" });
  if (result.status !== 0) {
    console.error(`Échec sur ${file}.`);
    process.exit(result.status ?? 1);
  }
}

// Les parcours vides d'abord (claude-101), puis les leçons qui les remplissent.
for (const file of modules) run("create-module.mjs", file);
for (const file of files) run("insert-lesson.mjs", file);

console.log(`${modules.length} parcours et ${files.length} module(s) de leçon importé(s).`);
