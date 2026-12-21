import mlbbHeroes from "@/data/mlbb.json";
import hokHeroes from "@/data/hok.json";
import type { HeroItem } from "@/components/draft/HeroCard";
import type { GameType } from "@/lib/draftOrder";

export function getHeroesByGame(game: GameType): HeroItem[] {
  return (game === "hok" ? hokHeroes : mlbbHeroes) as HeroItem[];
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
