import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

const routes = new Map([
  ["index.html", 'id="calculateur"'],
  ["confidentialite/index.html", "Données du calculateur"],
  ["404.html", "404"],
]);

for (const [file, marker] of routes) {
  const html = await readFile(join("out", file), "utf8");
  if (!html.includes(marker) || !html.includes('lang="fr"')) {
    throw new Error(`out/${file} : contenu statique attendu absent`);
  }
  for (const match of html.matchAll(/(?:src|href)="\/_next\/([^"?#]+)"/g)) {
    await access(join("out", "_next", match[1]));
  }
}

await readFile(join("out", "_headers"), "utf8");
console.log(
  "Export vérifié : accueil, confidentialité, 404, ressources Next.js et en-têtes Pages.",
);
