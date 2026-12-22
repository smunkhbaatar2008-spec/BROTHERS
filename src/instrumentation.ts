/** Сервер асахад нэг удаа, дараа нь 12 цаг тутам хуучин захиалгыг цэвэрлэнэ */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { purgeOldOrders } = await import("@/server/cleanup");
  const run = () => purgeOldOrders().catch((e) => console.error("Хуучин захиалга цэвэрлэхэд алдаа гарлаа:", e));
  await run();
  setInterval(run, 12 * 3_600_000).unref();
}
