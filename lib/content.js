// Lecture du contenu du site (dossier content/) au moment de la construction.
// Le texte est affiché tel quel : on ne fait que convertir le Markdown en HTML.

import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

const CONTENT = path.join(process.cwd(), 'content');

/** Sépare l'en-tête (--- … ---) du corps d'un fichier Markdown. */
function parse(raw) {
  const m = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const data = {};
  if (!m) return { data, body: raw };
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"(.*)"$/, '$1');
  }
  return { data, body: m[2] };
}

/** Markdown → HTML. Retire les commentaires et les emplacements d'images non copiées (![](IMG1)). */
export function toHtml(md) {
  const clean = md.replace(/<!--[\s\S]*?-->/g, '').replace(/!\[[^\]]*\]\(IMG\d+\)/g, '');
  return marked.parse(clean, { gfm: true });
}

const routeOf = (slug) => (slug === 'accueil' ? '/' : '/' + slug.replaceAll('__', '/'));

/** Coupe le corps d'une page selon les marques « <!-- section N … --> » de la copie d'origine. */
function sections(body) {
  const parts = body.split(/(<!--\s*section\b[^>]*?-->)/);
  const list = [{ label: '', md: parts[0] }];
  for (let i = 1; i < parts.length; i += 2) list.push({ label: parts[i], md: parts[i + 1] ?? '' });
  return list;
}

/** Section « cartes » : les paragraphes vont par deux (titre en gras, puis description) et forment une grille. */
function cardsHtml(md) {
  const paras = md.replace(/<!--[\s\S]*?-->/g, '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const cards = [];
  for (let i = 0; i < paras.length; i += 2) {
    cards.push(`<div class="page-card">${toHtml(paras[i])}${paras[i + 1] ? toHtml(paras[i + 1]) : ''}</div>`);
  }
  return `<div class="page-cards">${cards.join('')}</div>`;
}

/** Toutes les pages du site. */
export function getPages() {
  return fs.readdirSync(path.join(CONTENT, 'pages'))
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const slug = f.replace(/\.md$/, '');
      const { data, body } = parse(fs.readFileSync(path.join(CONTENT, 'pages', f), 'utf8'));
      // Le premier titre « # … » sert de titre de page (bandeau). Comme dans l'original, le reste
      // de sa section (sous-titre, introduction) s'affiche aussi dans le bandeau ; le reste forme le corps.
      const h1 = body.match(/^#\s+(.+)$/m);
      const heading = h1 ? h1[1].replace(/\*\*/g, '').trim() : data.title;
      let heroHtml = '';
      const parts = [];
      for (const s of sections(body)) {
        if (h1 && s.md.includes(h1[0])) heroHtml = toHtml(s.md.replace(h1[0], '')).trim();
        else if (/cartes/.test(s.label)) parts.push(cardsHtml(s.md));
        else parts.push(toHtml(s.md).trim());
      }
      return {
        slug,
        route: routeOf(slug),
        segments: slug === 'accueil' ? [] : slug.split('__'),
        title: data.title,
        heading,
        empty: data.empty === 'true',
        heroHtml,
        html: parts.filter(Boolean).join('\n'),
      };
    });
}

export function getPage(route) {
  return getPages().find((p) => p.route === route);
}

/**
 * Fiches outils (Google Docs de la page AI TOOLS), dans l'ordre d'origine.
 * Chaque fiche : nom, introduction (sous-titre, lien « Accéder à … ») et corps détaillé.
 */
export function getFiches() {
  const dir = path.join(CONTENT, 'fiches');
  return fs.readdirSync(dir)
    .filter((f) => /^\d+-.+\.md$/.test(f))
    .sort()
    .map((f) => {
      const { data, body } = parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      const lines = body.trim().split('\n');
      // Les titres de section « 1. INFORMATIONS GÉNÉRALES » font partie du texte : on les garde avec leur numéro.
      const md = lines.map((l) => l.replace(/^(\d+)\.\s+(?=[A-ZÀ-Ý]{2,}[\s'’])/, '### $1\\. ')).join('\n');
      const split = md.search(/^### 1\\\./m);
      if (split < 0) {
        // Le tableau récapitulatif n'a pas de sections : il est affiché en entier.
        return { id: f.replace(/^\d+-|\.md$/g, ''), doc: data.doc, kind: 'table', html: toHtml(md).trim() };
      }
      const [first, ...intro] = md.slice(0, split).trim().split('\n');
      return {
        id: f.replace(/^\d+-|\.md$/g, ''),
        doc: data.doc,
        kind: 'fiche',
        name: first.replace(/!\[[^\]]*\]\([^)]*\)/g, '').trim(),
        introHtml: toHtml(intro.join('\n')).trim(),
        bodyHtml: toHtml(md.slice(split)).trim(),
      };
    });
}

/** Le document « Compréhension à l'audition pour les élèves » (page Audition). */
export function getAudition() {
  const { data, body } = parse(fs.readFileSync(path.join(CONTENT, 'fiches', 'audition.md'), 'utf8'));
  const [first, ...rest] = body.trim().split('\n');
  return { doc: data.doc, name: first.trim(), html: toHtml(rest.join('\n')).trim() };
}

export function getPromptLibrary() {
  return JSON.parse(fs.readFileSync(path.join(CONTENT, 'prompts.json'), 'utf8'));
}

export function getToolCatalog() {
  return JSON.parse(fs.readFileSync(path.join(CONTENT, 'tools.json'), 'utf8'));
}
