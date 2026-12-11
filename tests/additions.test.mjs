// TEST 5 — Les contenus ajoutés à la demande de la responsable restent mot pour mot.
//
// Référence : tests/additions/additions.json, produit par « npm run additions ».
// Si un ajout a été modifié À SA DEMANDE, relancer « npm run additions » et enregistrer
// la nouvelle photographie dans un enregistrement Git séparé. Sinon, corriger le site.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { OUT, htmlFileFor, NOT_BUILT } from './lib/reference.mjs';
import { htmlToText } from './lib/text.mjs';
import { collectAdditions, ADDITIONS_FILE } from './lib/additions.mjs';

const saved = existsSync(ADDITIONS_FILE) ? JSON.parse(readFileSync(ADDITIONS_FILE, 'utf8')) : [];

test('Les ajouts dans content/pages/ correspondent à la photographie enregistrée', () => {
  assert.ok(existsSync(ADDITIONS_FILE), 'tests/additions/additions.json manque : lancer « npm run additions ».');
  assert.deepEqual(
    collectAdditions(),
    saved,
    'Un contenu ajouté a été modifié, supprimé ou ajouté sans photographie. ' +
      'Si la responsable l\'a demandé : « npm run additions », puis enregistrement Git séparé. Sinon : corriger content/pages/.',
  );
});

describe('Ajouts visibles dans le site construit', () => {
  for (const a of saved) {
    test(`${a.route} — ajouts sur « ${a.title} »`, () => {
      assert.ok(existsSync(OUT), NOT_BUILT);
      const file = htmlFileFor(a.route);
      assert.ok(file, `La page ${a.route} n'existe pas dans le nouveau site.`);
      const html = readFileSync(file, 'utf8');
      const text = htmlToText(html);
      // Le texte, mot pour mot et dans l'ordre.
      let pos = 0;
      const missing = [];
      for (const b of a.blocks) {
        const i = text.indexOf(b, pos);
        if (i < 0) missing.push(b);
        else pos = i + b.length;
      }
      assert.deepEqual(missing, [], `${missing.length} passage(s) ajouté(s) manquent, ont été modifiés ou ont changé de place sur ${a.route}`);
      // Les liens et les intégrations (présentation Canva…).
      const lost = [...a.links.map((h) => `href="${h}"`), ...a.embeds.map((s) => `src="${s}"`)].filter((x) => !html.includes(x));
      assert.deepEqual(lost, [], `Lien(s) ou intégration(s) manquant(s) sur ${a.route}`);
    });
  }
});
