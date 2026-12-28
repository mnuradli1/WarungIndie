import { DurableObject } from 'cloudflare:workers';

export type PvpRole2D = 'host' | 'guest';
export type PvpPace2D = 'standard' | 'blitz';

export interface PvpPlayerSlot2D {
  name: string;
  commander: string;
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
  host: PvpPlayerSlot2D | null;
  guest: PvpPlayerSlot2D | null;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Upgrade, Connection',
};

/**
 * Cloudflare Durable Object for Age of War: Chronicles — 2D HD 1v1 PvP rooms
 * using the WebSocket Hibernation API. One DO instance per room code.
 */
export class PvpRoom2D extends DurableObject {
  private state: RoomState2D = {
    room: '',
    phase: 'lobby',
    pace: 'standard',
    host: null,
    guest: null,
  };

  constructor(ctx: DurableObjectState, env: Record<string, unknown>) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      const saved = await this.ctx.storage.get<RoomState2D>('room_state');
      if (saved) this.state = saved;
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

  private send(ws: WebSocket | null, payload: unknown): void {
    if (!ws) return;
    try {
      ws.send(JSON.stringify(payload));
    } catch {
      // socket already closing
    }
  }

  private broadcastLobby(): void {
    const payload = { t: 'lobby', state: this.state };
    for (const ws of this.ctx.getWebSockets()) {
      this.send(ws, payload);
    }
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return Response.json(
        {
          ok: true,
          game: 'age-of-war-2d',
          room: this.state.room,
          players: (this.state.host ? 1 : 0) + (this.state.guest ? 1 : 0),
          phase: this.state.phase,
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

    let role: PvpRole2D | null = null;
    if (wantRole === 'host' && !hostWs) role = 'host';
    else if (wantRole === 'guest' && !guestWs) role = 'guest';
    else if (!hostWs) role = 'host';
    else if (!guestWs) role = 'guest';

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    if (!role) {
      server.accept();
      this.send(server, {
        t: 'error',
        code: 'ROOM_FULL',
        msg: 'Room is already full (2/2 players).',
      });
      server.close(1008, 'Room full');
      return new Response(null, { status: 101, webSocket: client });
    }

    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ role } satisfies WsAttachment2D);

    const slot: PvpPlayerSlot2D = {
      name: role === 'host' ? 'WARLORD 1' : 'WARLORD 2',
      commander: role === 'host' ? 'iron_bastion' : 'blitz_vanguard',
      ready: role === 'host',
      rematch: false,
    };
    if (role === 'host') this.state.host = slot;
    else this.state.guest = slot;
    this.persist();

    await this.ctx.storage.setAlarm(Date.now() + 2 * 60 * 60 * 1000);

    console.log(JSON.stringify({ event: 'pvp2d_join', room: roomCode, role }));
    this.send(server, { t: 'joined', room: roomCode, role, state: this.state });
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
    const slot = role === 'host' ? this.state.host : this.state.guest;
    const peerWs = this.getSocketByRole(role === 'host' ? 'guest' : 'host');

    if (msg.t === 'hello' || msg.t === 'update_profile') {
      if (slot) {
        if (typeof msg.name === 'string' && msg.name.trim()) slot.name = msg.name.trim().slice(0, 16);
        if (typeof msg.commander === 'string') slot.commander = msg.commander.slice(0, 24);
        if (typeof msg.ready === 'boolean') slot.ready = msg.ready;
        if (typeof msg.rematch === 'boolean') slot.rematch = msg.rematch;
      }
      if (role === 'host' && (msg.pace === 'standard' || msg.pace === 'blitz')) {
        this.state.pace = msg.pace;
      }
      if (this.state.phase === 'ended' && this.state.host?.rematch && this.state.guest?.rematch) {
        this.state.phase = 'playing';
        this.state.host.rematch = false;
        this.state.guest.rematch = false;
        const startPayload = {
          t: 'start',
          host: this.state.host,
          guest: this.state.guest,
          pace: this.state.pace,
          startedAt: Date.now(),
        };
        this.send(this.getSocketByRole('host'), startPayload);
        this.send(this.getSocketByRole('guest'), startPayload);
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
        const startPayload = {
          t: 'start',
          host: this.state.host,
          guest: this.state.guest,
          pace: this.state.pace,
          startedAt: Date.now(),
        };
        this.send(this.getSocketByRole('host'), startPayload);
        this.send(this.getSocketByRole('guest'), startPayload);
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
      const out = { t: 'emote', from: role, text };
      this.send(this.getSocketByRole('host'), out);
      this.send(this.getSocketByRole('guest'), out);
      return;
    }

    if (msg.t === 'forfeit') {
      const out = { t: 'forfeit', from: role };
      this.send(this.getSocketByRole('host'), out);
      this.send(this.getSocketByRole('guest'), out);
      return;
    }

    if (msg.t === 'cmd' || msg.t === 'snap' || msg.t === 'ev') {
      this.send(peerWs, msg);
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
