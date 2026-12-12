"use client";

import { useState } from "react";
import { Silkscreen } from "next/font/google";

const pixel = Silkscreen({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-pixel" });

type State = "idle" | "sending" | "done" | "error";

// Pixel art is drawn as SVG rects on a 24x24 grid (crispEdges), so it stays sharp at any size.
const R = (x: number, y: number, w: number, h: number, fill: string) => <rect key={`${x},${y},${w},${h},${fill}`} x={x} y={y} width={w} height={h} fill={fill} />;
const CREAM = "#fffaf0", LATTE = "#f2e6d3", COPPER = "#d98c4a", BROWN = "#b5651d", DARK = "#3a2216", BLUSH = "#f08a7e";

function Face({ state }: { state: State }) {
  if (state === "done")
    return <g>{R(5, 13, 1, 1, CREAM)}{R(6, 12, 1, 1, CREAM)}{R(7, 13, 1, 1, CREAM)}{R(12, 13, 1, 1, CREAM)}{R(13, 12, 1, 1, CREAM)}{R(14, 13, 1, 1, CREAM)}
      {R(8, 15, 6, 1, CREAM)}{R(9, 16, 4, 1, CREAM)}{R(4, 15, 2, 1, BLUSH)}{R(14, 15, 2, 1, BLUSH)}</g>;
  if (state === "sending")
    return <g className="px-eyes">{R(5, 13, 3, 1, CREAM)}{R(12, 13, 3, 1, CREAM)}{R(9, 15, 2, 2, CREAM)}</g>;
  if (state === "error")
    return <g>{R(6, 11, 2, 3, CREAM)}{R(12, 11, 2, 3, CREAM)}{R(8, 16, 1, 1, CREAM)}{R(9, 15, 2, 1, CREAM)}{R(11, 16, 1, 1, CREAM)}{R(17, 8, 1, 2, "#8fb8c4")}</g>;
  return <g><g className="px-eyes">{R(6, 12, 2, 2, CREAM)}{R(12, 12, 2, 2, CREAM)}</g>{R(8, 15, 1, 1, CREAM)}{R(9, 16, 2, 1, CREAM)}{R(11, 15, 1, 1, CREAM)}{R(4, 15, 2, 1, "#6b3a22")}{R(14, 15, 2, 1, "#6b3a22")}</g>;
}

function Cup({ state, level }: { state: State; level: number }) {
  return (
    <svg viewBox="0 0 24 24" className="px-cup" shapeRendering="crispEdges" aria-hidden="true">
      <defs><clipPath id="px-in"><rect x="3" y="8" width="14" height="12" /></clipPath></defs>
      {/* steam */}
      <g className="px-steam">
        <g className="px-s1">{R(6, 3, 2, 2, LATTE)}{R(7, 1, 2, 2, LATTE)}</g>
        <g className="px-s2">{R(10, 3, 2, 2, LATTE)}{R(9, 1, 2, 2, LATTE)}</g>
        <g className="px-s3">{R(14, 3, 2, 2, LATTE)}{R(13, 1, 2, 2, LATTE)}</g>
      </g>
      {/* glass mug: dark inside, coffee rises with `level` (0-5), foam on top */}
      {R(2, 7, 16, 1, CREAM)}{R(2, 7, 1, 13, CREAM)}{R(17, 7, 1, 13, CREAM)}{R(3, 20, 14, 1, CREAM)}
      {R(3, 8, 14, 12, DARK)}
      <g clipPath="url(#px-in)">
        <g className="px-fill" style={{ transform: `translateY(${(5 - level) * 2.4}px)` }}>
          {R(3, 8, 14, 13, BROWN)}{R(3, 8, 14, 1, LATTE)}{R(3, 9, 14, 1, COPPER)}
        </g>
      </g>
      {R(18, 10, 3, 1, CREAM)}{R(20, 11, 1, 5, CREAM)}{R(18, 16, 3, 1, CREAM)}
      <Face state={state} />
      {R(1, 21, 19, 2, LATTE)}{R(3, 23, 15, 1, "#b8a488")}
    </svg>
  );
}

const Bean = () => (
  <svg viewBox="0 0 5 6" className="px-beanSvg" shapeRendering="crispEdges" aria-hidden="true">
    {R(1, 0, 3, 1, BROWN)}{R(0, 1, 5, 4, BROWN)}{R(1, 5, 3, 1, BROWN)}{R(2, 1, 1, 4, "#6b3a22")}{R(1, 1, 1, 1, COPPER)}
  </svg>
);
const Heart = () => (
  <svg viewBox="0 0 7 6" className="px-heartSvg" shapeRendering="crispEdges" aria-hidden="true">
    {R(1, 0, 2, 1, BLUSH)}{R(4, 0, 2, 1, BLUSH)}{R(0, 1, 7, 2, BLUSH)}{R(1, 3, 5, 1, BLUSH)}{R(2, 4, 3, 1, BLUSH)}{R(3, 5, 1, 1, BLUSH)}{R(1, 1, 1, 1, "#ffd1c9")}
  </svg>
);

// Fixed offsets (not random) so server and client render the same markup.
const BEANS = [[-62, -58], [-40, -86], [-14, -70], [14, -92], [40, -66], [64, -84], [-80, -30], [82, -40], [-26, -104], [30, -108], [-54, -14], [58, -20]];

export default function Subscribe() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [len, setLen] = useState(0);

  // The cup fills as you type, then to the brim on submit.
  const level = state === "done" || state === "sending" ? 5 : state === "error" ? 1 : Math.min(3, Math.ceil(len / 7));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setState("sending");
    setError("");
    const [res] = await Promise.all([
      fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null),
      new Promise((r) => setTimeout(r, 900)), // let the pour animation play
    ]);
    if (res?.ok) return setState("done");
    setError((await res?.json().catch(() => null))?.error ?? "Something went wrong. Try again.");
    setState("error");
  }

  return (
    <div className={`${pixel.variable} px-wrap mx-auto mt-10 max-w-6xl`}>
      <section className="px-card" data-state={state} aria-labelledby="px-title">
        <div className="px-scene">
          <div className="px-cupbox"><Cup state={state} level={level} /></div>
          {state === "done" && (
            <div className="px-burst" aria-hidden="true">
              {BEANS.map(([x, y], i) => <span key={i} className="px-bean" style={{ "--x": `${x}px`, "--y": `${y}px`, "--d": `${i * 45}ms` } as React.CSSProperties}><Bean /></span>)}
              {[-34, 0, 34].map((x, i) => <span key={x} className="px-heart" style={{ "--x": `${x}px`, "--d": `${300 + i * 260}ms` } as React.CSSProperties}><Heart /></span>)}
            </div>
          )}
        </div>
        <div className="px-copy">
          <p className="px-kicker">The Sit Report</p>
          {state === "done" ? (
            <div role="status">
              <h2 id="px-title" className="px-title">Cup&apos;s full!</h2>
              <p className="px-text">Welcome aboard. Keep an eye on your inbox for the next Sit Report: a fresh Mumbai cafe theme, picked with care.</p>
            </div>
          ) : (
            <>
              <h2 id="px-title" className="px-title">A weekly cup of Mumbai cafes</h2>
              <p className="px-text">One new theme every week: where the wifi holds up, the quietest corners, old Bombay hideouts. Free, and you can leave any time.</p>
            </>
          )}
        </div>
        {state !== "done" && (
          <div className="px-action">
              <form onSubmit={submit} className="px-form">
              <label htmlFor="px-email" className="sr-only">Email address</label>
              <input id="px-email" type="email" name="email" required autoComplete="email" placeholder="you@email.com" className="px-input"
                onChange={(e) => { setLen(e.target.value.length); if (state === "error") setState("idle"); }} disabled={state === "sending"} />
              <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <button disabled={state === "sending"} className="px-btn">{state === "sending" ? "Pouring..." : state === "error" ? "Try again" : "Fill my cup"}</button>
            </form>
            <p role="alert" className="px-err">{state === "error" ? `Oops, spilled! ${error}` : ""}</p>
          </div>
        )}
      </section>
    </div>
  );
}
