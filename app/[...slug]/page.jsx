import { notFound } from 'next/navigation';
import PageView from '@/components/PageView';
import { getPages, getPage } from '@/lib/content';

// Une page par fichier de content/pages/ (sauf l'accueil, servi par app/page.jsx).
export const dynamicParams = false;

export function generateStaticParams() {
  return getPages().filter((p) => p.route !== '/').map((p) => ({ slug: p.segments }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = getPage('/' + slug.join('/'));
  // Même titre d'onglet que l'original : « AI Hub - <titre de la page> ».
  return page ? { title: page.heading } : {};
}

export default async function Page({ params }) {
  const { slug } = await params;
  const page = getPage('/' + slug.join('/'));
  if (!page) notFound();
  return <PageView page={page} />;
}
