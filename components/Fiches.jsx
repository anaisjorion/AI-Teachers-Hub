/** Les fiches outils de la page AI TOOLS (anciens Google Docs intégrés). */
export default function Fiches({ fiches }) {
  const cards = fiches.filter((f) => f.kind === 'fiche');
  const tables = fiches.filter((f) => f.kind === 'table');
  return (
    <section className="tools" aria-label="Fiches outils">
      <div className="tools-grid">
        {cards.map((f) => (
          <article key={f.id} id={f.id} className="fiche">
            <h2>{f.name}</h2>
            <div className="fiche-intro" dangerouslySetInnerHTML={{ __html: f.introHtml }} />
            <details>
              <summary>Lire la fiche complète</summary>
              <div className="fiche-body" dangerouslySetInnerHTML={{ __html: f.bodyHtml }} />
            </details>
          </article>
        ))}
      </div>
      {tables.map((t) => (
        <div key={t.id} id={t.id} className="recap-table recap-scroll" dangerouslySetInnerHTML={{ __html: t.html }} />
      ))}
    </section>
  );
}
