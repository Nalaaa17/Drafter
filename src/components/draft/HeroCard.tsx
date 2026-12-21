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
  transparentFrame?: boolean;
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
  transparentFrame?: boolean;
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
        className={`${sizeClass} shrink-0 rounded-md object-cover object-top ${
          grayscale ? "grayscale brightness-75" : ""
        }`}
      />
    );
  }

  return (
    <span
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-md border border-white/10 bg-[#161B26] font-jakarta ${textClass} font-bold ${
        grayscale ? "text-slate-500" : "text-slate-200"
      }`}
    >
      {hero.abbr}
    </span>
  );
}

function OverlayPickPortrait({ hero }: { hero: HeroItem }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [hero.id, hero.image]);

  if (hero.image && !imgFailed) {
    return (
      <>
        <img
          src={hero.image}
          alt={hero.name}
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#090B10] via-[#090B10]/70 to-transparent"
        />
      </>
    );
  }

  return (
    <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-[#161B26] font-jakarta text-sm font-bold text-slate-200">
      {hero.abbr}
    </div>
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
    const {
      hero,
      team,
      slotIndex,
      isActive = false,
      size = "lg",
      transparentFrame = false,
    } = props;
    const dimClass = size === "lg" ? "h-14 w-14" : "h-10 w-10";
    const avatarSize = size === "lg" ? "h-full w-full" : "h-8 w-8";
    const iconClass = size === "lg" ? "h-3.5 w-3.5" : "h-3 w-3";
    const abbrClass = size === "lg" ? "text-sm" : "text-xs";

    const activeBorder =
      size === "lg"
        ? team === "blue"
          ? transparentFrame
            ? "border-[#3B82F6] bg-transparent"
            : "border-[#3B82F6] bg-[#10131A]/95"
          : transparentFrame
            ? "border-[#E11D48] bg-transparent"
            : "border-[#E11D48] bg-[#10131A]/95"
        : team === "blue"
          ? "border-[var(--blue-bright)] bg-blue-950/45"
          : "border-[var(--red-bright)] bg-rose-950/45";

    return (
      <div
        className={`relative flex ${dimClass} items-center justify-center rounded-lg border transition overflow-hidden ${
          isActive
            ? activeBorder
            : size === "lg"
              ? transparentFrame
                ? "border-transparent bg-transparent"
                : "border-white/10 bg-[#10131A]/95"
              : "border-[var(--border-rack)] bg-[var(--bg-rack)]"
        }`}
      >
        {hero ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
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
            <span className="absolute right-1 bottom-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#090B10]/85 border border-white/15">
              <X className={`${iconClass} text-[#E11D48] stroke-[2.5]`} aria-hidden="true" />
            </span>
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
      transparentFrame = false,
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
      const overlayPickBorder =
        team === "blue"
          ? "border-[#3B82F6]"
          : "border-[#E11D48]";

      return (
        <div
          className={`relative flex h-28 flex-col items-center overflow-hidden rounded-lg border transition ${
            transparentFrame ? "bg-transparent" : "bg-[#10131A]/95"
          } ${
            hero || isActive ? "justify-end" : "justify-end pb-3"
          } ${
            isActive
              ? overlayPickBorder
              : transparentFrame
                ? "border-transparent"
                : "border-white/10"
          }`}
        >
          {hero ? (
            <motion.div
              key={hero.id}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex h-full w-full flex-col items-center justify-end p-2"
            >
              <OverlayPickPortrait hero={hero} />

              <div className="relative z-10 flex flex-col items-center text-center">
                <span className="text-sm font-bold leading-tight text-white drop-shadow-sm">
                  {hero.name}
                </span>
                <RoleBadge hero={hero} />
              </div>
            </motion.div>
          ) : (
            <span className="font-mono-data text-[11px] tracking-wider text-slate-400">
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
          sizeClass="h-9 w-9"
          textClass="text-xs"
          grayscale={isUsed}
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
