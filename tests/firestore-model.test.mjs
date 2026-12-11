// TEST 4 — Ranger les prompts dans Firestore puis les relire ne change rien.
// (Test sans réseau : il vérifie la conversion utilisée par le script d'envoi et par le site.)

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { ROOT, readJson } from './lib/reference.mjs';
import { toFirestore, fromFirestore } from '../lib/prompts-model.js';

const library = readJson(join(ROOT, 'content', 'prompts.json'));

test('content/prompts.json → Firestore → site : contenu identique, champ par champ', () => {
  const docs = toFirestore(library);
  // Firestore ne garantit pas l'ordre de lecture : on mélange avant de relire.
  const shuffled = { ...docs, prompts: [...docs.prompts].reverse(), categories: [...docs.categories].reverse() };
  assert.deepEqual(fromFirestore(shuffled), library);
});

test('35 documents « prompts », 7 « categories » et 1 « config/library »', () => {
  const docs = toFirestore(library);
  assert.equal(docs.prompts.length, 35);
  assert.equal(new Set(docs.prompts.map((d) => d.id)).size, 35, 'identifiants uniques');
  assert.equal(docs.categories.length, 7);
  assert.equal(docs.config.id, 'library');
});
