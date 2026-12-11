// Menu du site : mêmes entrées, même ordre et mêmes libellés que le site Google Sites d'origine.
export const NAV = [
  { label: 'Accueil', href: '/' },
  {
    label: 'AI ESSENTIALS', href: '/ai-essentials/',
    children: [
      { label: "Comprendre l'intelligence artificielle", href: '/ai-essentials/comprendre-lintelligence-artificielle/' },
      { label: "Découvrir l'IA générative", href: '/ai-essentials/decouvrir-lia-generative/' },
      { label: "Le vocabulaire essentiel de l'IA", href: '/ai-essentials/le-vocabulaire-essentiel-de-lia/' },
      { label: 'Apprendre à rédiger de bons prompts', href: '/ai-essentials/apprendre-a-rediger-de-bons-prompts/' },
      { label: "Les limites et les risques de l'IA", href: '/ai-essentials/les-limites-et-les-risques-de-lia/' },
      { label: "Utiliser l'IA de manière responsable", href: '/ai-essentials/utiliser-lia-de-maniere-responsable/' },
      { label: "L'IA dans l'enseignement", href: '/ai-essentials/lia-dans-lenseignement/' },
    ],
  },
  {
    label: 'AI TOOLS', href: '/ai-tools/',
    children: [{ label: 'Quel outil choisir?', href: '/ai-tools/quel-outil-choisir/' }],
  },
  { label: 'TEACHING LANGUAGES WITH AI', href: '/teaching-languages-with-ai/' },
  {
    label: 'PROMPT LIBRARY', href: '/prompt-library/',
    children: [{ label: 'Audition', href: '/prompt-library/audition/' }],
  },
  {
    label: 'LANGUAGE CORNERS', href: '/language-corners/',
    children: [
      { label: 'English', href: '/language-corners/english/' },
      { label: 'Nederlands', href: '/language-corners/nederlands/' },
      { label: 'Deutsch', href: '/language-corners/deutsch/' },
      { label: 'Español', href: '/language-corners/espanol/' },
    ],
  },
  { label: 'ASSESSMENT & AI', href: '/assessment-ai/' },
  { label: 'SHARE & CONNECT', href: '/share-connect/' },
  { label: 'AI ETHICS & SAFETY', href: '/ai-ethics-safety/' },
];
