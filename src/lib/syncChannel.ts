import type { DraftMode, GameType } from "./draftOrder";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

export type SyncMode = "realtime" | "offline";
export type ConnectionStatus =
  | "connected"
  | "reconnecting"
  | "offline"
  | "unconfigured";

export interface DraftSessionState {
  room_code: string;
  game_type: GameType;
  draft_mode: DraftMode;
  blue_team_name: string;
  red_team_name: string;
  blue_score: number;
  red_score: number;
  bestOf: 3 | 5;
  tournamentName: string;
  matchStage: string;
  tournamentLogo: string;
  blueTeamLogo: string;
  redTeamLogo: string;
  sponsorLogo1: string;
  sponsorLogo2: string;
  showMinimapFrame: boolean;
  hudGapHeight: number;
  draftUseCustomDesign: boolean;
  draftCustomDesignUrl: string;
  draftHideDefaultFrame: boolean;
  nocamUseCustomDesign: boolean;
  nocamCustomDesignUrl: string;
  nocamHideDefaultFrame: boolean;
  ingameUseCustomDesign: boolean;
  ingameCustomDesignUrl: string;
  ingameHideDefaultFrame: boolean;
  customDataOffsetY: number;
  customDataScale: number;
  bans: {
    blue: string[];
    red: string[];
  };
  picks: {
    blue: string[];
    red: string[];
  };
  current_phase: number;
  timer_end_at: string | null;
  is_paused: boolean;
  remaining_seconds: number;
  updated_at: string;
}

const STORAGE_PREFIX = "drafter:";

export function createInitialSession(
  roomCode: string,
  gameType: GameType = "mlbb",
  draftMode: DraftMode = "tournament"
): DraftSessionState {
  return {
    room_code: roomCode,
    game_type: gameType,
    draft_mode: draftMode,
    blue_team_name: "BLUE TEAM",
    red_team_name: "RED TEAM",
    blue_score: 0,
    red_score: 0,
    bestOf: 5,
    tournamentName: "",
    matchStage: "",
    tournamentLogo: "",
    blueTeamLogo: "",
    redTeamLogo: "",
    sponsorLogo1: "",
    sponsorLogo2: "",
    showMinimapFrame: true,
    hudGapHeight: 38,
    draftUseCustomDesign: false,
    draftCustomDesignUrl: "",
    draftHideDefaultFrame: true,
    nocamUseCustomDesign: false,
    nocamCustomDesignUrl: "",
    nocamHideDefaultFrame: true,
    ingameUseCustomDesign: false,
    ingameCustomDesignUrl: "",
    ingameHideDefaultFrame: true,
    customDataOffsetY: 0,
    customDataScale: 1,
    bans: { blue: [], red: [] },
    picks: { blue: [], red: [] },
    current_phase: 0,
    timer_end_at: null,
    is_paused: true,
    remaining_seconds: 30,
    updated_at: new Date().toISOString(),
  };
}

export function saveLocalSession(state: DraftSessionState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${state.room_code}`,
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalSession(roomCode: string): DraftSessionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${roomCode}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DraftSessionState>;
    const defaults = createInitialSession(
      roomCode,
      parsed.game_type === "hok" ? "hok" : "mlbb",
      parsed.draft_mode === "ranked" ? "ranked" : "tournament"
    );
    return { ...defaults, ...parsed };
  } catch {
    return null;
  }
}

export function listRecentLocalSessions(limit = 5): DraftSessionState[] {
  if (typeof window === "undefined") return [];
  const items: DraftSessionState[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith(STORAGE_PREFIX)) continue;
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as DraftSessionState;
      if (parsed && typeof parsed.room_code === "string") {
        items.push(parsed);
      }
    }
  } catch {
    return [];
  }
  return items
    .sort(
      (a, b) =>
        new Date(b.updated_at || 0).getTime() -
        new Date(a.updated_at || 0).getTime()
    )
    .slice(0, limit);
}

export function removeLocalSession(roomCode: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(`${STORAGE_PREFIX}${roomCode}`);
  } catch {
    // Ignore storage errors
  }
}

function normalizeRemoteRow(
  row: Record<string, unknown>,
  localFallback?: DraftSessionState | null
): DraftSessionState {
  const timerEndAt =
    typeof row.timer_end_at === "string" ? row.timer_end_at : null;
  const isPaused = typeof row.is_paused === "boolean" ? row.is_paused : true;
  const fallbackRemaining = localFallback?.remaining_seconds ?? 30;
  const computedRemaining =
    !isPaused && timerEndAt
      ? Math.max(
          0,
          Math.ceil((new Date(timerEndAt).getTime() - Date.now()) / 1000)
        )
      : fallbackRemaining;

  const bans = (row.bans as { blue?: string[]; red?: string[] }) || {};
  const picks = (row.picks as { blue?: string[]; red?: string[] }) || {};

  return {
    room_code: String(row.room_code ?? ""),
    game_type: row.game_type === "hok" ? "hok" : "mlbb",
    draft_mode: row.draft_mode === "ranked" ? "ranked" : "tournament",
    blue_team_name: String(row.blue_team_name ?? "BLUE TEAM"),
    red_team_name: String(row.red_team_name ?? "RED TEAM"),
    blue_score: Number(row.blue_score ?? 0),
    red_score: Number(row.red_score ?? 0),
    bestOf:
      row.bestOf === 3 || row.best_of === 3
        ? 3
        : localFallback?.bestOf === 3
          ? 3
          : 5,
    tournamentName: String(
      row.tournamentName ?? row.tournament_name ?? localFallback?.tournamentName ?? ""
    ),
    matchStage: String(
      row.matchStage ?? row.match_stage ?? localFallback?.matchStage ?? ""
    ),
    tournamentLogo: String(
      row.tournamentLogo ?? row.tournament_logo ?? localFallback?.tournamentLogo ?? ""
    ),
    blueTeamLogo: String(
      row.blueTeamLogo ?? row.blue_team_logo ?? localFallback?.blueTeamLogo ?? ""
    ),
    redTeamLogo: String(
      row.redTeamLogo ?? row.red_team_logo ?? localFallback?.redTeamLogo ?? ""
    ),
    sponsorLogo1: String(
      row.sponsorLogo1 ?? row.sponsor_logo_1 ?? localFallback?.sponsorLogo1 ?? ""
    ),
    sponsorLogo2: String(
      row.sponsorLogo2 ?? row.sponsor_logo_2 ?? localFallback?.sponsorLogo2 ?? ""
    ),
    showMinimapFrame:
      typeof row.showMinimapFrame === "boolean"
        ? row.showMinimapFrame
        : localFallback?.showMinimapFrame ?? true,
    hudGapHeight:
      typeof row.hudGapHeight === "number"
        ? row.hudGapHeight
        : localFallback?.hudGapHeight ?? 38,
    draftUseCustomDesign:
      typeof row.draftUseCustomDesign === "boolean"
        ? row.draftUseCustomDesign
        : localFallback?.draftUseCustomDesign ?? false,
    draftCustomDesignUrl: String(
      row.draftCustomDesignUrl ?? localFallback?.draftCustomDesignUrl ?? ""
    ),
    draftHideDefaultFrame:
      typeof row.draftHideDefaultFrame === "boolean"
        ? row.draftHideDefaultFrame
        : localFallback?.draftHideDefaultFrame ?? true,
    nocamUseCustomDesign:
      typeof row.nocamUseCustomDesign === "boolean"
        ? row.nocamUseCustomDesign
        : localFallback?.nocamUseCustomDesign ?? false,
    nocamCustomDesignUrl: String(
      row.nocamCustomDesignUrl ?? localFallback?.nocamCustomDesignUrl ?? ""
    ),
    nocamHideDefaultFrame:
      typeof row.nocamHideDefaultFrame === "boolean"
        ? row.nocamHideDefaultFrame
        : localFallback?.nocamHideDefaultFrame ?? true,
    ingameUseCustomDesign:
      typeof row.ingameUseCustomDesign === "boolean"
        ? row.ingameUseCustomDesign
        : localFallback?.ingameUseCustomDesign ?? false,
    ingameCustomDesignUrl: String(
      row.ingameCustomDesignUrl ?? localFallback?.ingameCustomDesignUrl ?? ""
    ),
    ingameHideDefaultFrame:
      typeof row.ingameHideDefaultFrame === "boolean"
        ? row.ingameHideDefaultFrame
        : localFallback?.ingameHideDefaultFrame ?? true,
    customDataOffsetY:
      typeof row.customDataOffsetY === "number"
        ? row.customDataOffsetY
        : localFallback?.customDataOffsetY ?? 0,
    customDataScale:
      typeof row.customDataScale === "number"
        ? row.customDataScale
        : localFallback?.customDataScale ?? 1,
    bans: {
      blue: Array.isArray(bans.blue) ? bans.blue : [],
      red: Array.isArray(bans.red) ? bans.red : [],
    },
    picks: {
      blue: Array.isArray(picks.blue) ? picks.blue : [],
      red: Array.isArray(picks.red) ? picks.red : [],
    },
    current_phase: Number(row.current_phase ?? 0),
    timer_end_at: timerEndAt,
    is_paused: isPaused,
    remaining_seconds: computedRemaining,
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

export function broadcastLocalSession(state: DraftSessionState) {
  saveLocalSession(state);
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return;
  }
  const channel = new BroadcastChannel(`drafter-room:${state.room_code}`);
  channel.postMessage(state);
  channel.close();
}

export async function fetchSessionState(
  roomCode: string,
  syncMode: SyncMode
): Promise<DraftSessionState | null> {
  if (syncMode === "realtime" && isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("draft_sessions")
        .select("*")
        .eq("room_code", roomCode)
        .maybeSingle();

      if (!error && data) {
        const local = loadLocalSession(roomCode);
        const normalized = normalizeRemoteRow(
          data as Record<string, unknown>,
          local
        );
        saveLocalSession(normalized);
        return normalized;
      }
    }
  }
  return loadLocalSession(roomCode);
}

export async function publishSession(
  state: DraftSessionState,
  syncMode: SyncMode
): Promise<{ ok: boolean; error?: string }> {
  broadcastLocalSession(state);

  if (syncMode === "realtime") {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return {
        ok: false,
        error: "Supabase belum dikonfigurasi (.env.local)",
      };
    }

    const { error } = await supabase.from("draft_sessions").upsert(
      {
        room_code: state.room_code,
        game_type: state.game_type,
        draft_mode: state.draft_mode,
        blue_team_name: state.blue_team_name,
        red_team_name: state.red_team_name,
        blue_score: state.blue_score,
        red_score: state.red_score,
        bans: state.bans,
        picks: state.picks,
        current_phase: state.current_phase,
        timer_end_at: state.timer_end_at,
        is_paused: state.is_paused,
        updated_at: state.updated_at,
      },
      { onConflict: "room_code" }
    );

    if (error) {
      return { ok: false, error: error.message };
    }

    // Broadcast full session (including tournament branding & logos) over Supabase Realtime
    const rtChannel = supabase.channel(`draft_sessions:${state.room_code}`);
    void rtChannel.send({
      type: "broadcast",
      event: "session_sync",
      payload: state,
    });
  }

  return { ok: true };
}

export function subscribeSession(
  roomCode: string,
  syncMode: SyncMode,
  onUpdate: (state: DraftSessionState) => void,
  onStatusChange?: (status: ConnectionStatus) => void
): () => void {
  const cleanups: (() => void)[] = [];

  if (typeof window !== "undefined" && typeof BroadcastChannel !== "undefined") {
    const bc = new BroadcastChannel(`drafter-room:${roomCode}`);
    bc.onmessage = (event: MessageEvent<DraftSessionState>) => {
      if (event.data && event.data.room_code === roomCode) {
        onUpdate(event.data);
      }
    };
    cleanups.push(() => bc.close());
  }

  if (syncMode !== "realtime") {
    onStatusChange?.("offline");
    return () => cleanups.forEach((fn) => fn());
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    onStatusChange?.("unconfigured");
    return () => cleanups.forEach((fn) => fn());
  }

  onStatusChange?.("reconnecting");

  const channel = supabase
    .channel(`draft_sessions:${roomCode}`)
    .on("broadcast", { event: "session_sync" }, (msg) => {
      const payload = msg.payload as DraftSessionState | undefined;
      if (payload && payload.room_code === roomCode) {
        saveLocalSession(payload);
        onUpdate(payload);
      }
    })
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "draft_sessions",
        filter: `room_code=eq.${roomCode}`,
      },
      (payload) => {
        if (payload.new && typeof payload.new === "object") {
          const local = loadLocalSession(roomCode);
          const normalized = normalizeRemoteRow(
            payload.new as Record<string, unknown>,
            local
          );
          saveLocalSession(normalized);
          onUpdate(normalized);
        }
      }
    )
    .subscribe((status) => {
      if (status === "SUBSCRIBED") {
        onStatusChange?.("connected");
      } else if (
        status === "CHANNEL_ERROR" ||
        status === "TIMED_OUT" ||
        status === "CLOSED"
      ) {
        onStatusChange?.("reconnecting");
      }
    });

  cleanups.push(() => {
    void supabase.removeChannel(channel);
  });

  return () => cleanups.forEach((fn) => fn());
}
