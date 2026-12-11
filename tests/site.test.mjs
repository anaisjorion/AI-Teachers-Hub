// TEST 2 — Chaque page du site d'origine existe dans le nouveau site
// et contient tout son texte, mot pour mot.
//
// Ces tests lisent le site construit (dossier out/, produit par « npm run build »).

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { OUT, ref, htmlFileFor, NOT_BUILT } from './lib/reference.mjs';
import { htmlToText } from './lib/text.mjs';

const built = existsSync(OUT);
const textCache = new Map();
function pageText(route) {
  if (!textCache.has(route)) {
    const file = htmlFileFor(route);
    textCache.set(route, file ? htmlToText(readFileSync(file, 'utf8')) : null);
  }
  return textCache.get(route);
}

/** Vérifie qu'une page existe et contient chaque bloc de texte attendu. */
function assertPageContains(route, blocks, what) {
  assert.ok(built, NOT_BUILT);
  const text = pageText(route);
  assert.ok(text !== null, `La page ${route} n'existe pas dans le nouveau site.`);
  const missing = blocks.filter((b) => !text.includes(b));
  assert.deepEqual(missing, [], `${missing.length} passage(s) de ${what} manquent ou ont été modifiés sur ${route}`);
}

describe('Pages du site', () => {
  for (const page of ref('pages.json')) {
    test(`${page.route} — « ${page.title} »`, () => {
      assertPageContains(page.route, [page.title, ...page.blocks], `la page d'origine`);
    });
  }
});

describe('Google Docs intégrés', () => {
  for (const doc of ref('gdocs.json')) {
    test(`${doc.route} — document « ${doc.doc} »`, () => {
      assertPageContains(doc.route, doc.blocks, `« ${doc.doc} »`);
    });
  }
});

describe('Textes fixes des applications intégrées', () => {
  for (const name of ['prompts.json', 'tool-chooser.json']) {
    const app = ref(name);
    test(`${app.route} — textes de ${app.source.split('/').pop()}`, () => {
      assertPageContains(app.route, app.staticBlocks, "l'application d'origine");
    });
  }
});
