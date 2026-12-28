import { PvpRoom2D } from './pvp-room-2d';
import { PvpRoom3D, makeRoomCode3D, sanitizeRoomCode3D } from './pvp-room-3d';

export { PvpRoom2D, PvpRoom3D };

export interface Env {
  PVP_ROOM_2D: DurableObjectNamespace<PvpRoom2D>;
  PVP_ROOM_3D: DurableObjectNamespace<PvpRoom3D>;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Upgrade, Connection',
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // 1. Age of War: Chronicles — 3D Edition (/api/aow-pvp/*)
    if (path === '/api/aow-pvp' || path.startsWith('/api/aow-pvp/')) {
      const stripped = path.replace(/^\/api\/aow-pvp/, '') || '/';
      if (stripped === '/health') {
        return Response.json(
          { ok: true, service: 'warungindie-pvp', game: 'age-of-war-3d' },
          { headers: CORS_HEADERS }
        );
      }
      if (stripped === '/create') {
        return Response.json(
          { ok: true, roomCode: makeRoomCode3D() },
          { headers: CORS_HEADERS }
        );
      }
      if (stripped === '/ws' || stripped.startsWith('/room/')) {
        const rawCode = stripped.startsWith('/room/')
          ? stripped.slice('/room/'.length).split('/')[0]
          : url.searchParams.get('room') || '';
        const roomCode = sanitizeRoomCode3D(rawCode);
        if (!roomCode || roomCode.length < 4) {
          return Response.json({ error: 'INVALID_ROOM' }, { status: 400, headers: CORS_HEADERS });
        }
        const stub = env.PVP_ROOM_3D.getByName(roomCode);
        const forwardUrl = new URL(request.url);
        forwardUrl.searchParams.set('room', roomCode);
        return stub.fetch(new Request(forwardUrl.toString(), request));
      }
      return Response.json(
        {
          ok: true,
          service: 'warungindie-pvp',
          game: 'age-of-war-3d',
          endpoints: ['/api/aow-pvp/health', '/api/aow-pvp/create', '/api/aow-pvp/ws?room=AOW-XXXX'],
        },
        { headers: CORS_HEADERS }
      );
    }

    // 2. Age of War: Chronicles — 2D HD (/api/pvp*)
    if (path === '/api/pvp' || path.startsWith('/api/pvp/')) {
      if (path === '/api/pvp/health') {
        return Response.json(
          { ok: true, service: 'warungindie-pvp', game: 'age-of-war-2d' },
          { headers: CORS_HEADERS }
        );
      }
      const room = (url.searchParams.get('room') || '')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 8);
      if (!room || room.length < 3) {
        return Response.json(
          {
            ok: true,
            service: 'warungindie-pvp',
            game: 'age-of-war-2d',
            usage: 'wss://warungindie.com/api/pvp?room=ABCD',
          },
          { status: request.headers.get('Upgrade')?.toLowerCase() === 'websocket' ? 400 : 200, headers: CORS_HEADERS }
        );
      }
      const stub = env.PVP_ROOM_2D.getByName(room);
      return stub.fetch(request);
    }

    return Response.json(
      {
        ok: true,
        service: 'warungindie-pvp',
        routes: ['/api/pvp?room=ABCD', '/api/aow-pvp/ws?room=AOW-XXXX'],
      },
      { headers: CORS_HEADERS }
    );
  },
};
