import { connect } from 'cloudflare:sockets';
import { handleWisp } from './wisp.js';

const ASSETS_ORIGIN = 'https://dogeub-assets.pages.dev';

const proxy = (target, fallbackType, ttl = 3600) =>
  async function proxyRequest() {
    try {
      const res = await fetch(target, { cf: { cacheEverything: true, cacheTtl: ttl } });
      if (!res.ok) return new Response(null, { status: res.status });
      const headers = new Headers(res.headers);
      if (!headers.get('content-type') && fallbackType) headers.set('content-type', fallbackType);
      return new Response(res.body, { status: res.status, headers });
    } catch {
      return new Response(null, { status: 500 });
    }
  };

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname.startsWith('/wisp/')) {
      if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
        return new Response('Expected WebSocket', { status: 426 });
      }
      return handleWisp(connect);
    }

    if (request.method === 'GET') {
      if (pathname === '/ds') return Response.redirect('https://discord.gg/ZBef7HnAeg', 302);

      if (pathname === '/return') {
        const q = url.searchParams.get('q');
        if (!q) return json({ error: 'query parameter?' }, 401);
        try {
          const r = await fetch(`https://duckduckgo.com/ac/?q=${encodeURIComponent(q)}`);
          return json(await r.json());
        } catch {
          return json({ error: 'request failed' }, 500);
        }
      }

      if (pathname === '/js/script.js') {
        return proxy('https://byod.privatedns.org/js/script.js', 'application/javascript')();
      }
      if (pathname.startsWith('/assets/img/')) {
        return proxy(`${ASSETS_ORIGIN}/img/${pathname.slice('/assets/img/'.length)}`)();
      }
      if (pathname.startsWith('/assets-fb/')) {
        return proxy(`${ASSETS_ORIGIN}/img/server/${pathname.slice('/assets-fb/'.length)}`)();
      }
    }

    return env.ASSETS.fetch(request);
  },
};
