import Link from 'next/link';
import { Figtree } from 'next/font/google';
import Nav from '@/components/Nav';
import './globals.css';

const figtree = Figtree({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600', '800'], display: 'swap' });

export const metadata = {
  title: { default: 'AI Hub', template: 'AI Hub - %s' },
  description: "Le hub IA des professeurs de langues de l'école Saint-Stanislas.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={figtree.className}>
      <body>
        <a className="skip" href="#contenu">Passer au contenu principal</a>
        <header className="site-header">
          <div className="site-header-inner">
            <Link href="/" className="brand" aria-label="AI Hub — accueil">
              <span className="brand-mark" aria-hidden="true">AI</span>
              <span className="brand-name">AI Hub</span>
            </Link>
            <Nav />
          </div>
        </header>
        <main id="contenu">{children}</main>
        <footer className="site-footer">
          <div className="wrap">Language Teachers AI Hub · École Saint-Stanislas</div>
        </footer>
      </body>
    </html>
  );
}
