import type { SessionRecord } from "@/lib/db/session-repository";

/** A best guess from the pointer. Browser only. */
export function currentInputType(): SessionRecord["input"] {
  return window.matchMedia("(pointer: coarse)").matches ? "touch" : "physical";
}
