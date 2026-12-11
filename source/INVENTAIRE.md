# Inventaire du site d'origine — AI Hub (Google Sites)

Site : https://sites.google.com/saintstanislas.be/aihub
Copie faite le 11 décembre 2026. **Rien n'a été modifié** : ce dossier est la référence que les tests compareront au nouveau site.

## Contenu du dossier `source/`

| Dossier | Contenu |
|---|---|
| `html/` | Copie brute (HTML) de chaque page, telle que Google la sert. Archive, ne pas modifier. |
| `pages/` | Le texte de chaque page en Markdown, une page = un fichier. |
| `embeds/` | Le code complet des 2 blocs « Intégrer du code » (applications HTML). |
| `gdocs/` | Le texte des 15 Google Docs intégrés (réservés aux comptes saintstanislas.be). `_verify.ps1` vérifie que chaque copie est identique à l'original. |

## Menu du site

L'élément « Autres » du menu n'est pas une page. Google Sites le crée automatiquement quand le menu est trop large.

- **Accueil** — `accueil`
- **AI ESSENTIALS** — `ai-essentials`
  - 01 – Comprendre l'intelligence artificielle
  - Découvrir l'IA générative
  - Le vocabulaire essentiel de l'IA
  - Apprendre à rédiger de bons prompts
  - Les limites et les risques de l'IA
  - Utiliser l'IA de manière responsable
  - L'IA dans l'enseignement
- **AI TOOLS** — `ai-tools`
  - Quel outil choisir?
- **TEACHING LANGUAGES WITH AI**
- **PROMPT LIBRARY** — `prompt-library`
  - Audition
- **LANGUAGE CORNERS** — `language-corners`
  - English · Nederlands · Deutsch · Español
- **ASSESSMENT & AI**
- **SHARE & CONNECT**
- **AI ETHICS & SAFETY**

## Les 22 pages

| # | Page | Contenu dans l'original |
|---|---|---|
| 1 | Accueil | Texte de bienvenue (6 paragraphes) |
| 2 | AI ESSENTIALS | Introduction et 7 cartes (sans lien vers les sous-pages) |
| 3 | 01 – Comprendre l'intelligence artificielle | Texte complet (≈ 2 200 caractères) |
| 4 | Découvrir l'IA générative | Texte court, **commencé mais pas terminé** (3 phrases) |
| 5 | Le vocabulaire essentiel de l'IA | *Titre seulement* |
| 6 | Apprendre à rédiger de bons prompts | *Titre seulement* |
| 7 | Les limites et les risques de l'IA | *Titre seulement* |
| 8 | Utiliser l'IA de manière responsable | *Titre seulement* |
| 9 | L'IA dans l'enseignement | *Titre seulement* |
| 10 | AI TOOLS | 14 Google Docs intégrés, un par outil (voir plus bas) |
| 11 | Quel outil choisir? | Application intégrée « Assistant d'orientation IA » : 9 questions, 30 outils |
| 12 | TEACHING LANGUAGES WITH AI | *Titre seulement* |
| 13 | PROMPT LIBRARY | Application intégrée « Banque de prompts » : **35 prompts**, 8 relances |
| 14 | Audition | 1 Google Doc intégré |
| 15 | LANGUAGE CORNERS | *Titre seulement* |
| 16 | English | *Titre seulement* |
| 17 | Nederlands | *Titre seulement* |
| 18 | Deutsch | *Titre seulement* |
| 19 | Español | *Titre seulement* |
| 20 | ASSESSMENT & AI | *Titre seulement* |
| 21 | SHARE & CONNECT | Texte de présentation et bouton vers un Google Form |
| 22 | AI ETHICS & SAFETY | *Titre seulement* |

## Banque de prompts (PROMPT LIBRARY)

Fichier : `embeds/prompt-library__402a8d8b5b74adbc_0.html`

| Compétence | Nombre de prompts |
|---|---|
| Grammaire | 5 |
| Vocabulaire | 6 |
| Audition | 5 |
| Lecture | 5 |
| Expression orale | 5 |
| Expression écrite | 4 |
| Évaluation et différenciation | 5 |
| **Total** | **35** |

Chaque prompt utilise les variables communes `{langue}`, `{niveau}`, `{public}` et `{theme}`, plus ses propres champs. La page propose aussi 8 « relances utiles » et 5 conseils.

## Assistant « Quel outil choisir? »

Fichier : `embeds/ai-tools__quel-outil-choisir__6aea34d3c0080b6_22.html`

L'assistant pose 9 questions et recommande des outils parmi 30 : ChatGPT, Claude, Le Chat, Microsoft Copilot, Gemini, NotebookLM, MagicSchool, Twee, Diffit, Brisk Teaching, Eduaide, Curipod, to-teach.ai, fobizz, Gliglish, Praktika, ELSA Speak, Reading Progress / Reading Coach, LanguageTool, DeepL Write, Grammarly, ElevenLabs, Canva (Magic Studio), Synthesia, Suno, Wayground (ex-Quizizz), Kahoot!, Quizlet, Language Reactor, Edpuzzle.

## Google Docs intégrés (réservés à saintstanislas.be)

Copiés le 11 décembre 2026. Les 15 copies sont vérifiées par empreinte SHA-256 et sont identiques au texte des originaux.

Chaque fiche outil suit le même plan : 1. Informations générales · 2. Que fait cet outil ? · 3. Usages possibles en cours de langues · 4. Points forts · 5. Limites et précautions · 6. Exemple concret en classe · 7. Recommandation finale. La fiche Wayground ajoute « 7. Évaluation de l'enseignant ».

| Page | Document | Fichier | Copié ? |
|---|---|---|---|
| AI TOOLS | Google Gemini | `ai-tools__google-gemini.md` | ✅ |
| AI TOOLS | ChatGPT – OpenAI | `ai-tools__chatgpt-openai.md` | ✅ |
| AI TOOLS | Claude – Anthropic | `ai-tools__claude-anthropic.md` | ✅ |
| AI TOOLS | Microsoft Copilot | `ai-tools__microsoft-copilot.md` | ✅ |
| AI TOOLS | Canva Education | `ai-tools__canva-education.md` | ✅ |
| AI TOOLS | Perplexity | `ai-tools__perplexity.md` | ✅ |
| AI TOOLS | Tableau récapitulatif des IA | `ai-tools__tableau-recapitulatif-des-ia.md` | ✅ |
| AI TOOLS | Wayground (formerly Quizizz) | `ai-tools__wayground.md` | ✅ |
| AI TOOLS | MagicSchool AI | `ai-tools__magicschool-ai.md` | ✅ |
| AI TOOLS | edio | `ai-tools__edio.md` | ✅ |
| AI TOOLS | Brisk Teaching | `ai-tools__brisk-teaching.md` | ✅ |
| AI TOOLS | Eduaide | `ai-tools__eduaide.md` | ✅ |
| AI TOOLS | Diffit | `ai-tools__diffit.md` | ✅ |
| AI TOOLS | Twee | `ai-tools__twee.md` | ✅ |
| Audition | Compréhension à l'audition pour les élèves | `prompt-library__audition__comprehension-a-laudition.md` | ✅ |

**Non copié :**
- **Les logos** : chaque fiche outil (sauf le tableau) commence par une image, notée `![](IMG1)`. On utilisera les logos officiels dans le nouveau site.
- **La mise en forme** (gras, tailles de titres) : seul le texte est garanti identique.

Les liens « Accéder à … » des fiches se terminent par `?utm_source=chatgpt.com`, comme dans l'original. On pourra retirer ce suffixe dans le nouveau site si tu le souhaites.

La page Audition contient en réalité **un prompt** (et non une fiche outil). Il faudra le ranger avec les prompts dans Firebase.

## Liens externes

- SHARE & CONNECT → bouton « Click here to share a file » : Google Form `https://docs.google.com/forms/d/e/1FAIpQLSc-Ql1axkGlxypOOnHabie4AvNSMhZSnf9AE5bI934B-axFzg/viewform`
