"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface OverlayPreviewBackBarProps {
  room: string;
  query: string;
  position?: "top-right" | "bottom-right";
}

export function OverlayPreviewBackBar({
  room,
  query,
  position = "top-right",
}: OverlayPreviewBackBarProps) {
  const searchParams = useSearchParams();
  if (searchParams.get("preview") !== "1") {
    return null;
  }

  const posClass =
    position === "bottom-right" ? "bottom-4 right-4" : "top-4 right-4";

  return (
    <>
      {/* Dark backdrop only in ?preview=1 mode so browser preview stays readable while OBS remains 100% transparent */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[#090B10]"
      />
      <div className={`fixed z-50 flex items-center gap-2 ${posClass}`}>
        <Link
          href={`/control/${room}?${query}`}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0F131C]/95 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-white/30 hover:bg-[#161B26]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Panel Operator</span>
        </Link>
      </div>
    </>
  );
}
