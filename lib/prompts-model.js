// Rangement de la banque de prompts dans Firestore.
//
//   categories/{id}      une compétence : { label, color, order }            (7 documents)
//   prompts/{pNN}        un prompt : { order, category, title, description,
//                                      fields: [{ key, label, example }], template, tip? }   (35 documents)
//   config/library       { commonVariables: [{ key, label }], followUps: [texte, …] }
//
// Ces deux fonctions sont « pures » (pas de réseau) : le test tests/firestore-model.test.mjs
// vérifie qu'un aller-retour content/prompts.json → Firestore → site ne change rien.

/** Identifiant Firestore d'un prompt : p01, p02, … */
export const promptId = (order) => `p${String(order).padStart(2, '0')}`;

/** content/prompts.json → documents Firestore. */
export function toFirestore(library) {
  return {
    categories: library.categories.map(({ id, label, color }, i) => ({ id, data: { label, color, order: i + 1 } })),
    prompts: library.prompts.map((p) => ({ id: promptId(p.order), data: p })),
    config: { id: 'library', data: { commonVariables: library.commonVariables, followUps: library.followUps } },
  };
}

/** Documents lus dans Firestore → même structure que content/prompts.json. */
export function fromFirestore({ categories, prompts, config }) {
  const byOrder = (a, b) => a.data.order - b.data.order;
  return {
    categories: [...categories].sort(byOrder).map(({ id, data }) => ({ id, label: data.label, color: data.color })),
    commonVariables: config.data.commonVariables,
    prompts: [...prompts].sort(byOrder).map(({ data }) => {
      const p = {
        order: data.order,
        category: data.category,
        title: data.title,
        description: data.description,
        fields: data.fields.map(({ key, label, example }) => ({ key, label, example })),
        template: data.template,
      };
      if (data.tip !== undefined) p.tip = data.tip;
      return p;
    }),
    followUps: config.data.followUps,
  };
}
