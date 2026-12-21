import mlbbHeroes from "@/data/mlbb.json";
import hokHeroes from "@/data/hok.json";
import type { HeroItem } from "@/components/draft/HeroCard";
import type { GameType } from "@/lib/draftOrder";

type RawHero = Omit<HeroItem, "image" | "roleIcon"> & {
  image?: string;
  roleIcon?: string;
};

export function getHeroesByGame(game: GameType): HeroItem[] {
  const raw = (game === "hok" ? hokHeroes : mlbbHeroes) as RawHero[];
  return raw.map((h) => ({
    ...h,
    image: h.image ?? `/heroes/${game}/${h.id}.webp`,
    roleIcon: h.roleIcon ?? `/roles/${h.role}.svg`,
  }));
}

export function getRolesByGame(game: GameType): readonly string[] {
  if (game === "hok") {
    return ["all", "farm", "mid", "roam", "jungle", "clash"] as const;
  }
  return ["all", "gold", "mid", "roam", "jungle", "exp"] as const;
}

export function getHeroMapByGame(game: GameType): Map<string, HeroItem> {
  return new Map(getHeroesByGame(game).map((h) => [h.id, h]));
}
