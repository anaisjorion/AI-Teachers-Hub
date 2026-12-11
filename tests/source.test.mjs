// TEST 1 — L'archive du site d'origine (source/) n'a pas bougé d'un octet,
// et la référence des tests correspond bien à cette archive.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, ref } from './lib/reference.mjs';

const SRC = join(ROOT, 'source');
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

test('le dossier source/ est intact (aucun fichier modifié, ajouté ou supprimé)', () => {
  const lock = ref('source.lock.json');
  const actual = {};
  for (const f of walk(SRC)) {
    actual[relative(SRC, f).replaceAll('\\', '/')] = createHash('sha256').update(readFileSync(f)).digest('hex');
  }
  const changed = Object.keys(lock).filter((f) => actual[f] && actual[f] !== lock[f]);
  const removed = Object.keys(lock).filter((f) => !actual[f]);
  const added = Object.keys(actual).filter((f) => !lock[f]);
  assert.deepEqual({ changed, removed, added }, { changed: [], removed: [], added: [] },
    'source/ est une archive : il ne faut jamais la modifier.');
});

test("la référence contient tout l'inventaire du site d'origine", () => {
  const pages = ref('pages.json');
  const gdocs = ref('gdocs.json');
  const lib = ref('prompts.json');
  const chooser = ref('tool-chooser.json');
  assert.equal(pages.length, 22, '22 pages');
  assert.equal(pages.filter((p) => p.empty).length, 13, '13 pages avec seulement un titre');
  assert.equal(gdocs.length, 15, '15 Google Docs intégrés');
  assert.equal(lib.prompts.length, 35, '35 prompts dans la banque');
  assert.equal(lib.followUps.length, 8, '8 relances utiles');
  assert.equal(lib.categories.length, 7, '7 compétences');
  assert.equal(chooser.tools.length, 30, "30 outils dans l'assistant");
  assert.equal(chooser.questions.length, 9, "9 questions dans l'assistant");
});
