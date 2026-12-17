"use client";

import { useEffect, useState } from "react";
import { isStorageAvailable } from "@/lib/db/is-storage-available";

export function StorageBanner() {
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    isStorageAvailable().then((isAvailable) => setIsBlocked(!isAvailable));
  }, []);

  if (!isBlocked) return null;

  return (
    <p
      role="status"
      className="typing-chrome mb-4 rounded-md border border-border bg-surface px-4 py-3 text-small text-warning"
    >
      Results can&apos;t be saved in this browser mode.
    </p>
  );
}
