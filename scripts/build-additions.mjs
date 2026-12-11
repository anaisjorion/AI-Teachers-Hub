// Photographie les contenus ajoutés à la demande de la responsable sur les pages vides de l'original.
//
//   npm run additions
//
// À lancer UNIQUEMENT après un ajout ou une modification demandé(e) par la responsable,
// puis enregistrer tests/additions/additions.json dans un enregistrement Git séparé qui l'explique.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { collectAdditions, ADDITIONS_FILE } from '../tests/lib/additions.mjs';

const additions = collectAdditions();
mkdirSync(dirname(ADDITIONS_FILE), { recursive: true });
writeFileSync(ADDITIONS_FILE, JSON.stringify(additions, null, 2) + '\n');
console.log(`Ajouts photographiés : ${additions.length} page(s)`);
for (const a of additions) {
  console.log(`  ${a.route} — ${a.blocks.length} bloc(s) de texte, ${a.links.length} lien(s), ${a.embeds.length} intégration(s)`);
}
