/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // AVIF where the browser takes it, WebP otherwise: much lighter posters
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.kitsu.app", // posters of items added before AniList
      },
      {
        protocol: "https",
        hostname: "i.pinimg.com",
      },
      {
        protocol: "https",
        hostname: "img.clerk.com",
      },
      {
        protocol: "https",
        hostname: "s4.anilist.co",
      },
    ],
  },
};

export default nextConfig;
