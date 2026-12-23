import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// PostgreSQL (Neon). Vercel дээр Neon-ий pooled хаяг (DATABASE_URL) ашиглагдана.
const createAdapter = () => {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL тохируулаагүй байна (.env файлыг шалгана уу).");
  return new PrismaPg({ connectionString });
};

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient({ adapter: createAdapter() });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
