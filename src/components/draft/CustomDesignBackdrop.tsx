"use client";

import { useEffect, useState } from "react";

interface CustomDesignBackdropProps {
  enabled: boolean;
  url: string;
}

export function CustomDesignBackdrop({
  enabled,
  url,
}: CustomDesignBackdropProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  const trimmed = url.trim();
  if (!enabled || !trimmed || failed) {
    return null;
  }

  return (
    <img
      src={trimmed}
      alt=""
      aria-hidden="true"
      onError={() => setFailed(true)}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full object-contain"
    />
  );
}
