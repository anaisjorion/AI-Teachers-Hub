// Connexion du site à Firebase (côté navigateur, lecture seule).
// La configuration vient de .env.local (voir .env.example). Sans configuration,
// le site utilise simplement content/prompts.json.

import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { fromFirestore } from './prompts-model.js';

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseConfigured = Boolean(config.apiKey && config.projectId);

function db() {
  const app = getApps()[0] ?? initializeApp(config);
  return getFirestore(app);
}

/** Lit la banque de prompts dans Firestore. Renvoie null si Firebase n'est pas configuré ou si la base est vide. */
export async function loadPromptLibrary() {
  if (!firebaseConfigured) return null;
  const d = db();
  const [cats, prompts, cfg] = await Promise.all([
    getDocs(collection(d, 'categories')),
    getDocs(collection(d, 'prompts')),
    getDoc(doc(d, 'config', 'library')),
  ]);
  if (!cfg.exists() || prompts.empty || cats.empty) return null;
  const asList = (snap) => snap.docs.map((x) => ({ id: x.id, data: x.data() }));
  return fromFirestore({ categories: asList(cats), prompts: asList(prompts), config: { id: cfg.id, data: cfg.data() } });
}
