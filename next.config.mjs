/** @type {import('next').NextConfig} */
const nextConfig = {
  // Export statique : « npm run build » produit un site complet dans out/.
  // Les tests (tests/site.test.mjs) lisent ce dossier : ne pas retirer cette ligne.
  output: 'export',
  // Chaque page devient out/<adresse>/index.html.
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
