import "server-only";
import bcrypt from "bcryptjs";
import { getServerSession, type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { rateLimit } from "./rate-limit";
import { loginSchema } from "./validation";

// Бүртгэлгүй имэйл дээр ч ижил хугацаа зарцуулж, имэйл байгаа эсэхийг илчлэхгүй
const DUMMY_HASH = bcrypt.hashSync("brothers-dummy", 12);

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 30 * 24 * 3600 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials, req) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;
        const ip = String(req.headers?.["x-forwarded-for"] ?? "local").split(",")[0];
        if (!rateLimit(`login:${email}`, 10, 15 * 60_000) || !rateLimit(`login-ip:${ip}`, 50, 15 * 60_000)) throw new Error("RATE_LIMIT");
        const user = await db.user.findUnique({ where: { email } });
        const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
        return user && valid ? { id: user.id, name: user.name, email: user.email } : null;
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      return session;
    },
  },
};

/** Нэвтэрсэн хэрэглэгчийг өгөгдлийн сангаас уншина: эрхийг нь хассан эсвэл устгасан бол шууд мөрдөгдөнө */
export const getUser = cache(async () => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return db.user.findUnique({ where: { id: session.user.id }, select: { id: true, name: true, email: true, phone: true, role: true } });
});

export async function requireUser(next: string) {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Админы хуудас болон үйлдэл бүрийн эхэнд заавал дуудна */
export async function requireAdmin() {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/account?denied=1");
  return user;
}
