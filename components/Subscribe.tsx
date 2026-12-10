"use client";

import { useState } from "react";

export default function Subscribe() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setStatus("sending");
    setError("");
    const res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
    if (res?.ok) return setStatus("done");
    setError((await res?.json().catch(() => null))?.error ?? "Something went wrong. Try again.");
    setStatus("idle");
  }

  return (
    <div className="mx-auto mt-9 max-w-6xl border-t border-paper/10 pt-6">
      <p className="wa-mono text-paper/65">Weekly email</p>
      <p className="mt-2 text-[13.5px] text-paper/65">New cafes on the map, and how they score for work. Once a week.</p>
      {status === "done" ? (
        <p role="status" className="mt-3 text-[14px]">Check your inbox and confirm your email.</p>
      ) : (
        <form onSubmit={submit} className="mt-3 flex max-w-md flex-wrap gap-2">
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            aria-label="Email address"
            placeholder="you@example.com"
            className="min-w-0 flex-1 rounded-full border border-paper/15 bg-transparent px-4 py-2 text-[14px]"
          />
          <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <button disabled={status === "sending"} className="wa-btn wa-btn--solid !bg-paper !text-ink disabled:opacity-60">
            {status === "sending" ? "Sending…" : "Subscribe"}
          </button>
        </form>
      )}
      {error && <p role="alert" className="mt-2 text-[13px]">{error}</p>}
    </div>
  );
}
