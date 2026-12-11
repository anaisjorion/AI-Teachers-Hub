import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../..', import.meta.url));
export const REF = join(ROOT, 'tests', 'reference');

export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
export const ref = (name) => readJson(join(REF, name));

/** Dossier du site construit (export statique de Next.js). */
export const OUT = join(ROOT, 'out');

/** Chemin du fichier HTML d'une adresse du site, ou null s'il n'existe pas. */
export function htmlFileFor(route) {
  const clean = route.replace(/^\/|\/$/g, '');
  const candidates = clean === ''
    ? [join(OUT, 'index.html')]
    : [join(OUT, clean, 'index.html'), join(OUT, `${clean}.html`)];
  return candidates.find((p) => existsSync(p)) ?? null;
}

/** Message d'aide quand le site n'a pas encore été construit. */
export const NOT_BUILT =
  "Le site n'est pas encore construit (dossier out/ absent). Lancez d'abord : npm run build";
