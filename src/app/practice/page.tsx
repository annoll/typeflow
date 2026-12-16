import type { Metadata } from "next";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  return (
    <section className="mx-auto max-w-[880px]">
      <h1 className="text-h1 font-semibold">Practice</h1>
      <p className="mt-2 text-text-muted">Drills are not built yet.</p>
    </section>
  );
}
