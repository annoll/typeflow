"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StorageBanner } from "@/features/results/StorageBanner";
import type { SessionRecord } from "@/lib/db/session-repository";
import { currentInputType } from "@/lib/input-type";
import { testsFor, type InputType } from "./compute-stats";
import { BestsTab } from "./BestsTab";
import { EmptyStats } from "./EmptyStats";
import { HistoryTab } from "./HistoryTab";
import { OverviewTab } from "./OverviewTab";
import { StatsSkeleton } from "./StatsSkeleton";
import { useSessions } from "./useSessions";

const SECTIONS = [
  { value: "overview", label: "Overview" },
  { value: "bests", label: "Bests" },
  { value: "history", label: "History" },
] as const;

const INPUTS = [
  { value: "physical", label: "Physical" },
  { value: "touch", label: "Touch" },
] as const;

type Section = (typeof SECTIONS)[number]["value"];

function StatsContent({ records }: { records: readonly SessionRecord[] }) {
  const [chosenInput, setChosenInput] = useState<InputType | null>(null);
  const [section, setSection] = useState<Section>("overview");

  if (!records.some((record) => record.kind === "test")) {
    return (
      <EmptyStats message="No tests yet. Finish one test to see your progress." />
    );
  }

  // Only rendered in the browser, after the records arrive.
  const input = chosenInput ?? currentInputType();
  const tests = testsFor(records, input);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label="Section"
          options={SECTIONS}
          value={section}
          onChange={setSection}
        />
        <SegmentedControl
          label="Keyboard type"
          options={INPUTS}
          value={input}
          onChange={setChosenInput}
        />
      </div>

      {tests.length === 0 ? (
        <EmptyStats
          message={`No tests with a ${input} keyboard yet. Switch the keyboard type or finish a test.`}
        />
      ) : section === "overview" ? (
        <OverviewTab records={records} input={input} />
      ) : section === "bests" ? (
        <BestsTab tests={tests} />
      ) : (
        // The key starts the list from the top when the keyboard type changes.
        <HistoryTab key={input} tests={tests} />
      )}
    </div>
  );
}

export function StatsView() {
  const sessions = useSessions();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1 font-semibold">Stats</h1>
      {sessions.status === "loading" && <StatsSkeleton />}
      {sessions.status === "failed" && (
        <>
          <StorageBanner />
          <EmptyStats message="Couldn't load your history." />
        </>
      )}
      {sessions.status === "ready" && (
        <StatsContent records={sessions.records} />
      )}
    </div>
  );
}
