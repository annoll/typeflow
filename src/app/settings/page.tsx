import type { Metadata } from "next";
import { ThemeSetting } from "@/features/settings/ThemeSetting";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <section className="mx-auto max-w-[640px]">
      <h1 className="text-h1 font-semibold">Settings</h1>
      <h2 className="mt-8 mb-4 text-h2 font-semibold">Appearance</h2>
      <ThemeSetting />
    </section>
  );
}
