"use client";

import dynamic from "next/dynamic";

// three.js is ~150 kB gzipped; keep it out of the initial bundle and off the server.
const CafeScene = dynamic(() => import("./CafeScene"), { ssr: false });

export default function CafeSceneLoader() {
  return <CafeScene />;
}
