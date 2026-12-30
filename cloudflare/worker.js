// Cloudflare Worker API for Internal Admin Sync + Real User vs Bot & IP Telemetry.
// Persists config, commands, and visitor IP/bot telemetry in `TU_TIEN_KV`.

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

const BOT_UA_RE = /(HeadlessChrome|Playwright|Puppeteer|Selenium|PhantomJS|bot|crawler|spider|curl|wget|python|scrapy|lighthouse|bingpreview|facebookexternalhit|slurp|yandex|baiduspider)/i;
const DC_ISP_RE = /(Amazon|AWS|Google\s?Cloud|Google\s?LLC|Microsoft|Azure|DigitalOcean|OVH|Hetzner|Linode|Akamai|Vultr|Alibaba|Oracle|Choopa|Scaleway|Contabo)/i;

function classifyVisitor(p, ua, cf) {
  const reasons = [];
  const isp = cf?.asOrganization || '';
  const moves = Number(p?.humanMoves || 0);
  const acts = Number(p?.humanClicks || 0) + Number(p?.humanKeys || 0);
  const secs = Number(p?.totalSeconds || 0);

  if (p?.isWebdriver) reasons.push('webdriver');
  if (BOT_UA_RE.test(ua)) reasons.push('bot-ua');
  if (cf?.verifiedBotCategory) reasons.push(`cf-bot:${cf.verifiedBotCategory}`);
  if (typeof cf?.botManagement?.score === 'number' && cf.botManagement.score < 30) {
    reasons.push(`cf-score:${cf.botManagement.score}`);
  }
  const isDatacenter = DC_ISP_RE.test(isp);
  if (isDatacenter) reasons.push('datacenter-ip');

  if (p?.isWebdriver || BOT_UA_RE.test(ua) || cf?.verifiedBotCategory) {
    return { verdict: 'bot', label: 'Bot / Headless', reasons };
  }
  if (isDatacenter && acts === 0) {
    return { verdict: 'bot', label: 'Bot (Datacenter)', reasons };
  }
  if (secs >= 8 && moves === 0 && acts === 0) {
    reasons.push('no-human-input');
    return { verdict: 'suspect', label: 'Nghi vấn (0 tương tác)', reasons };
  }
  if (isDatacenter) {
    return { verdict: 'suspect', label: 'Nghi vấn (VPN/Cloud)', reasons };
  }
  return { verdict: 'human', label: 'Người thật', reasons: acts > 0 ? ['verified-input'] : ['residential-ip'] };
}

async function loadPlayers(env) {
  if (env.TU_TIEN_KV) {
    const stored = await env.TU_TIEN_KV.get('players_v2', 'json');
    if (stored && typeof stored === 'object') {
      memPlayers = { ...stored, ...memPlayers };
    }
  }
  const now = Date.now();
  const entries = Object.values(memPlayers)
    .filter((x) => x && x.id && now - (x.lastSeen || 0) < 86400_000)
    .sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0))
    .slice(0, 30);
  memPlayers = Object.fromEntries(entries.map((x) => [x.id, x]));
  return entries;
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);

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
      const ip = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
      const ua = req.headers.get('user-agent') || '';
      const cf = req.cf || {};
      const cls = classifyVisitor(p, ua, cf);

      if (p?.id) {
        await loadPlayers(env);
        memPlayers[p.id] = {
          ...p,
          ip,
          country: cf.country || 'VN',
          city: cf.city || '',
          isp: cf.asOrganization || '',
          asn: cf.asn || '',
          verdict: cls.verdict,
          verdictLabel: cls.label,
          verdictReasons: cls.reasons,
          uaShort: ua.slice(0, 72),
          lastSeen: Date.now(),
        };
        const entries = Object.values(memPlayers)
          .sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0))
          .slice(0, 30);
        memPlayers = Object.fromEntries(entries.map((x) => [x.id, x]));
        if (env.TU_TIEN_KV) {
          await env.TU_TIEN_KV.put('players_v2', JSON.stringify(memPlayers), { expirationTtl: 86400 });
        }
      }
      return json({ ok: true, count: Object.keys(memPlayers).length, config: memConfig, cmd: memCmd });
    }

    if (url.pathname === '/api/players') {
      const entries = await loadPlayers(env);
      const now = Date.now();
      const players = entries.map((p) => ({ ...p, online: now - (p.lastSeen || 0) < 15000 }));
      const ipMap = {};
      let humans = 0, bots = 0, suspects = 0;
      for (const p of players) {
        if (p.verdict === 'bot') bots++;
        else if (p.verdict === 'suspect') suspects++;
        else humans++;
        const k = p.ip || 'local';
        if (!ipMap[k]) ipMap[k] = { ip: k, country: p.country || '', city: p.city || '', isp: p.isp || '', sessions: 0, online: 0, verdict: p.verdict || 'human' };
        ipMap[k].sessions++;
        if (p.online) ipMap[k].online++;
        if (p.verdict === 'bot') ipMap[k].verdict = 'bot';
      }
      return json({
        players,
        stats: { total: players.length, humans, suspects, bots, uniqueIps: Object.keys(ipMap).length },
        ipGroups: Object.values(ipMap).sort((a, b) => b.online - a.online || b.sessions - a.sessions),
      });
    }

    if (url.pathname.startsWith('/api/')) {
      return json({ ok: true, service: 'tu-tien-internal-admin', maxPlayers: 10 });
    }
    if (env.ASSETS) return env.ASSETS.fetch(req);
    return json({ ok: true, service: 'tu-tien-internal-admin', maxPlayers: 10 });
  },
};
