// Outils partagés pour comparer des textes de manière fiable.
// Principe : on compare le TEXTE (les mots, la ponctuation, les accents, les apostrophes),
// pas la mise en forme. Les espaces multiples et retours à la ligne sont ramenés à un seul espace.

/** Normalise un texte pour la comparaison : Unicode NFC, espaces insécables → espace, espaces fusionnés. */
export function normalize(s) {
  return String(s)
    .normalize('NFC')
    .replace(/[   ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Retire la syntaxe Markdown d'une ligne en gardant le texte visible. */
export function stripMarkdown(line) {
  return line
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')            // images
    .replace(/\[([^\]]*)\]\(([^)]*)\)/g, '$1')         // liens → texte du lien
    .replace(/^\s{0,6}#{1,6}\s+/, '')                  // titres
    .replace(/^\s*[-*+]\s+/, '')                       // puce de liste
    // Numéro de liste ordonnée (généré par la liste, pas écrit dans le texte).
    // Exception : les titres des fiches outils « 1. INFORMATIONS GÉNÉRALES » ont le numéro dans le texte.
    .replace(/^\s*\d+\.\s+(?![A-ZÀ-Ý'’]{2,}[\s'’])/, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')                  // gras
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?=[^*\w]|$)/g, '$1$2') // italique
    .replace(/<br\s*\/?>/gi, ' ');
}

/** Sépare un document Markdown (sans en-tête) en blocs de texte visibles, un par paragraphe, élément de liste ou cellule. */
export function markdownBlocks(md) {
  const body = md.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/<!--[\s\S]*?-->/g, '');
  const blocks = [];
  for (const raw of body.split('\n')) {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim()) continue;
    if (/^\|\s*-{3}/.test(line)) continue;              // ligne de séparation d'un tableau
    if (/^\|.*\|$/.test(line)) {                        // ligne de tableau → une entrée par cellule
      for (const cell of line.slice(1, -1).split(' | ')) {
        const t = normalize(stripMarkdown(cell));
        if (t) blocks.push(t);
      }
      continue;
    }
    const t = normalize(stripMarkdown(line));
    if (t) blocks.push(t);
  }
  return blocks;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', hellip: '…', ndash: '–', mdash: '—', laquo: '«', raquo: '»', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç' };

/** Décode les entités HTML les plus courantes. */
export function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

/** Extrait le texte visible d'une page HTML (sans scripts, styles, ni balises). */
export function htmlToText(html) {
  const body = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<template\b[\s\S]*?<\/template>/gi, ' ')
    // Les commentaires HTML sont invisibles et ne séparent pas les mots
    // (React en insère entre deux morceaux de texte : « (<!-- -->30<!-- --> outils) »).
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/td|\/th|\/tr)\b[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '');
  return normalize(decodeEntities(body));
}
