import "dotenv/config";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "../src/lib/db";

const input = z.tuple([z.email("Имэйл буруу байна"), z.string().min(8, "Нууц үг дор хаяж 8 тэмдэгт").max(72)]);

async function main() {
  const parsed = input.safeParse(process.argv.slice(2, 4));
  if (!parsed.success) {
    console.error("Хэрэглээ: npm run admin:create -- <имэйл> <нууц үг>\n" + parsed.error.issues.map((i) => `- ${i.message}`).join("\n"));
    process.exitCode = 1;
    return;
  }
  const email = parsed.data[0].toLowerCase();
  const passwordHash = await bcrypt.hash(parsed.data[1], 12);
  await db.user.upsert({ where: { email }, create: { email, name: "Админ", role: "ADMIN", passwordHash }, update: { role: "ADMIN", passwordHash } });
  console.log(`Админ бэлэн: ${email}`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => db.$disconnect());
