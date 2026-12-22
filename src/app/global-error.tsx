"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="mn">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "15vh 1.5rem", maxWidth: "40rem", margin: "0 auto" }}>
        <h1>Сайт түр ажиллахгүй байна</h1>
        <p>Хэдэн минутын дараа дахин оролдоно уу.</p>
        <button type="button" onClick={reset} style={{ background: "#2340ff", color: "#fff", border: 0, borderRadius: 999, padding: "0.9rem 1.6rem", fontSize: "1rem" }}>Дахин оролдох</button>
      </body>
    </html>
  );
}
