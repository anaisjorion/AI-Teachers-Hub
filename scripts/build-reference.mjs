// Construit la RÉFÉRENCE des tests à partir du dossier source/ (l'archive du site d'origine).
//
//   npm run reference
//
// Produit tests/reference/*.json. Ces fichiers décrivent ce que le nouveau site DOIT contenir,
// mot pour mot. On ne les modifie jamais à la main : on relance ce script.
// Il ne faut le relancer que si le dossier source/ change, ce qui ne doit jamais arriver.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { markdownBlocks, htmlToText, normalize } from '../tests/lib/text.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(ROOT, 'source');
const OUT = join(ROOT, 'tests', 'reference');
mkdirSync(OUT, { recursive: true });

const read = (p) => readFileSync(join(SRC, p), 'utf8');
const write = (name, data) => writeFileSync(join(OUT, name), JSON.stringify(data, null, 2) + '\n', 'utf8');

// ---------------------------------------------------------------- 1. Empreintes du dossier source
function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const lock = {};
for (const f of walk(SRC).sort()) {
  lock[relative(SRC, f).replaceAll('\\', '/')] = createHash('sha256').update(readFileSync(f)).digest('hex');
}
write('source.lock.json', lock);

// ---------------------------------------------------------------- 2. Pages
// Adresse dans le nouveau site : le nom du fichier, sans accents (« __ » devient « / »).
// L'accueil devient la page d'accueil « / ».
const routeOf = (slug) => (slug === 'accueil' ? '/' : '/' + slug.replaceAll('__', '/'));

function frontmatter(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  const fm = {};
  if (m) for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) fm[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"(.*)"$/, '$1');
  }
  return fm;
}

const pages = readdirSync(join(SRC, 'pages')).filter((f) => f.endsWith('.md')).sort().map((f) => {
  const slug = f.replace(/\.md$/, '');
  const md = read(`pages/${f}`);
  const fm = frontmatter(md);
  return {
    slug,
    route: routeOf(slug),
    originalPath: fm.path,
    originalUrl: fm.source,
    title: normalize(fm.title.replace(/\*\*/g, '')),
    empty: fm.empty === 'true',
    blocks: markdownBlocks(md),
  };
});
write('pages.json', pages);

// ---------------------------------------------------------------- 3. Google Docs intégrés
// Chaque document doit apparaître sur la page qui l'intégrait dans l'original.
const gdocs = readdirSync(join(SRC, 'gdocs')).filter((f) => f.endsWith('.md')).sort().map((f) => {
  const md = read(`gdocs/${f}`);
  const fm = frontmatter(md);
  return {
    file: `gdocs/${f}`,
    doc: fm.doc,
    googleDocId: fm.google_doc_id,
    route: routeOf(fm.page.replaceAll('/', '__')),
    blocks: markdownBlocks(md),
  };
});
write('gdocs.json', gdocs);

// ---------------------------------------------------------------- 4. Applications intégrées
function scriptOf(html) {
  return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
}
// Évalue uniquement les déclarations de données (lignes « const X=... ») entre deux repères.
function evalData(script, from, to, names) {
  const start = script.indexOf(from);
  const end = script.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error(`Repères introuvables : ${from} … ${to}`);
  return vm.runInNewContext(script.slice(start, end) + `;({${names.join(',')}})`);
}
// Texte statique visible (titres, paragraphes, listes, résumés), hors scripts et styles.
function staticBlocks(html) {
  const clean = html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');
  const blocks = [];
  for (const m of clean.matchAll(/<(h1|h2|h3|p|li|summary)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const t = htmlToText(m[2]);
    if (t) blocks.push(t);
  }
  return blocks;
}

const libHtml = read('embeds/prompt-library__402a8d8b5b74adbc_0.html');
const lib = evalData(scriptOf(libHtml), 'const CATS=', 'const esc=', ['CATS', 'P', 'REL', 'G', 'LAB']);
write('prompts.json', {
  source: 'embeds/prompt-library__402a8d8b5b74adbc_0.html',
  route: '/prompt-library',
  staticBlocks: staticBlocks(libHtml),
  categories: Object.entries(lib.CATS).map(([id, [label, color]]) => ({ id, label, color })),
  commonVariables: lib.G.map((k) => ({ key: k, label: lib.LAB[k] })),
  prompts: lib.P.map((p, i) => ({
    order: i + 1,
    category: p.c,
    title: p.t,
    description: p.d,
    fields: (p.f || []).map(([key, label, example]) => ({ key, label, example })),
    template: p.p,
    ...(p.tip !== undefined ? { tip: p.tip } : {}),
  })),
  followUps: lib.REL,
});

const chooserHtml = read('embeds/ai-tools__quel-outil-choisir__6aea34d3c0080b6_22.html');
const ch = evalData(scriptOf(chooserHtml), 'const TOOLS=', 'const esc=', ['TOOLS', 'Q', 'NEED', 'SK', 'AGE', 'PRICE', 'ECO']);
// Dans l'original, le script remplace aussitôt le texte du bouton « catalogue » :
//   document.getElementById('catSum').textContent='Voir tout le catalogue ('+TOOLS.length+' outils)'
// La référence garde donc le texte réellement affiché aux visiteurs.
const chooserVisible = chooserHtml.replace(
  /(<summary id="catSum">)[\s\S]*?(<\/summary>)/,
  `$1Voir tout le catalogue (${ch.TOOLS.length} outils)$2`,
);
write('tool-chooser.json', {
  source: 'embeds/ai-tools__quel-outil-choisir__6aea34d3c0080b6_22.html',
  route: '/ai-tools/quel-outil-choisir',
  staticBlocks: staticBlocks(chooserVisible),
  tools: ch.TOOLS,
  questions: ch.Q,
  labels: { needs: ch.NEED, skills: ch.SK, ages: ch.AGE, prices: ch.PRICE, ecosystems: ch.ECO },
});

// ---------------------------------------------------------------- Résumé
console.log(`Référence écrite dans tests/reference/ :
  ${Object.keys(lock).length} fichiers source verrouillés
  ${pages.length} pages (${pages.filter((p) => p.empty).length} vides), ${pages.reduce((n, p) => n + p.blocks.length, 0)} blocs de texte
  ${gdocs.length} Google Docs, ${gdocs.reduce((n, d) => n + d.blocks.length, 0)} blocs de texte
  ${lib.P.length} prompts, ${lib.REL.length} relances, ${Object.keys(lib.CATS).length} compétences
  ${ch.TOOLS.length} outils, ${ch.Q.length} questions dans l'assistant`);
