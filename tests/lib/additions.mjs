// Contenus AJOUTÉS à la demande de la responsable sur les pages qui étaient vides dans l'original
// (elles n'avaient qu'un titre). Ces ajouts ne viennent pas de source/ : on en garde donc une
// « photographie » (tests/additions/additions.json) pour vérifier qu'ils restent mot pour mot.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, ref } from './reference.mjs';
import { markdownBlocks, htmlToText, normalize } from './text.mjs';

export const ADDITIONS_FILE = join(ROOT, 'tests', 'additions', 'additions.json');

/** Lit dans content/pages/ les ajouts faits sur les pages vides de l'original. */
export function collectAdditions() {
  const out = [];
  for (const page of ref('pages.json').filter((p) => p.empty)) {
    const file = join(ROOT, 'content', 'pages', `${page.slug}.md`);
    if (!existsSync(file)) continue;
    const md = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    const body = md.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/<!--[\s\S]*?-->/g, '');
    // Texte visible : blocs Markdown, sans balises HTML ; le titre d'origine est déjà vérifié ailleurs.
    const blocks = markdownBlocks(md)
      .map((b) => normalize(htmlToText(b)))
      .filter((b) => b && b !== normalize(page.title));
    const links = [
      ...[...body.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]),
      ...[...body.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => m[1]),
    ];
    const embeds = [...body.matchAll(/<iframe\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]);
    if (blocks.length || links.length || embeds.length) {
      out.push({ slug: page.slug, route: page.route, title: page.title, blocks, links, embeds });
    }
  }
  return out;
}
