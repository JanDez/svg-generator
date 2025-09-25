/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  webpack(config) {
    // Agrega una regla para manejar archivos SVG
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/, // Solo se aplica a imports desde archivos JS/TS
      use: ['@svgr/webpack'],
    });
    return config;
  },
}

export default nextConfig
