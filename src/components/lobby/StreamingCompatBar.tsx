"use client";

import { STREAMING_APPS } from "@/lib/streamingApps";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function StreamingCompatBar({
  label = "Siap Pakai di OBS, TikTok Live Studio & lainnya",
}: {
  label?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-md border border-white/10 bg-[#090B10]/70 px-3 py-2 text-xs text-slate-400">
      <span>{label}</span>
      <div className="flex items-center gap-2">
        {STREAMING_APPS.map((app) => (
          <Tooltip key={app.name}>
            <TooltipTrigger className="inline-flex h-6 w-6 items-center justify-center rounded border border-white/10 bg-[#0F131C] p-1 opacity-80 transition hover:border-white/25 hover:opacity-100">
              <img
                src={app.icon}
                alt={app.name}
                width={16}
                height={16}
                className="h-4 w-4 object-contain"
              />
            </TooltipTrigger>
            <TooltipContent className="border border-white/10 bg-[#11151E] text-xs text-white">
              <span className="font-semibold">{app.name}</span>
              <span className="text-slate-400"> · {app.sourceType}</span>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}
