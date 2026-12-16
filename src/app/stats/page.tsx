import type { Metadata } from "next";

export const metadata: Metadata = { title: "Stats" };

export default function StatsPage() {
  return (
    <section className="mx-auto max-w-[1040px]">
      <h1 className="text-h1 font-semibold">Stats</h1>
      <p className="mt-2 text-text-muted">Statistics are not built yet.</p>
    </section>
  );
}
