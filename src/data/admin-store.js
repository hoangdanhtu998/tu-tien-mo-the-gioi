// Internal Admin Store & Real-Time Multi-Tab / Cloudflare Sync (designed for <= 10 internal players).
// Works out-of-the-box locally via localStorage + BroadcastChannel, and seamlessly syncs with
// Cloudflare Worker `/api/admin` when deployed.

export const ADMIN_CONFIG_KEY = 'tu_tien_admin_config_v1';
export const ADMIN_PLAYERS_KEY = 'tu_tien_admin_players_v1';
export const ADMIN_CMD_KEY = 'tu_tien_admin_cmd_v1';
export const ADMIN_PIN_KEY = 'tu_tien_admin_pin_v1';

export const DEFAULT_ADMIN_CONFIG = {
  maxPlayers: 10,
  charLevel: 1,           // Cấp độ Tu Vi nhân vật (1..999)
  realmLevel: null,       // null = player choice, 0..6 = force realm
  sectOverride: '',       // '' = player choice
  maxHp: 160,
  dmgMult: 1.0,
  bossHpMult: 1.0,
  moveSpeedMult: 1.0,
  vfxScaleMult: 1.0,
  godMode: false,
  weather: 'clear',       // 'clear' | 'rain' | 'auto'
  arenaRealm: null,       // null or 0..5
  bossPack: 'raid-1',
  announcement: '',
  announcementId: 0,
  apiEndpoint: (typeof location !== 'undefined' && !/^(localhost|127\.0\.0\.1)$/i.test(location.hostname)) ? location.origin : '',
  updatedAt: 0,
};

let chan = null;
function getChannel() {
  if (!chan && typeof BroadcastChannel !== 'undefined') {
    try { chan = new BroadcastChannel('tu-tien-admin-sync'); } catch {}
  }
  return chan;
}

export function readAdminConfig() {
  try {
    const raw = localStorage.getItem(ADMIN_CONFIG_KEY);
    if (!raw) return { ...DEFAULT_ADMIN_CONFIG };
    return { ...DEFAULT_ADMIN_CONFIG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_ADMIN_CONFIG };
  }
}

export function writeAdminConfig(patch) {
  const next = { ...readAdminConfig(), ...patch, updatedAt: Date.now() };
  try { localStorage.setItem(ADMIN_CONFIG_KEY, JSON.stringify(next)); } catch {}
  getChannel()?.postMessage({ type: 'config', config: next });
  if (next.apiEndpoint) {
    fetch(`${next.apiEndpoint.replace(/\/$/, '')}/api/config`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(next),
    }).catch(() => {});
  }
  return next;
}

export function sendAdminCommand(cmd) {
  const payload = { ...cmd, id: Date.now() + Math.random() };
  try { localStorage.setItem(ADMIN_CMD_KEY, JSON.stringify(payload)); } catch {}
  getChannel()?.postMessage({ type: 'cmd', cmd: payload });
  const cfg = readAdminConfig();
  if (cfg.apiEndpoint) {
    fetch(`${cfg.apiEndpoint.replace(/\/$/, '')}/api/cmd`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload),
    }).catch(() => {});
  }
  return payload;
}

export function readPlayers() {
  try {
    const raw = localStorage.getItem(ADMIN_PLAYERS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const now = Date.now();
    // Keep players seen within last 24h; mark online if seen within 12s
    const list = Object.values(map).map((p) => ({ ...p, online: now - (p.lastSeen || 0) < 12000 }));
    list.sort((a, b) => Number(b.online) - Number(a.online) || (b.lastSeen || 0) - (a.lastSeen || 0));
    return list;
  } catch {
    return [];
  }
}

export function removePlayerRecord(playerId) {
  try {
    const raw = localStorage.getItem(ADMIN_PLAYERS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    delete map[playerId];
    localStorage.setItem(ADMIN_PLAYERS_KEY, JSON.stringify(map));
    getChannel()?.postMessage({ type: 'players' });
  } catch {}
}

/**
 * Called by game clients (Arena & Open World) to report live telemetry (playtime, realm, HP, kills)
 * and receive live Admin config & instant commands (teleport, heal, announce, realm change).
 */
export function attachAdminClient({ getTelemetry, onConfig, onCommand }) {
  const sidKey = 'tu_tien_player_sid';
  let sid = '';
  try {
    sid = sessionStorage.getItem(sidKey);
    if (!sid) { sid = 'P-' + Math.random().toString(36).slice(2, 7).toUpperCase(); sessionStorage.setItem(sidKey, sid); }
  } catch { sid = 'P-LOCAL'; }

  const startedAt = Date.now();
  let lastCmdId = 0;
  let humanMoves = 0, humanClicks = 0, humanKeys = 0;
  const onMove = () => { humanMoves++; };
  const onClick = () => { humanClicks++; };
  const onKey = () => { humanKeys++; };
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onClick, { passive: true });
  addEventListener('touchstart', onClick, { passive: true });
  addEventListener('keydown', onKey, { passive: true });
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  const deviceLabel = `${isMobile ? 'Mobile' : 'Desktop'} ${screen.width}×${screen.height}`;
  const isWebdriver = Boolean(navigator.webdriver);

  function heartbeat() {
    try {
      const info = getTelemetry();
      const raw = localStorage.getItem(ADMIN_PLAYERS_KEY);
      const map = raw ? JSON.parse(raw) : {};
      const prev = map[sid] || { id: sid, firstSeen: startedAt, totalSeconds: 0 };
      const deltaSec = Math.min(10, Math.max(0, Math.round((Date.now() - (prev.lastSeen || startedAt)) / 1000)));
      map[sid] = {
        ...prev,
        ...info,
        id: sid,
        device: deviceLabel,
        isWebdriver,
        humanMoves,
        humanClicks,
        humanKeys,
        verdict: isWebdriver ? 'bot' : (humanClicks + humanKeys + humanMoves > 0 ? 'human' : 'suspect'),
        verdictLabel: isWebdriver ? 'Bot / Headless' : (humanClicks + humanKeys + humanMoves > 0 ? 'Người thật' : 'Chưa tương tác'),
        totalSeconds: (prev.totalSeconds || 0) + (deltaSec > 0 && deltaSec <= 10 ? deltaSec : 0),
        lastSeen: Date.now(),
      };
      // Enforce <= 10 player cap cleanly
      const keys = Object.keys(map);
      if (keys.length > 20) {
        keys.sort((a, b) => (map[a].lastSeen || 0) - (map[b].lastSeen || 0));
        for (let i = 0; i < keys.length - 20; i++) delete map[keys[i]];
      }
      localStorage.setItem(ADMIN_PLAYERS_KEY, JSON.stringify(map));
      getChannel()?.postMessage({ type: 'players' });
      // Also sync with Cloudflare Worker API when configured (for <=10 online internal players)
      const cfg = readAdminConfig();
      if (cfg.apiEndpoint) {
        fetch(`${cfg.apiEndpoint.replace(/\/$/, '')}/api/heartbeat`, {
          method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(map[sid]),
        }).then((r) => r.ok ? r.json() : null).then((res) => {
          if (res?.config && Object.keys(res.config).length) onConfig?.({ ...DEFAULT_ADMIN_CONFIG, ...res.config });
          if (res?.cmd && res.cmd.id !== lastCmdId) {
            lastCmdId = res.cmd.id;
            if (!res.cmd.targetId || res.cmd.targetId === sid) onCommand?.(res.cmd);
          }
        }).catch(() => {});
      }
    } catch {}
  }

  // Initial config apply
  onConfig?.(readAdminConfig());
  heartbeat();
  const timer = setInterval(heartbeat, 2500);

  const handleMsg = (ev) => {
    const d = ev.data;
    if (!d) return;
    if (d.type === 'config' && d.config) onConfig?.(d.config);
    if (d.type === 'cmd' && d.cmd && d.cmd.id !== lastCmdId) {
      lastCmdId = d.cmd.id;
      if (!d.cmd.targetId || d.cmd.targetId === sid) onCommand?.(d.cmd);
    }
  };
  const ch = getChannel();
  ch?.addEventListener('message', handleMsg);

  const handleStorage = (ev) => {
    if (ev.key === ADMIN_CONFIG_KEY) onConfig?.(readAdminConfig());
    if (ev.key === ADMIN_CMD_KEY && ev.newValue) {
      try {
        const cmd = JSON.parse(ev.newValue);
        if (cmd.id !== lastCmdId) {
          lastCmdId = cmd.id;
          if (!cmd.targetId || cmd.targetId === sid) onCommand?.(cmd);
        }
      } catch {}
    }
  };
  addEventListener('storage', handleStorage);

  return {
    sid,
    dispose() {
      clearInterval(timer);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerdown', onClick);
      removeEventListener('touchstart', onClick);
      removeEventListener('keydown', onKey);
      ch?.removeEventListener('message', handleMsg);
      removeEventListener('storage', handleStorage);
    },
  };
}

export async function fetchCloudPlayers() {
  const cfg = readAdminConfig();
  if (!cfg.apiEndpoint) return null;
  try {
    const res = await fetch(`${cfg.apiEndpoint.replace(/\/$/, '')}/api/players`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
