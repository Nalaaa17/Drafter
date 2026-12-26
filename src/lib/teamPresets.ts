export interface TeamPreset {
  id: string;
  name: string;
  logoUrl: string;
  updatedAt: string;
}

const PRESETS_STORAGE_KEY = "drafter:team-presets";

export function listTeamPresets(): TeamPreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is TeamPreset =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.name === "string"
      )
      .sort(
        (a, b) =>
          new Date(b.updatedAt || 0).getTime() -
          new Date(a.updatedAt || 0).getTime()
      );
  } catch {
    return [];
  }
}

export function saveTeamPreset(name: string, logoUrl: string): TeamPreset[] {
  const trimmedName = name.trim();
  if (!trimmedName) return listTeamPresets();

  const current = listTeamPresets();
  const normalized = trimmedName.toLowerCase();
  const now = new Date().toISOString();

  const existingIndex = current.findIndex(
    (p) => p.name.trim().toLowerCase() === normalized
  );

  let next: TeamPreset[];
  if (existingIndex >= 0) {
    next = current.map((p, idx) =>
      idx === existingIndex
        ? { ...p, name: trimmedName, logoUrl: logoUrl.trim(), updatedAt: now }
        : p
    );
  } else {
    const id = `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    next = [
      { id, name: trimmedName, logoUrl: logoUrl.trim(), updatedAt: now },
      ...current,
    ].slice(0, 24);
  }

  try {
    window.localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function deleteTeamPreset(id: string): TeamPreset[] {
  const next = listTeamPresets().filter((p) => p.id !== id);
  try {
    window.localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function isLogoUsedInPresets(logoUrl: string): boolean {
  const trimmed = logoUrl.trim();
  if (!trimmed) return false;
  return listTeamPresets().some((p) => p.logoUrl.trim() === trimmed);
}
