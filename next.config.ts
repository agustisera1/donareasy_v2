import type { NextConfig } from "next";

// Only allow the image optimizer to fetch from our own Supabase Storage
// public buckets. A wildcard hostname turns /_next/image into an open proxy.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : undefined;

// Supabase local (CLI en Docker) resuelve a una IP privada, que Next 16 bloquea por defecto.
const isLocalSupabase =
  supabaseUrl !== undefined &&
  ["localhost", "127.0.0.1"].includes(supabaseUrl.hostname);

const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  experimental: { staleTimes: { dynamic: 30 } },
  images: {
    dangerouslyAllowLocalIP: isLocalSupabase,
    remotePatterns: supabaseUrl
      ? [
          {
            protocol: supabaseUrl.protocol === "http:" ? "http" : "https",
            hostname: supabaseUrl.hostname,
            port: supabaseUrl.port,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
