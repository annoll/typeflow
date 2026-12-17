import { StorageBanner } from "@/features/results/StorageBanner";
import { TypingTestLoader } from "@/features/typing/components/TypingTestLoader";

export default function HomePage() {
  return (
    <section className="mx-auto max-w-[880px]">
      <StorageBanner />
      <TypingTestLoader />
    </section>
  );
}
