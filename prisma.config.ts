import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migration нь pooler-оор биш шууд холболтоор явах ёстой.
// Vercel-ийн Neon интеграц DATABASE_URL_UNPOOLED-ийг өөрөө нэмдэг.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "" },
});
