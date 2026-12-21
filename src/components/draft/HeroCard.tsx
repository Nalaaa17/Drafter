"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";

export interface HeroItem {
  id: string;
  name: string;
  role: string;
  accent: string;
  abbr: string;
}

export type HeroStatus = "available" | "banned" | "picked";

interface HeroCardControlProps {
  variant?: "control";
  hero: HeroItem;
  status?: HeroStatus;
  disabled?: boolean;
  onSelect?: (hero: HeroItem) => void;
}

interface HeroCardOverlayPickProps {
  variant: "overlay-pick";
  hero: HeroItem | null;
  team: "blue" | "red";
  slotIndex: number;
  isActive?: boolean;
  size?: "sm" | "lg";
}

interface HeroCardOverlayBanProps {
  variant: "overlay-ban";
  hero: HeroItem | null;
  team: "blue" | "red";
  slotIndex: number;
  isActive?: boolean;
  size?: "sm" | "lg";
}

export type HeroCardProps =
  | HeroCardControlProps
  | HeroCardOverlayPickProps
  | HeroCardOverlayBanProps;

export function HeroCard(props: HeroCardProps) {
  if (props.variant === "overlay-ban") {
    const { hero, team, slotIndex, isActive = false, size = "lg" } = props;
    const dimClass = size === "lg" ? "h-14 w-14" : "h-10 w-10";
    const iconClass = size === "lg" ? "h-8 w-8" : "h-5 w-5";
    const abbrClass = size === "lg" ? "text-lg" : "text-xs";

    const activeBorder =
      team === "blue"
        ? "border-[var(--blue-bright)] bg-blue-950/45"
        : "border-[var(--red-bright)] bg-rose-950/45";

    return (
      <div
        className={`relative flex ${dimClass} items-center justify-center rounded-lg border transition ${
          isActive
            ? activeBorder
            : "border-[var(--border-rack)] bg-[var(--bg-rack)]"
        }`}
      >
        {hero ? (
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex h-full w-full items-center justify-center"
          >
            <span
              className={`font-display ${abbrClass} font-bold text-slate-400 grayscale`}
            >
              {hero.abbr}
            </span>
            <X className={`absolute ${iconClass} text-[var(--red-team)] stroke-[2.5]`} />
          </motion.div>
        ) : (
          <span className="font-mono-data text-[11px] text-[var(--ink-muted)]">
            {slotIndex + 1}
          </span>
        )}
      </div>
    );
  }

  if (props.variant === "overlay-pick") {
    const { hero, team, slotIndex, isActive = false, size = "lg" } = props;
    const activeBorder =
      team === "blue"
        ? "border-[var(--blue-bright)] bg-blue-950/35"
        : "border-[var(--red-bright)] bg-rose-950/35";
    const abbrColor =
      team === "blue" ? "text-[var(--blue-bright)]" : "text-[var(--red-bright)]";

    if (size === "lg") {
      return (
        <div
          className={`flex h-28 flex-col items-center justify-center rounded-lg border p-2 transition ${
            isActive
              ? activeBorder
              : "border-[var(--border-rack)] bg-[#0a0d12]/90"
          }`}
        >
          {hero ? (
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center text-center"
            >
              <span
                className="mb-1.5 flex h-10 w-10 items-center justify-center rounded-md font-display text-base font-bold text-slate-950"
                style={{ backgroundColor: hero.accent }}
              >
                {hero.abbr}
              </span>
              <span className="text-sm font-bold text-white">{hero.name}</span>
              <span className="font-mono-data text-[10px] uppercase text-[var(--ink-secondary)]">
                {hero.role}
              </span>
            </motion.div>
          ) : (
            <span className="font-mono-data text-xs text-[var(--ink-muted)]">
              {isActive ? "MEMILIH..." : `PICK ${slotIndex + 1}`}
            </span>
          )}
        </div>
      );
    }

    return (
      <div
        className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 transition ${
          isActive
            ? activeBorder
            : "border-[var(--border-rack)] bg-[var(--bg-rack)]"
        }`}
      >
        {team === "blue" ? (
          <>
            {hero ? (
              <motion.div
                key={hero.id}
                initial={{ x: -8, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-2.5"
              >
                <span className={`font-display text-sm font-bold w-6 ${abbrColor}`}>
                  {hero.abbr}
                </span>
                <span className="text-sm font-semibold text-white">
                  {hero.name}
                </span>
              </motion.div>
            ) : (
              <span className="text-xs text-[var(--ink-muted)]">
                {isActive ? "Menunggu pilihan..." : `Pick ${slotIndex + 1}`}
              </span>
            )}
            {hero && (
              <span className="text-xs capitalize text-[var(--ink-secondary)]">
                {hero.role}
              </span>
            )}
          </>
        ) : (
          <>
            {hero ? (
              <span className="text-xs capitalize text-[var(--ink-secondary)]">
                {hero.role}
              </span>
            ) : (
              <span />
            )}
            {hero ? (
              <motion.div
                key={hero.id}
                initial={{ x: 8, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-2.5"
              >
                <span className="text-sm font-semibold text-white">
                  {hero.name}
                </span>
                <span className={`font-display text-sm font-bold w-6 text-right ${abbrColor}`}>
                  {hero.abbr}
                </span>
              </motion.div>
            ) : (
              <span className="text-xs text-[var(--ink-muted)]">
                {isActive ? "Menunggu pilihan..." : `Pick ${slotIndex + 1}`}
              </span>
            )}
          </>
        )}
      </div>
    );
  }

  // Control variant (button)
  const { hero, status = "available", disabled = false, onSelect } = props;
  const isUsed = status !== "available";
  const isDisabled = disabled || isUsed;

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => onSelect?.(hero)}
      className={`min-h-[44px] w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition ${
        isDisabled
          ? "border-white/5 bg-transparent opacity-40 cursor-not-allowed"
          : "border-[var(--border-rack)] bg-[var(--bg-obsidian)] hover:border-[var(--blue-bright)] hover:bg-[var(--bg-panel)]"
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-display text-xs font-bold ${
            status === "banned"
              ? "bg-slate-800 text-slate-400 grayscale"
              : "text-slate-950"
          }`}
          style={status === "banned" ? undefined : { backgroundColor: hero.accent }}
        >
          {hero.abbr}
        </span>
        <div className="min-w-0">
          <div className="truncate text-xs sm:text-sm font-semibold text-white">
            {hero.name}
          </div>
          <div className="text-[11px] capitalize text-[var(--ink-muted)]">
            {hero.role}
          </div>
        </div>
      </div>

      {status !== "available" && (
        <span
          className={`shrink-0 font-mono-data text-[10px] font-semibold uppercase ${
            status === "banned" ? "text-[var(--red-bright)]" : "text-[var(--blue-bright)]"
          }`}
        >
          {status === "banned" ? "BANNED" : "PICKED"}
        </span>
      )}
    </button>
  );
}
