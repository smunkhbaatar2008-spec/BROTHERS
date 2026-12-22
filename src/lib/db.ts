import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

// PostgreSQL руу шилжихдээ зөвхөн энэ функцийг солино:
//   import { PrismaPg } from "@prisma/adapter-pg";
//   const createAdapter = () => new PrismaPg({ connectionString: process.env.DATABASE_URL });
const createAdapter = () => new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./prisma/dev.db" });

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient({ adapter: createAdapter() });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
