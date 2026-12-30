// Lightweight Cloudflare Worker API for Internal Admin Sync (<= 10 players).
// Deploy with: `npx wrangler deploy` from the `cloudflare/` folder.
// Uses an optional KV binding `TU_TIEN_KV` (or falls back to in-memory isolate state for instant dev).

let memConfig = {};
let memPlayers = {};
let memCmd = null;

const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type, x-admin-pin',
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', ...cors } });

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);

    // Friendly `/admin` shortcut -> `/admin.html`
    if (url.pathname === '/admin' || url.pathname === '/admin/') {
      return Response.redirect(new URL('/admin.html', url.origin).toString(), 302);
    }

    if (url.pathname === '/api/config') {
      if (req.method === 'POST') {
        memConfig = await req.json();
        if (env.TU_TIEN_KV) await env.TU_TIEN_KV.put('config', JSON.stringify(memConfig));
        return json({ ok: true, config: memConfig });
      }
      if (env.TU_TIEN_KV) {
        const stored = await env.TU_TIEN_KV.get('config', 'json');
        if (stored) memConfig = stored;
        const storedCmd = await env.TU_TIEN_KV.get('cmd', 'json');
        if (storedCmd) memCmd = storedCmd;
      }
      return json({ config: memConfig, cmd: memCmd });
    }

    if (url.pathname === '/api/cmd' && req.method === 'POST') {
      memCmd = await req.json();
      if (env.TU_TIEN_KV) await env.TU_TIEN_KV.put('cmd', JSON.stringify(memCmd));
      return json({ ok: true, cmd: memCmd });
    }

    if (url.pathname === '/api/heartbeat' && req.method === 'POST') {
      const p = await req.json();
      if (p?.id) memPlayers[p.id] = { ...p, lastSeen: Date.now() };
      // Enforce <= 10 internal player cap
      const entries = Object.values(memPlayers).sort((a, b) => b.lastSeen - a.lastSeen).slice(0, 10);
      memPlayers = Object.fromEntries(entries.map((x) => [x.id, x]));
      return json({ ok: true, count: entries.length, config: memConfig, cmd: memCmd });
    }

    if (url.pathname === '/api/players') {
      return json({ players: Object.values(memPlayers) });
    }

    if (url.pathname.startsWith('/api/')) {
      return json({ ok: true, service: 'tu-tien-internal-admin', maxPlayers: 10 });
    }
    if (env.ASSETS) return env.ASSETS.fetch(req);
    return json({ ok: true, service: 'tu-tien-internal-admin', maxPlayers: 10 });
  },
};
