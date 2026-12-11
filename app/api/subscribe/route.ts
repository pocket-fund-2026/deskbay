import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

// Resend audience holds the list; unsubscribes go through the link in each broadcast.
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
    const res = await fetch(`https://api.resend.com/audiences/${process.env.RESEND_AUDIENCE_ID}/contacts`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email, unsubscribed: false }),
    });
    if (res.ok) return NextResponse.json({ ok: true });
    const body = await res.json().catch(() => null);
    console.error("Subscribe failed:", res.status, body?.name);
    // Typos and undeliverable domains come back as 4xx with a readable message.
    if (res.status === 422) {
      return NextResponse.json({ error: "Check that email address" }, { status: 400 });
    }
    return failed;
  } catch (err) {
    console.error("Subscribe failed:", err);
    return failed;
  }
}
