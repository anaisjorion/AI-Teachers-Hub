import { getAudition, getFiches, getPromptLibrary, getToolCatalog } from '@/lib/content';
import Fiches from '@/components/Fiches';
import PromptLibrary from '@/components/PromptLibrary';
import ToolChooser from '@/components/ToolChooser';

/** Contenu propre à certaines pages (ce qui était « intégré » dans Google Sites). */
function Extra({ route }) {
  switch (route) {
    case '/ai-tools':
      return <Fiches fiches={getFiches()} />;
    case '/ai-tools/quel-outil-choisir':
      return <ToolChooser catalog={getToolCatalog()} />;
    case '/prompt-library':
      return <PromptLibrary library={getPromptLibrary()} />;
    case '/prompt-library/audition': {
      const doc = getAudition();
      return (
        <article className="prose">
          <h2>{doc.name}</h2>
          <div dangerouslySetInnerHTML={{ __html: doc.html }} />
        </article>
      );
    }
    default:
      return null;
  }
}

export default function PageView({ page }) {
  const isHome = page.route === '/';
  return (
    <>
      <section className={`hero${isHome ? '' : ' is-small'}`}>
        <div className="wrap">
          <h1>{page.heading}</h1>
          {page.heroHtml && <div className="hero-intro" dangerouslySetInnerHTML={{ __html: page.heroHtml }} />}
        </div>
      </section>
      {page.html && <article className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />}
      {page.empty && (
        <div className="prose">
          <p className="coming">Contenu à venir.</p>
        </div>
      )}
      <Extra route={page.route} />
    </>
  );
}
