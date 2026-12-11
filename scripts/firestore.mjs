// Envoi et vérification de la banque de prompts dans Firestore.
//
//   npm run firestore:push    envoie les règles de sécurité et content/prompts.json dans Firestore
//   npm run firestore:check   vérifie que Firestore contient exactement content/prompts.json
//
// Il faut une clé de compte de service Firebase (fichier JSON), rangée HORS du projet :
//   %USERPROFILE%\.aihub\service-account.json
// (ou un autre chemin dans la variable d'environnement GOOGLE_APPLICATION_CREDENTIALS).
// Cette clé donne tous les droits sur le projet : ne jamais la mettre dans OneDrive, Git ou un e-mail.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath } from 'node:url';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getSecurityRules } from 'firebase-admin/security-rules';
import { toFirestore, fromFirestore } from '../lib/prompts-model.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const KEY = process.env.GOOGLE_APPLICATION_CREDENTIALS || join(homedir(), '.aihub', 'service-account.json');
const mode = process.argv[2];

if (!['push', 'check'].includes(mode)) {
  console.error('Utilisation : node scripts/firestore.mjs push|check');
  process.exit(2);
}
if (!existsSync(KEY)) {
  console.error(`Clé de compte de service introuvable : ${KEY}\nVoir les instructions en tête de ce fichier.`);
  process.exit(1);
}

const key = JSON.parse(readFileSync(KEY, 'utf8'));
initializeApp({ credential: cert(key), projectId: key.project_id });
const db = getFirestore();
const library = JSON.parse(readFileSync(join(ROOT, 'content', 'prompts.json'), 'utf8'));

async function readAll() {
  const [cats, prompts, cfg] = await Promise.all([
    db.collection('categories').get(),
    db.collection('prompts').get(),
    db.doc('config/library').get(),
  ]);
  const asList = (snap) => snap.docs.map((x) => ({ id: x.id, data: x.data() }));
  return { cats: asList(cats), prompts: asList(prompts), cfg: cfg.exists ? { id: cfg.id, data: cfg.data() } : null };
}

async function check() {
  const { cats, prompts, cfg } = await readAll();
  if (!cfg) { console.error('✖ Firestore ne contient pas encore la banque de prompts.'); return false; }
  const remote = fromFirestore({ categories: cats, prompts, config: cfg });
  const same = isDeepStrictEqual(remote, library);
  console.log(`${same ? '✔' : '✖'} Firestore (${key.project_id}) : ${prompts.length} prompts, ${cats.length} compétences — ${same ? 'identique à content/prompts.json' : 'DIFFÉRENT de content/prompts.json'}`);
  if (!same) {
    const diff = library.prompts.filter((p) => !isDeepStrictEqual(p, remote.prompts.find((r) => r.order === p.order))).map((p) => p.order);
    if (diff.length) console.log('  Prompts différents ou absents :', diff.join(', '));
  }
  return same;
}

async function push() {
  // 1. Règles de sécurité
  const rules = readFileSync(join(ROOT, 'firestore.rules'), 'utf8');
  await getSecurityRules().releaseFirestoreRulesetFromSource(rules);
  console.log('✔ Règles de sécurité publiées (lecture publique, écriture fermée).');

  // 2. Données : Firestore devient le reflet exact de content/prompts.json
  const docs = toFirestore(library);
  const existing = await readAll();
  const batch = db.batch();
  for (const c of docs.categories) batch.set(db.doc(`categories/${c.id}`), c.data);
  for (const p of docs.prompts) batch.set(db.doc(`prompts/${p.id}`), p.data);
  batch.set(db.doc(`config/${docs.config.id}`), docs.config.data);
  const keepC = new Set(docs.categories.map((c) => c.id));
  const keepP = new Set(docs.prompts.map((p) => p.id));
  existing.cats.filter((c) => !keepC.has(c.id)).forEach((c) => batch.delete(db.doc(`categories/${c.id}`)));
  existing.prompts.filter((p) => !keepP.has(p.id)).forEach((p) => batch.delete(db.doc(`prompts/${p.id}`)));
  await batch.commit();
  console.log(`✔ Envoyé : ${docs.prompts.length} prompts, ${docs.categories.length} compétences, 1 configuration.`);
}

try {
  if (mode === 'push') await push();
  process.exit((await check()) ? 0 : 1);
} catch (err) {
  console.error('✖ Erreur Firebase :', err.message);
  if (/NOT_FOUND|database.*does not exist/i.test(err.message)) {
    console.error('  → La base Firestore n\'existe pas encore : créez-la dans la console Firebase (Firestore Database → Créer).');
  }
  process.exit(1);
}
