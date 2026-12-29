import { DurableObject } from 'cloudflare:workers';

interface QueueAtt {
  mode: 'duel' | 'coop';
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Upgrade, Connection',
};

function makeCode(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < 4; i++) out += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  return out;
}

/**
 * Cloudflare Durable Object public Quick Match queue for warungindie.com!
 * Pairs waiting visitors for 1v1 Duel or 2P Co-Op Raid into a fresh PvpRoom2D code.
 */
export class Matchmaker extends DurableObject {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const mode: 'duel' | 'coop' = url.searchParams.get('mode') === 'coop' ? 'coop' : 'duel';

    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      const waiting = this.ctx
        .getWebSockets()
        .filter((ws) => (ws.deserializeAttachment() as QueueAtt | null)?.mode === mode).length;
      return Response.json(
        { ok: true, service: 'warungindie-pvp', mode, waiting },
        { headers: CORS_HEADERS }
      );
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ mode } satisfies QueueAtt);

    let matched = false;
    for (const peer of this.ctx.getWebSockets()) {
      if (peer === server) continue;
      const att = peer.deserializeAttachment() as QueueAtt | null;
      if (att?.mode !== mode) continue;

      const room = makeCode();
      try {
        peer.send(JSON.stringify({ t: 'matched', room, role: 'host', roomMode: mode }));
      } catch {
        // Stale peer socket — close and continue looking
        try {
          peer.close(1011, 'Stale');
        } catch {
          // ignore
        }
        continue;
      }

      console.log(JSON.stringify({ event: 'quick_match_paired', mode, room }));
      try {
        server.send(JSON.stringify({ t: 'matched', room, role: 'guest', roomMode: mode }));
      } catch {
        // ignore closing race
      }
      try {
        peer.close(1000, 'Matched');
      } catch {
        // ignore
      }
      try {
        server.close(1000, 'Matched');
      } catch {
        // ignore
      }
      matched = true;
      break;
    }

    if (!matched) {
      try {
        server.send(JSON.stringify({ t: 'queued', mode }));
      } catch {
        // ignore
      }
    }

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== 'string' || message.length > 4096) return;
    if (message.includes('"ping"')) {
      try {
        ws.send(JSON.stringify({ t: 'pong' }));
      } catch {
        // ignore
      }
    }
  }

  async webSocketClose(): Promise<void> {
    // Hibernation API automatically cleans up closed WebSockets
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    try {
      ws.close(1011, 'Error');
    } catch {
      // ignore
    }
  }
}
