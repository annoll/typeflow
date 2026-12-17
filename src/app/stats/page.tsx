import type { Metadata } from "next";
import { StatsView } from "@/features/stats/StatsView";

export const metadata: Metadata = { title: "Stats" };

export default function StatsPage() {
  return (
    <section className="mx-auto max-w-[1040px]">
      <StatsView />
    </section>
  );
}
