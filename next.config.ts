import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prisma Postgres adapteri — xarici paket kimi saxlanılır.
  serverExternalPackages: ["pg", "@prisma/adapter-pg"],
};

export default nextConfig;
