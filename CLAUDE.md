# AI Hub — règles du projet

Ce projet reconstruit en **Next.js** le site Google Sites « Language Teachers AI Hub » de l'école Saint-Stanislas :
https://sites.google.com/saintstanislas.be/aihub

Les prompts sont rangés dans **Firebase (Firestore)**.

La responsable du projet est une enseignante, pas une développeuse. Elle avance **étape par étape** et donne son « go » avant chaque nouvelle étape.

## Règle n°1 — Le contenu est intouchable

Le texte du site d'origine doit se retrouver **mot pour mot** dans le nouveau site : pages, fiches outils, prompts et textes des applications.

- Ne jamais reformuler, corriger, traduire, résumer, raccourcir ou « améliorer » un texte du site d'origine. Cela vaut aussi pour les fautes de frappe, la ponctuation et les apostrophes (`'` et `’` sont deux caractères différents).
- Ne jamais inventer de contenu pour les 13 pages qui n'ont qu'un titre. Elles restent vides, avec leur titre, tant que la responsable n'a pas fourni le texte. Exception : LANGUAGE CORNERS a reçu, à sa demande (11 décembre 2026), une liste de liens « Anglais, Néerlandais, Allemand, Espagnol » vers ses 4 sous-pages ; AI ETHICS & SAFETY a reçu, à sa demande, la présentation Canva intégrée « Charte IA langues » ; « Les limites et les risques de l'IA », « Utiliser l'IA de manière responsable » et « L'IA dans l'enseignement » ont reçu, à sa demande, des textes qu'elle a fournis (à conserver mot pour mot eux aussi).
- Toute modification de contenu doit être **demandée explicitement** par la responsable. Après une telle modification, on met à jour la référence des tests (voir plus bas) dans un enregistrement Git séparé, avec un message qui l'explique.

## Règle n°2 — `source/` est une archive en lecture seule

`source/` contient la copie exacte du site d'origine, faite le 11 décembre 2026 :

| Dossier | Contenu |
|---|---|
| `source/html/` | Copie brute de chaque page |
| `source/pages/` | Le texte de chaque page en Markdown |
| `source/embeds/` | Le code des 2 applications intégrées (banque de prompts, assistant « Quel outil choisir ? ») |
| `source/gdocs/` | Les 15 Google Docs intégrés (fiches outils et un prompt « Audition ») |
| `source/INVENTAIRE.md` | L'inventaire lisible de tout le site |

**Ne jamais modifier, déplacer ou supprimer un fichier de `source/`.** Le test `tests/source.test.mjs` le vérifie octet par octet.

## Règle n°3 — Les tests ne se contournent pas

```
npm test              # tous les tests
npm run test:source   # seulement l'intégrité de source/
npm run reference     # régénère tests/reference/ à partir de source/
npm run additions     # photographie les ajouts de la responsable (tests/additions/)
```

- **Ajouts de la responsable** (textes, liens, intégrations sur les pages vides de l'original) : `tests/additions.test.mjs` vérifie qu'ils restent mot pour mot, d'après la photographie `tests/additions/additions.json`. Après un ajout ou une modification **demandé(e) par la responsable**, lancer `npm run additions` et enregistrer la photographie dans un enregistrement Git séparé. Ne jamais la régénérer pour faire passer un test.

- `tests/reference/*.json` est **généré** par `scripts/build-reference.mjs` à partir de `source/`. On ne le modifie jamais à la main.
- Si un test échoue, on corrige **le site**, jamais le test ni la référence. Seule exception : une décision explicite de la responsable (nouvelle adresse de page, contenu modifié à sa demande), à expliquer dans l'enregistrement Git.
- Les tests de pages (`tests/site.test.mjs`) lisent le site construit en **export statique** dans `out/`. Next.js doit donc rester configuré avec `output: 'export'`, sinon ces tests ne peuvent rien vérifier.
- Les données des applications doivent se trouver dans `content/prompts.json` (envoyé ensuite dans Firestore) et `content/tools.json`, avec la même structure que `tests/reference/prompts.json` et `tests/reference/tool-chooser.json`. `tests/data.test.mjs` compare ces fichiers champ par champ.

## Organisation du site

| Dossier | Rôle |
|---|---|
| `content/pages/*.md` | Texte de chaque page (copié de `source/pages/`). C'est ici qu'on modifie une page. |
| `content/fiches/*.md` | Fiches outils de la page AI TOOLS (numérotées dans l'ordre d'origine) et `audition.md` |
| `content/prompts.json` | Banque de prompts (compétences, variables, 35 prompts, relances). Sera envoyée dans Firestore. |
| `content/tools.json` | Catalogue de l'assistant « Quel outil choisir ? » |
| `app/` | Pages Next.js : `page.jsx` (accueil) et `[...slug]/page.jsx` (toutes les autres) |
| `components/` | Menu, mise en page, fiches, `PromptLibrary` et `ToolChooser` (reproductions fidèles des applications d'origine) |
| `lib/content.js`, `lib/nav.js` | Lecture du contenu, menu |

```
npm run dev     # site de travail sur http://localhost:3000
npm run build   # construit le site complet dans out/
npm run check   # construit puis lance tous les tests
```

## Firebase

- Firestore range la banque de prompts : `categories/{id}`, `prompts/p01…p35`, `config/library`. La conversion est dans `lib/prompts-model.js`.
- `content/prompts.json` reste la référence. On modifie ce fichier, puis `npm run firestore:push` envoie les données et les règles de sécurité (`firestore.rules` : lecture publique, écriture fermée). `npm run firestore:check` vérifie que Firestore est identique au fichier.
- Le site est construit avec `content/prompts.json`. Dans le navigateur, il relit Firestore si `.env.local` contient la configuration (`lib/firebase.js`). Sans Firebase, il reste complet.
- La clé de compte de service est dans `%USERPROFILE%\.aihub\service-account.json`, **jamais** dans le projet, OneDrive ou Git.

## Adresses des pages

L'adresse d'une page est le chemin Google Sites **sans accents**. L'accueil devient `/`. La liste complète est dans `tests/reference/pages.json` (champ `route`). Exemples :

- `accueil` → `/`
- `ai-essentials/découvrir-lia-générative` → `/ai-essentials/decouvrir-lia-generative`
- `language-corners/español` → `/language-corners/espanol`

Les fiches outils (Google Docs) apparaissent sur `/ai-tools`, comme dans l'original. Le prompt « Audition » apparaît sur `/prompt-library/audition`.

## Menu

Il reproduit celui de l'original : Accueil · AI ESSENTIALS (7 sous-pages) · AI TOOLS (Quel outil choisir?) · TEACHING LANGUAGES WITH AI · PROMPT LIBRARY (Audition) · LANGUAGE CORNERS (English, Nederlands, Deutsch, Español) · ASSESSMENT & AI · SHARE & CONNECT · AI ETHICS & SAFETY.

L'entrée « Autres » de Google Sites n'est **pas** une page : Google la crée quand le menu est trop large.

## Environnement

- Windows 11, dossier synchronisé par OneDrive. Node.js 26 (LTS), npm 11, Git 2.56.
- Dans PowerShell, appeler `npm.cmd` et `npx.cmd` (les scripts `.ps1` peuvent être bloqués).
- Ne jamais enregistrer de clé ou de secret dans Git : configuration Firebase dans `.env.local` (ignoré par Git), exemple dans `.env.example`.

## Façon de travailler

- Écrire en **français**, avec des mots simples, et expliquer chaque étape avant de la faire.
- Attendre le « go » de la responsable avant de commencer une nouvelle étape du plan.
- Enregistrer (commit Git) à la fin de chaque étape, avec un message en français.

## Plan

0. ✅ Relier l'ordinateur
1. ✅ Copier le contenu du site d'origine (`source/`)
2. ✅ Installer Node.js et Git
3. ✅ Harnais : ce fichier, la référence et les tests
4. ✅ Créer le site Next.js avec le même contenu
5. ✅ Firebase : créer le projet et y ranger les prompts (projet `ai-hub-9b889`, Firestore en europe-west1)
6. ✅ Lancer le site sur l'ordinateur et le comparer à l'original (rapport : `docs/comparaison-etape-6.md`)
