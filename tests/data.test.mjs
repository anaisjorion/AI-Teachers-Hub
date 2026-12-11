// TEST 3 — Les données des applications (banque de prompts, catalogue d'outils)
// sont identiques à l'original, champ par champ.
//
// content/prompts.json est le fichier qui sera envoyé dans Firebase.
// content/tools.json alimente l'assistant « Quel outil choisir ? ».

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, ref, readJson } from './lib/reference.mjs';

const PROMPTS = join(ROOT, 'content', 'prompts.json');
const TOOLS = join(ROOT, 'content', 'tools.json');
const missing = (p) => `Le fichier ${p.replace(ROOT, '')} n'existe pas encore.`;

describe('Banque de prompts', () => {
  const expected = ref('prompts.json');

  test('les 7 compétences et les 4 variables communes sont identiques', () => {
    assert.ok(existsSync(PROMPTS), missing(PROMPTS));
    const data = readJson(PROMPTS);
    assert.deepEqual(data.categories, expected.categories);
    assert.deepEqual(data.commonVariables, expected.commonVariables);
  });

  test('les 8 relances utiles sont identiques', () => {
    assert.ok(existsSync(PROMPTS), missing(PROMPTS));
    assert.deepEqual(readJson(PROMPTS).followUps, expected.followUps);
  });

  test('il y a exactement 35 prompts, dans le même ordre', () => {
    assert.ok(existsSync(PROMPTS), missing(PROMPTS));
    const titles = readJson(PROMPTS).prompts.map((p) => p.title);
    assert.deepEqual(titles, expected.prompts.map((p) => p.title));
  });

  for (const p of expected.prompts) {
    test(`prompt ${p.order} — « ${p.title} » est identique (titre, description, champs, texte, conseil)`, () => {
      assert.ok(existsSync(PROMPTS), missing(PROMPTS));
      const actual = readJson(PROMPTS).prompts.find((x) => x.order === p.order);
      assert.ok(actual, `Le prompt n°${p.order} est absent.`);
      assert.deepEqual(actual, p);
    });
  }
});

describe('Catalogue de l\'assistant « Quel outil choisir ? »', () => {
  const expected = ref('tool-chooser.json');

  test('les 9 questions et leurs réponses sont identiques', () => {
    assert.ok(existsSync(TOOLS), missing(TOOLS));
    assert.deepEqual(readJson(TOOLS).questions, expected.questions);
  });

  test('les libellés (besoins, compétences, prix…) sont identiques', () => {
    assert.ok(existsSync(TOOLS), missing(TOOLS));
    assert.deepEqual(readJson(TOOLS).labels, expected.labels);
  });

  for (const t of expected.tools) {
    test(`outil « ${t.n} » est identique`, () => {
      assert.ok(existsSync(TOOLS), missing(TOOLS));
      const actual = readJson(TOOLS).tools.find((x) => x.n === t.n);
      assert.ok(actual, `L'outil « ${t.n} » est absent.`);
      assert.deepEqual(actual, t);
    });
  }
});
