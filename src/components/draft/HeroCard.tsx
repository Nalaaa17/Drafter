"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";

export interface HeroItem {
  id: string;
  name: string;
  role: string;
  accent: string;
  abbr: string;
  image?: string;
  roleIcon?: string;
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
  interactive?: boolean;
  isSwapSelected?: boolean;
  onClick?: () => void;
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

function HeroAvatar({
  hero,
  sizeClass,
  textClass,
  grayscale = false,
}: {
  hero: HeroItem;
  sizeClass: string;
  textClass: string;
  grayscale?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [hero.id, hero.image]);

  if (hero.image && !imgFailed) {
    return (
      <img
        src={hero.image}
        alt={hero.name}
        onError={() => setImgFailed(true)}
        className={`${sizeClass} shrink-0 rounded-md object-cover ${
          grayscale ? "grayscale brightness-75" : ""
        }`}
      />
    );
  }

  return (
    <span
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-md font-display ${textClass} font-bold ${
        grayscale ? "bg-slate-800 text-slate-400 grayscale" : "text-slate-950"
      }`}
      style={grayscale ? undefined : { backgroundColor: hero.accent }}
    >
      {hero.abbr}
    </span>
  );
}

function RoleBadge({ hero }: { hero: HeroItem }) {
  const [iconFailed, setIconFailed] = useState(false);

  useEffect(() => {
    setIconFailed(false);
  }, [hero.role, hero.roleIcon]);

  return (
    <span className="inline-flex items-center gap-1 text-[11px] capitalize text-[var(--ink-secondary)]">
      {hero.roleIcon && !iconFailed && (
        <img
          src={hero.roleIcon}
          alt={hero.role}
          width={12}
          height={12}
          onError={() => setIconFailed(true)}
          className="h-3 w-3 object-contain opacity-80"
        />
      )}
      <span>{hero.role}</span>
    </span>
  );
}

export function HeroCard(props: HeroCardProps) {
  if (props.variant === "overlay-ban") {
    const { hero, team, slotIndex, isActive = false, size = "lg" } = props;
    const dimClass = size === "lg" ? "h-14 w-14" : "h-10 w-10";
    const avatarSize = size === "lg" ? "h-12 w-12" : "h-8 w-8";
    const iconClass = size === "lg" ? "h-8 w-8" : "h-5 w-5";
    const abbrClass = size === "lg" ? "text-base" : "text-xs";

    const activeBorder =
      team === "blue"
        ? "border-[var(--blue-bright)] bg-blue-950/45"
        : "border-[var(--red-bright)] bg-rose-950/45";

    return (
      <div
        className={`relative flex ${dimClass} items-center justify-center rounded-lg border transition overflow-hidden ${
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
            <HeroAvatar
              hero={hero}
              sizeClass={avatarSize}
              textClass={abbrClass}
              grayscale={true}
            />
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
    const {
      hero,
      team,
      slotIndex,
      isActive = false,
      size = "lg",
      interactive = false,
      isSwapSelected = false,
      onClick,
    } = props;

    const activeBorder =
      team === "blue"
        ? "border-[var(--blue-bright)] bg-blue-950/35"
        : "border-[var(--red-bright)] bg-rose-950/35";

    const swapBorder = isSwapSelected
      ? "border-[var(--tally-amber)] bg-amber-950/35 ring-2 ring-amber-400/50"
      : isActive
        ? activeBorder
        : "border-[var(--border-rack)] bg-[var(--bg-rack)]";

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
              <div className="mb-1.5">
                <HeroAvatar hero={hero} sizeClass="h-10 w-10" textClass="text-base" />
              </div>
              <span className="text-sm font-bold text-white leading-tight">
                {hero.name}
              </span>
              <RoleBadge hero={hero} />
            </motion.div>
          ) : (
            <span className="font-mono-data text-xs text-[var(--ink-muted)]">
              {isActive ? "MEMILIH..." : `PICK ${slotIndex + 1}`}
            </span>
          )}
        </div>
      );
    }

    const content =
      team === "blue" ? (
        <>
          {hero ? (
            <motion.div
              key={hero.id}
              initial={{ x: -8, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-2.5 min-w-0"
            >
              <HeroAvatar hero={hero} sizeClass="h-7 w-7" textClass="text-xs" />
              <span className="truncate text-sm font-semibold text-white">
                {hero.name}
              </span>
            </motion.div>
          ) : (
            <span className="text-xs text-[var(--ink-muted)]">
              {isActive ? "Menunggu pilihan..." : `Pick ${slotIndex + 1}`}
            </span>
          )}
          {hero && <RoleBadge hero={hero} />}
        </>
      ) : (
        <>
          {hero ? <RoleBadge hero={hero} /> : <span />}
          {hero ? (
            <motion.div
              key={hero.id}
              initial={{ x: 8, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-2.5 min-w-0"
            >
              <span className="truncate text-sm font-semibold text-white">
                {hero.name}
              </span>
              <HeroAvatar hero={hero} sizeClass="h-7 w-7" textClass="text-xs" />
            </motion.div>
          ) : (
            <span className="text-xs text-[var(--ink-muted)]">
              {isActive ? "Menunggu pilihan..." : `Pick ${slotIndex + 1}`}
            </span>
          )}
        </>
      );

    if (interactive) {
      return (
        <motion.button
          layout
          type="button"
          disabled={!hero}
          onClick={onClick}
          className={`min-h-[44px] w-full flex items-center justify-between rounded-lg border px-3 py-2 transition ${swapBorder} ${
            hero ? "cursor-pointer hover:border-[var(--tally-amber)]" : "cursor-default"
          }`}
        >
          {content}
        </motion.button>
      );
    }

    return (
      <div
        className={`flex items-center justify-between rounded-lg border px-3 py-2 transition ${swapBorder}`}
      >
        {content}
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
        <HeroAvatar
          hero={hero}
          sizeClass="h-7 w-7"
          textClass="text-xs"
          grayscale={status === "banned"}
        />
        <div className="min-w-0">
          <div className="truncate text-xs sm:text-sm font-semibold text-white">
            {hero.name}
          </div>
          <RoleBadge hero={hero} />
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
