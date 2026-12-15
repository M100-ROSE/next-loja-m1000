/** @type {import('next').NextConfig} */
const nextConfig = {
  // Gera o site 100% estático em `out/`, pronto para o GitHub Pages.
  output: "export",
  // O repositório/projeto é servido em /next-loja-m1000 no GitHub Pages.
  basePath: "/next-loja-m1000",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
