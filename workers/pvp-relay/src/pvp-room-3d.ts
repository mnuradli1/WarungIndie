import { DurableObject } from 'cloudflare:workers';

type SeatRole3D = 'host' | 'guest';

interface SeatAttachment3D {
  kind?: 'room' | 'quickmatch';
  role: SeatRole3D;
  name: string;
  commander: string;
  skin: string;
  ready: boolean;
  rematch: boolean;
  queuedAt?: number;
}

interface LeaderboardRow3D {
  name: string;
  difficulty: string;
  mode: 'skirmish' | 'endless' | 'daily' | 'raid';
  board: string | null;
  date_key: string | null;
  score: number;
  elapsed_sec: number;
  wave: number | null;
  date: string;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Upgrade, Connection',
};

export function sanitizeRoomCode3D(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16);
}

export function makeRoomCode3D(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'AOW-';
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < 4; i++) out += chars[bytes[i] % chars.length];
  return out;
}

/**
 * Cloudflare Durable Object for Age of War: Chronicles — 3D Edition 1v1 PvP rooms
 * using the WebSocket Hibernation API. One DO instance per room code.
 */
export class PvpRoom3D extends DurableObject {
  private roomCode = '';
  private matchStarted = false;

  constructor(ctx: DurableObjectState, env: Record<string, unknown>) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS room_meta (
          k TEXT PRIMARY KEY,
          v TEXT NOT NULL
        )
      `);
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS leaderboard_entries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          difficulty TEXT NOT NULL,
          mode TEXT NOT NULL,
          board TEXT DEFAULT 'global',
          date_key TEXT,
          score INTEGER NOT NULL,
          elapsed_sec REAL NOT NULL,
          wave INTEGER,
          date TEXT NOT NULL
        )
      `);
      try {
        this.ctx.storage.sql.exec(`ALTER TABLE leaderboard_entries ADD COLUMN board TEXT DEFAULT 'global'`);
      } catch {
        // column already exists
      }
      try {
        this.ctx.storage.sql.exec(`ALTER TABLE leaderboard_entries ADD COLUMN date_key TEXT`);
      } catch {
        // column already exists
      }
      const row = this.ctx.storage.sql
        .exec<{ v: string }>(`SELECT v FROM room_meta WHERE k = 'roomCode'`)
        .toArray()[0];
      if (row) this.roomCode = row.v;
    });
  }

  private queryLeaderboard(
    mode: 'skirmish' | 'endless' | 'daily' | 'raid',
    difficulty?: string,
    board: 'global' | 'daily' | 'raid' = 'global',
    dateKey?: string
  ): Array<{
    name: string;
    difficulty: string;
    mode: 'skirmish' | 'endless' | 'daily' | 'raid';
    board: 'global' | 'daily' | 'raid';
    dateKey?: string;
    score: number;
    elapsedSec: number;
    wave?: number;
    date: string;
  }> {
    const diffClean = (difficulty || '').toLowerCase().trim();
    let rows: LeaderboardRow3D[];
    if (board === 'daily') {
      const targetDate = (dateKey || new Date().toISOString().slice(0, 10)).slice(0, 16);
      rows = this.ctx.storage.sql
        .exec<LeaderboardRow3D>(
          `SELECT name, difficulty, mode, board, date_key, score, elapsed_sec, wave, date FROM leaderboard_entries WHERE board = 'daily' AND COALESCE(date_key, date) = ? ORDER BY score DESC, elapsed_sec ASC LIMIT 25`,
          targetDate
        )
        .toArray();
    } else if (board === 'raid') {
      rows = this.ctx.storage.sql
        .exec<LeaderboardRow3D>(
          `SELECT name, difficulty, mode, board, date_key, score, elapsed_sec, wave, date FROM leaderboard_entries WHERE board = 'raid' ORDER BY elapsed_sec ASC, score DESC LIMIT 25`
        )
        .toArray();
    } else {
      const orderSql =
        mode === 'endless'
          ? 'ORDER BY COALESCE(wave, 0) DESC, score DESC, elapsed_sec DESC LIMIT 25'
          : 'ORDER BY elapsed_sec ASC, score DESC LIMIT 25';
      rows =
        diffClean && diffClean !== 'all'
          ? this.ctx.storage.sql
              .exec<LeaderboardRow3D>(
                `SELECT name, difficulty, mode, board, date_key, score, elapsed_sec, wave, date FROM leaderboard_entries WHERE COALESCE(board, 'global') = 'global' AND mode = ? AND difficulty = ? ${orderSql}`,
                mode,
                diffClean
              )
              .toArray()
          : this.ctx.storage.sql
              .exec<LeaderboardRow3D>(
                `SELECT name, difficulty, mode, board, date_key, score, elapsed_sec, wave, date FROM leaderboard_entries WHERE COALESCE(board, 'global') = 'global' AND mode = ? ${orderSql}`,
                mode
              )
              .toArray();
    }
    return rows.map((r) => ({
      name: r.name,
      difficulty: r.difficulty,
      mode:
        r.mode === 'endless' || r.mode === 'daily' || r.mode === 'raid'
          ? r.mode
          : 'skirmish',
      board: r.board === 'daily' || r.board === 'raid' ? r.board : 'global',
      dateKey: r.date_key || undefined,
      score: Number(r.score) || 0,
      elapsedSec: Number(r.elapsed_sec) || 0,
      wave: r.wave !== null && r.wave !== undefined ? Number(r.wave) : undefined,
      date: r.date,
    }));
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const doKind = url.searchParams.get('doKind');

    if (doKind === 'leaderboard') {
      if (request.method === 'POST') {
        try {
          const body = (await request.json()) as Record<string, unknown>;
          const rawMode = String(body.mode || 'skirmish');
          const mode: 'skirmish' | 'endless' | 'daily' | 'raid' =
            rawMode === 'endless' || rawMode === 'daily' || rawMode === 'raid' ? rawMode : 'skirmish';
          const rawBoard = String(body.board || '');
          const board: 'global' | 'daily' | 'raid' =
            rawBoard === 'daily' || rawBoard === 'raid'
              ? rawBoard
              : mode === 'daily'
                ? 'daily'
                : mode === 'raid'
                  ? 'raid'
                  : 'global';
          const name = String(body.name || 'Commander').trim().slice(0, 20) || 'Commander';
          const difficulty = String(body.difficulty || 'normal').toLowerCase().slice(0, 16);
          const score = Math.max(0, Math.round(Number(body.score) || 0));
          const elapsedSec = Math.max(1, Math.round(Number(body.elapsedSec) || 1));
          const wave = body.wave !== undefined && body.wave !== null ? Math.max(0, Math.round(Number(body.wave) || 0)) : null;
          const date = typeof body.date === 'string' && body.date.length >= 8 ? body.date.slice(0, 16) : new Date().toISOString().slice(0, 10);
          const dateKey =
            typeof body.dateKey === 'string' && body.dateKey.length >= 8
              ? body.dateKey.slice(0, 16)
              : board === 'daily'
                ? date
                : null;

          this.ctx.storage.sql.exec(
            `INSERT INTO leaderboard_entries (name, difficulty, mode, board, date_key, score, elapsed_sec, wave, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            name,
            difficulty,
            mode,
            board,
            dateKey,
            score,
            elapsedSec,
            wave,
            date
          );
          const entries = this.queryLeaderboard(mode, difficulty, board, dateKey || undefined);
          return Response.json({ ok: true, entries }, { headers: CORS_HEADERS });
        } catch {
          return Response.json({ ok: false, error: 'INVALID_BODY' }, { status: 400, headers: CORS_HEADERS });
        }
      }
      const rawMode = url.searchParams.get('mode') || 'skirmish';
      const mode: 'skirmish' | 'endless' | 'daily' | 'raid' =
        rawMode === 'endless' || rawMode === 'daily' || rawMode === 'raid' ? rawMode : 'skirmish';
      const rawBoard = url.searchParams.get('board') || '';
      const board: 'global' | 'daily' | 'raid' =
        rawBoard === 'daily' || rawBoard === 'raid'
          ? rawBoard
          : mode === 'daily'
            ? 'daily'
            : mode === 'raid'
              ? 'raid'
              : 'global';
      const difficulty = url.searchParams.get('difficulty') || undefined;
      const dateKey = url.searchParams.get('dateKey') || undefined;
      const entries = this.queryLeaderboard(mode, difficulty, board, dateKey);
      return Response.json({ ok: true, entries }, { headers: CORS_HEADERS });
    }

    if (doKind === 'quickmatch') {
      if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
        const waiting = this.ctx.getWebSockets().length;
        return Response.json({ ok: true, waiting }, { headers: CORS_HEADERS });
      }
      const name = (url.searchParams.get('name') || 'Commander').trim().slice(0, 20) || 'Commander';
      const commander = (url.searchParams.get('commander') || 'iron_bastion').slice(0, 24);
      const skin = (url.searchParams.get('skin') || 'royal_sapphire').slice(0, 24);

      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server);
      const seat: SeatAttachment3D = {
        kind: 'quickmatch',
        role: 'host',
        name,
        commander,
        skin,
        ready: true,
        rematch: false,
        queuedAt: Date.now(),
      };
      server.serializeAttachment(seat);

      const waitingPeers = this.ctx.getWebSockets().filter((ws) => ws !== server);
      if (waitingPeers.length > 0) {
        const opponent = waitingPeers[0];
        const matchedCode = makeRoomCode3D();
        try {
          opponent.send(JSON.stringify({ type: 'quickmatch_found', roomCode: matchedCode, role: 'host' }));
          server.send(JSON.stringify({ type: 'quickmatch_found', roomCode: matchedCode, role: 'guest' }));
        } catch {
          // ignore
        }
        try {
          opponent.close(1000, 'matched');
        } catch {
          // ignore
        }
        try {
          server.close(1000, 'matched');
        } catch {
          // ignore
        }
      } else {
        server.send(JSON.stringify({ type: 'quickmatch_waiting', queueSize: 1 }));
      }
      return new Response(null, { status: 101, webSocket: client });
    }

    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      const sockets = this.ctx.getWebSockets();
      return Response.json(
        {
          ok: true,
          game: 'age-of-war-3d',
          roomCode: this.roomCode,
          players: sockets.length,
          matchStarted: this.matchStarted,
        },
        { headers: CORS_HEADERS }
      );
    }

    const code = sanitizeRoomCode3D(url.searchParams.get('room') || '') || this.roomCode || makeRoomCode3D();
    if (code !== this.roomCode) {
      this.roomCode = code;
      this.ctx.storage.sql.exec(
        `INSERT OR REPLACE INTO room_meta (k, v) VALUES ('roomCode', ?)`,
        code
      );
    }

    const name = (url.searchParams.get('name') || 'Commander').trim().slice(0, 20) || 'Commander';
    const commander = (url.searchParams.get('commander') || 'iron_bastion').slice(0, 24);
    const skin = (url.searchParams.get('skin') || 'royal_sapphire').slice(0, 24);
    const autoReady = url.searchParams.get('autoReady') === '1';

    const existing = this.ctx.getWebSockets();
    const hasHost = existing.some((s) => (s.deserializeAttachment() as SeatAttachment3D | null)?.role === 'host');
    const hasGuest = existing.some((s) => (s.deserializeAttachment() as SeatAttachment3D | null)?.role === 'guest');

    if (hasHost && hasGuest) {
      return new Response(JSON.stringify({ error: 'ROOM_FULL' }), {
        status: 409,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    const role: SeatRole3D = !hasHost ? 'host' : 'guest';
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.ctx.acceptWebSocket(server);
    const seat: SeatAttachment3D = {
      kind: 'room',
      role,
      name,
      commander,
      skin,
      ready: autoReady,
      rematch: false,
    };
    server.serializeAttachment(seat);

    console.log(JSON.stringify({ event: 'pvp3d_join', room: this.roomCode, role }));
    server.send(
      JSON.stringify({
        type: 'welcome',
        roomCode: this.roomCode,
        role,
      })
    );
    this.broadcastLobbyState();

    if (autoReady) {
      const seats = this.getSeats();
      const hostSeat = seats.find((s) => s.seat.role === 'host')?.seat;
      const guestSeat = seats.find((s) => s.seat.role === 'guest')?.seat;
      if (hostSeat && guestSeat && hostSeat.ready && guestSeat.ready && !this.matchStarted) {
        this.matchStarted = true;
        this.broadcast({
          type: 'match_start',
          roomCode: this.roomCode,
          host: hostSeat,
          guest: guestSeat,
          seed: Date.now() & 0x7fffffff,
        });
      }
    }

    await this.ctx.storage.setAlarm(Date.now() + 2 * 60 * 60 * 1000);

    return new Response(null, { status: 101, webSocket: client });
  }

  private getSeats(): { ws: WebSocket; seat: SeatAttachment3D }[] {
    const out: { ws: WebSocket; seat: SeatAttachment3D }[] = [];
    for (const ws of this.ctx.getWebSockets()) {
      const seat = ws.deserializeAttachment() as SeatAttachment3D | null;
      if (seat) out.push({ ws, seat });
    }
    return out;
  }

  private broadcast(payload: unknown, exclude?: WebSocket): void {
    const text = typeof payload === 'string' ? payload : JSON.stringify(payload);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === exclude) continue;
      try {
        ws.send(text);
      } catch {
        // ignore broken peer
      }
    }
  }

  private broadcastLobbyState(): void {
    const seats = this.getSeats();
    const host = seats.find((s) => s.seat.role === 'host')?.seat ?? null;
    const guest = seats.find((s) => s.seat.role === 'guest')?.seat ?? null;
    this.broadcast({
      type: 'lobby',
      roomCode: this.roomCode,
      matchStarted: this.matchStarted,
      host,
      guest,
    });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== 'string' || message.length > 65_536) return;
    const seat = ws.deserializeAttachment() as SeatAttachment3D | null;
    if (!seat) return;

    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(message);
    } catch {
      return;
    }

    const type = String(msg.type || '');

    if (type === 'ping') {
      ws.send(JSON.stringify({ type: 'pong', ts: msg.ts }));
      return;
    }

    if (seat.kind === 'quickmatch') return;

    if (type === 'lobby_update') {
      if (typeof msg.name === 'string') seat.name = msg.name.trim().slice(0, 20) || seat.name;
      if (typeof msg.commander === 'string') seat.commander = msg.commander.slice(0, 24);
      if (typeof msg.skin === 'string') seat.skin = msg.skin.slice(0, 24);
      if (typeof msg.ready === 'boolean') seat.ready = msg.ready;
      ws.serializeAttachment(seat);
      this.broadcastLobbyState();

      const seats = this.getSeats();
      const hostSeat = seats.find((s) => s.seat.role === 'host')?.seat;
      const guestSeat = seats.find((s) => s.seat.role === 'guest')?.seat;
      if (hostSeat && guestSeat && hostSeat.ready && guestSeat.ready && !this.matchStarted) {
        this.matchStarted = true;
        for (const s of seats) {
          s.seat.rematch = false;
          s.ws.serializeAttachment(s.seat);
        }
        this.broadcast({
          type: 'match_start',
          roomCode: this.roomCode,
          host: hostSeat,
          guest: guestSeat,
          seed: Date.now() & 0x7fffffff,
        });
      }
      return;
    }

    if (type === 'rematch_vote') {
      seat.rematch = true;
      ws.serializeAttachment(seat);
      const seats = this.getSeats();
      const hostSeat = seats.find((s) => s.seat.role === 'host')?.seat;
      const guestSeat = seats.find((s) => s.seat.role === 'guest')?.seat;
      this.broadcast({
        type: 'rematch_state',
        hostRematch: Boolean(hostSeat?.rematch),
        guestRematch: Boolean(guestSeat?.rematch),
      });
      if (hostSeat && guestSeat && hostSeat.rematch && guestSeat.rematch) {
        this.matchStarted = true;
        for (const s of seats) {
          s.seat.rematch = false;
          s.ws.serializeAttachment(s.seat);
        }
        this.broadcast({
          type: 'match_start',
          roomCode: this.roomCode,
          host: hostSeat,
          guest: guestSeat,
          seed: Date.now() & 0x7fffffff,
        });
      }
      return;
    }

    if (type === 'match_end') {
      if (seat.role === 'host') {
        this.matchStarted = false;
      }
      return;
    }

    if (type === 'emote') {
      const emote = String(msg.emote || '').slice(0, 8);
      if (emote) {
        this.broadcast({ type: 'emote', from: seat.role, emote });
      }
      return;
    }

    if (
      (seat.role === 'host' && (type === 'snap' || type === 'ev')) ||
      (seat.role === 'guest' && type === 'cmd')
    ) {
      this.broadcast(message, ws);
    }
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    const leaving = ws.deserializeAttachment() as SeatAttachment3D | null;
    if (leaving?.kind === 'quickmatch') return;
    this.matchStarted = false;
    console.log(JSON.stringify({ event: 'pvp3d_leave', room: this.roomCode, role: leaving?.role ?? 'unknown' }));
    this.broadcast(
      {
        type: 'peer_left',
        role: leaving?.role ?? 'unknown',
      },
      ws
    );
    for (const s of this.getSeats()) {
      if (s.ws === ws) continue;
      s.seat.ready = false;
      s.seat.rematch = false;
      s.ws.serializeAttachment(s.seat);
    }
    this.broadcastLobbyState();
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    await this.webSocketClose(ws);
  }

  async alarm(): Promise<void> {
    if (this.ctx.getWebSockets().length === 0) {
      this.ctx.storage.sql.exec(`DELETE FROM room_meta`);
    }
  }
}
