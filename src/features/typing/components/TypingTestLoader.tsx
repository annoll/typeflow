"use client";

import dynamic from "next/dynamic";

/** Words are random, so the test renders only in the browser. */
export const TypingTestLoader = dynamic(() => import("./TypingTest"), {
  ssr: false,
  loading: () => (
    <p className="min-h-64 text-text-muted">Loading the typing test…</p>
  ),
});
