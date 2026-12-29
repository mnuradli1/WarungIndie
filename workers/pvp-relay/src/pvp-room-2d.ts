import { DurableObject } from 'cloudflare:workers';

export type PvpRole2D = 'host' | 'guest' | 'spectator';
export type PvpPace2D = 'standard' | 'blitz';
export type PvpRoomMode2D = 'duel' | 'coop';
export type PvpMutator2D = 'none' | 'titan_chaos' | 'no_turrets' | 'sudden_death';

export interface PvpPlayerSlot2D {
  name: string;
  commander: string;
  factionTheme: string;
  rank: string;
  ready: boolean;
  rematch: boolean;
}

interface WsAttachment2D {
  role: PvpRole2D;
}

interface RoomState2D {
  room: string;
  phase: 'lobby' | 'playing' | 'ended';
  pace: PvpPace2D;
  roomMode: PvpRoomMode2D;
  worldId: string;
  mutator: PvpMutator2D;
  spectatorCount: number;
  host: PvpPlayerSlot2D | null;
  guest: PvpPlayerSlot2D | null;
}

const VALID_MUTATORS = new Set<PvpMutator2D>(['none', 'titan_chaos', 'no_turrets', 'sudden_death']);

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Upgrade, Connection',
};

function normalizeSlot(slot: Partial<PvpPlayerSlot2D> | null | undefined, role: 'host' | 'guest'): PvpPlayerSlot2D | null {
  if (!slot) return null;
  return {
    name: typeof slot.name === 'string' && slot.name.trim() ? slot.name.trim().slice(0, 16) : role === 'host' ? 'WARLORD 1' : 'WARLORD 2',
    commander: typeof slot.commander === 'string' ? slot.commander.slice(0, 24) : role === 'host' ? 'iron_bastion' : 'blitz_vanguard',
    factionTheme: typeof slot.factionTheme === 'string' ? slot.factionTheme.slice(0, 24) : 'humanity',
    rank: typeof slot.rank === 'string' ? slot.rank.slice(0, 12) : 'RECRUIT',
    ready: typeof slot.ready === 'boolean' ? slot.ready : role === 'host',
    rematch: typeof slot.rematch === 'boolean' ? slot.rematch : false,
  };
}

/**
 * Cloudflare Durable Object for Age of War: Chronicles — 2D HD
 * Real-Time 1v1 Duel, 2P Co-Op Mega-Boss Raid & Live Spectator rooms
 * using the WebSocket Hibernation API. One DO instance per room code.
 */
export class PvpRoom2D extends DurableObject {
  private state: RoomState2D = {
    room: '',
    phase: 'lobby',
    pace: 'standard',
    roomMode: 'duel',
    worldId: 'humanity',
    mutator: 'none',
    spectatorCount: 0,
    host: null,
    guest: null,
  };

  constructor(ctx: DurableObjectState, env: Record<string, unknown>) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      const saved = await this.ctx.storage.get<Partial<RoomState2D>>('room_state');
      if (saved) {
        this.state = {
          room: typeof saved.room === 'string' ? saved.room : '',
          phase: saved.phase === 'playing' || saved.phase === 'ended' ? saved.phase : 'lobby',
          pace: saved.pace === 'blitz' ? 'blitz' : 'standard',
          roomMode: saved.roomMode === 'coop' ? 'coop' : 'duel',
          worldId: typeof saved.worldId === 'string' && saved.worldId ? saved.worldId.slice(0, 24) : 'humanity',
          mutator: saved.mutator && VALID_MUTATORS.has(saved.mutator) ? saved.mutator : 'none',
          spectatorCount: typeof saved.spectatorCount === 'number' ? saved.spectatorCount : 0,
          host: normalizeSlot(saved.host, 'host'),
          guest: normalizeSlot(saved.guest, 'guest'),
        };
      }
    });
  }

  private persist(): void {
    void this.ctx.storage.put('room_state', this.state);
  }

  private getSocketByRole(role: PvpRole2D): WebSocket | null {
    for (const ws of this.ctx.getWebSockets()) {
      const att = ws.deserializeAttachment() as WsAttachment2D | null;
      if (att?.role === role) return ws;
    }
    return null;
  }

  private countSpectators(exclude?: WebSocket): number {
    let count = 0;
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === exclude) continue;
      const att = ws.deserializeAttachment() as WsAttachment2D | null;
      if (att?.role === 'spectator') count++;
    }
    return count;
  }

  private send(ws: WebSocket | null, payload: unknown): void {
    if (!ws) return;
    try {
      ws.send(JSON.stringify(payload));
    } catch {
      // socket already closing
    }
  }

  private broadcastAll(payload: unknown, exclude?: WebSocket): void {
    const encoded = JSON.stringify(payload);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === exclude) continue;
      try {
        ws.send(encoded);
      } catch {
        // socket already closing
      }
    }
  }

  private broadcastLobby(): void {
    this.broadcastAll({ t: 'lobby', state: this.state });
  }

  private buildStartPayload(): Record<string, unknown> {
    return {
      t: 'start',
      host: this.state.host,
      guest: this.state.guest,
      pace: this.state.pace,
      roomMode: this.state.roomMode,
      worldId: this.state.worldId,
      mutator: this.state.mutator,
      startedAt: Date.now(),
    };
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return Response.json(
        {
          ok: true,
          game: 'age-of-war-2d',
          room: this.state.room,
          players: (this.state.host ? 1 : 0) + (this.state.guest ? 1 : 0),
          spectators: this.countSpectators(),
          phase: this.state.phase,
          roomMode: this.state.roomMode,
          worldId: this.state.worldId,
          mutator: this.state.mutator,
        },
        { headers: CORS_HEADERS }
      );
    }

    const url = new URL(request.url);
    const roomCode = (url.searchParams.get('room') || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 8);
    if (!roomCode || roomCode.length < 3) {
      return new Response('Invalid room code', { status: 400, headers: CORS_HEADERS });
    }
    this.state.room = roomCode;

    const hostWs = this.getSocketByRole('host');
    const guestWs = this.getSocketByRole('guest');
    const wantRole = url.searchParams.get('role');

    let role: PvpRole2D = 'spectator';
    if (wantRole === 'host' && !hostWs) role = 'host';
    else if (wantRole === 'guest' && !guestWs) role = 'guest';
    else if (!hostWs) role = 'host';
    else if (!guestWs) role = 'guest';

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ role } satisfies WsAttachment2D);

    if (role === 'host' || role === 'guest') {
      const slot: PvpPlayerSlot2D = {
        name: role === 'host' ? 'WARLORD 1' : 'WARLORD 2',
        commander: role === 'host' ? 'iron_bastion' : 'blitz_vanguard',
        factionTheme: 'humanity',
        rank: 'RECRUIT',
        ready: role === 'host',
        rematch: false,
      };
      if (role === 'host') this.state.host = slot;
      else this.state.guest = slot;
    }
    this.state.spectatorCount = this.countSpectators();
    this.persist();

    await this.ctx.storage.setAlarm(Date.now() + 2 * 60 * 60 * 1000);

    console.log(JSON.stringify({ event: 'pvp2d_join', room: roomCode, role, spectators: this.state.spectatorCount }));
    this.send(server, { t: 'joined', room: roomCode, role, state: this.state });
    if (role === 'spectator' && this.state.phase === 'playing' && this.state.host && this.state.guest) {
      this.send(server, this.buildStartPayload());
    }
    this.broadcastLobby();

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== 'string' || message.length > 65_536) return;
    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(message);
    } catch {
      return;
    }
    if (!msg || typeof msg.t !== 'string') return;

    if (msg.t === 'ping') {
      this.send(ws, { t: 'pong', ts: msg.ts });
      return;
    }

    const att = ws.deserializeAttachment() as WsAttachment2D | null;
    if (!att) return;
    const role = att.role;
    if (role === 'spectator') return;

    const slot = role === 'host' ? this.state.host : this.state.guest;
    const peerWs = this.getSocketByRole(role === 'host' ? 'guest' : 'host');

    if (msg.t === 'hello' || msg.t === 'update_profile') {
      if (slot) {
        if (typeof msg.name === 'string' && msg.name.trim()) slot.name = msg.name.trim().slice(0, 16);
        if (typeof msg.commander === 'string') slot.commander = msg.commander.slice(0, 24);
        if (typeof msg.factionTheme === 'string') slot.factionTheme = msg.factionTheme.slice(0, 24);
        if (typeof msg.rank === 'string') slot.rank = msg.rank.slice(0, 12);
        if (typeof msg.ready === 'boolean') slot.ready = msg.ready;
        if (typeof msg.rematch === 'boolean') slot.rematch = msg.rematch;
      }
      if (role === 'host') {
        if (msg.pace === 'standard' || msg.pace === 'blitz') this.state.pace = msg.pace;
        if (msg.roomMode === 'duel' || msg.roomMode === 'coop') this.state.roomMode = msg.roomMode;
        if (typeof msg.worldId === 'string') {
          const cleanWorld = msg.worldId.replace(/[^a-z0-9_-]/gi, '').slice(0, 24);
          if (cleanWorld) this.state.worldId = cleanWorld;
        }
        if (typeof msg.mutator === 'string' && VALID_MUTATORS.has(msg.mutator as PvpMutator2D)) {
          this.state.mutator = msg.mutator as PvpMutator2D;
        }
      }
      if (this.state.phase === 'ended' && this.state.host?.rematch && this.state.guest?.rematch) {
        this.state.phase = 'playing';
        this.state.host.rematch = false;
        this.state.guest.rematch = false;
        this.broadcastAll(this.buildStartPayload());
      }
      this.persist();
      this.broadcastLobby();
      return;
    }

    if (msg.t === 'start_match') {
      if (role === 'host' && this.state.host && this.state.guest && this.state.guest.ready) {
        this.state.phase = 'playing';
        this.state.host.rematch = false;
        this.state.guest.rematch = false;
        this.persist();
        this.broadcastAll(this.buildStartPayload());
        this.broadcastLobby();
      }
      return;
    }

    if (msg.t === 'match_ended' && role === 'host') {
      this.state.phase = 'ended';
      if (this.state.host) this.state.host.rematch = false;
      if (this.state.guest) this.state.guest.rematch = false;
      this.persist();
      this.broadcastLobby();
      return;
    }

    if (msg.t === 'emote') {
      const text = String(msg.text || '').trim().slice(0, 24);
      if (!text) return;
      this.broadcastAll({ t: 'emote', from: role, text });
      return;
    }

    if (msg.t === 'forfeit') {
      this.broadcastAll({ t: 'forfeit', from: role });
      return;
    }

    if (msg.t === 'cmd') {
      this.send(peerWs, msg);
    } else if (msg.t === 'snap' || msg.t === 'ev') {
      this.broadcastAll(msg, ws);
    }
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    this.handleDisconnect(ws);
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    this.handleDisconnect(ws);
  }

  private handleDisconnect(ws: WebSocket): void {
    const att = ws.deserializeAttachment() as WsAttachment2D | null;
    if (!att) return;
    const role = att.role;
    this.state.spectatorCount = this.countSpectators(ws);
    if (role === 'spectator') {
      this.persist();
      this.broadcastLobby();
      return;
    }
    if (role === 'host') this.state.host = null;
    else this.state.guest = null;
    this.state.phase = 'lobby';
    this.persist();
    console.log(JSON.stringify({ event: 'pvp2d_leave', room: this.state.room, role }));

    const peerWs = this.getSocketByRole(role === 'host' ? 'guest' : 'host');
    this.send(peerWs, { t: 'peer_left', role });
    if (peerWs) {
      this.broadcastLobby();
    }
  }

  async alarm(): Promise<void> {
    if (this.ctx.getWebSockets().length === 0) {
      await this.ctx.storage.deleteAll();
    }
  }
}
