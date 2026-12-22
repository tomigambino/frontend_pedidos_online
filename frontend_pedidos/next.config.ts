import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Deja en `.next/standalone` solo lo que necesita la imagen de Docker.
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
};

export default nextConfig;
