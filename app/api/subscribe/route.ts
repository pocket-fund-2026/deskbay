import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

// MailCheap owns the list, the confirmation email and unsubscribes.
export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  // Hidden field real visitors never fill in.
  if (raw?.company) return NextResponse.json({ ok: true });

  const email = typeof raw?.email === "string" ? raw.email.trim() : "";
  if (email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  const failed = NextResponse.json({ error: "Something went wrong. Try again." }, { status: 502 });
  try {
    const res = await fetch(`${process.env.MAILCHEAP_URL}/api/v1/contacts`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.MAILCHEAP_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ newsletter: "bombay-cafe-map", email, resubscribe: true }),
    });
    if (res.ok) return NextResponse.json({ ok: true });
    const body = await res.json().catch(() => null);
    console.error("Subscribe failed:", res.status, body?.error?.code);
    // Typos and undeliverable domains come back as 4xx with a readable message.
    if (res.status === 422 || res.status === 400) {
      return NextResponse.json({ error: body?.error?.message ?? "Check that email address" }, { status: 400 });
    }
    return failed;
  } catch (err) {
    console.error("Subscribe failed:", err);
    return failed;
  }
}
