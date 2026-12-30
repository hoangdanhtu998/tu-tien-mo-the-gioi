// Thương Hội (Dao Market) — Trade Linh Thạch for Pháp Bảo, Vũ Khí, Huyết Đan & sell harvested herbs/soul essence.
import { MOUNTS } from '../player/mounts.js';
import { WEAPONS } from '../player/weapons.js';

export const MARKET_PILLS = [
  { id: 'huyet-dan',      name: 'Huyết Đan (Thượng Phẩm)', cost: 5,  tuVi: 12000, desc: 'Đan dược tinh huyết của Thương Hội: tăng ngay +12.000 Tu Vi & hồi đầy Sinh/Linh Lực.' },
  { id: 'thien-nguyen',   name: 'Thiên Nguyên Đan',        cost: 16, tuVi: 52000, desc: 'Linh đan cực phẩm: tăng ngay +52.000 Tu Vi, rút ngắn hàng chục giờ thiền.' },
  { id: 'hon-nguyen-dan', name: 'Hồn Nguyên Tiên Đan',     cost: 38, tuVi: 160000, desc: 'Bảo đan hiếm thấy: tăng ngay +160.000 Tu Vi, trợ lực đại cảnh giới.' },
];

export const MARKET_TREASURES = MOUNTS
  .filter((m) => m.id !== 'none')
  .map((m, i) => ({
    id: m.id,
    name: m.name,
    kind: m.kind,
    cost: m.kind === 'phap-bao' ? 8 + i * 5 : Math.max(18, 24 + (i - 3) * 10),
    desc: m.desc,
  }));

export const MARKET_WEAPONS = WEAPONS
  .filter(([id]) => id !== 'none')
  .map(([id, name], i) => ({
    id,
    name,
    cost: 6 + i * 3,
    desc: 'Thần binh rèn tại Thương Hội · Trang bị ngay lên nhân vật.',
  }));

const KEY = 'tt_market_owned_v1';

export function makeDaoMarket({ onToast, onEquipMount, onEquipWeapon }) {
  let owned = { treasures: [], weapons: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) owned = { ...owned, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(owned)); } catch {} };

  function buyPill(pillId, spendStones, grantTuViAndHeal) {
    const p = MARKET_PILLS.find((x) => x.id === pillId);
    if (!p) return false;
    if (!spendStones(p.cost)) { onToast?.(`Cần ${p.cost} Linh Thạch để mua ${p.name}!`); return false; }
    grantTuViAndHeal(p.tuVi);
    onToast?.(`🩸 Đã dùng ${p.name}: +${p.tuVi.toLocaleString('vi-VN')} Tu Vi & hồi đầy Sinh/Linh Lực!`);
    return true;
  }

  function buyTreasure(id, spendStones) {
    const t = MARKET_TREASURES.find((x) => x.id === id);
    if (!t) return false;
    if (owned.treasures.includes(id)) {
      onEquipMount?.(id);
      return true;
    }
    if (!spendStones(t.cost)) { onToast?.(`Cần ${t.cost} Linh Thạch để mua ${t.name}!`); return false; }
    owned.treasures.push(id);
    save();
    onEquipMount?.(id);
    onToast?.(`✨ Mua & triệu hồi thành công ${t.name}!`);
    return true;
  }

  function buyWeapon(id, spendStones) {
    const w = MARKET_WEAPONS.find((x) => x.id === id);
    if (!w) return false;
    if (owned.weapons.includes(id)) {
      onEquipWeapon?.(id);
      onToast?.(`⚔ Đã trang bị ${w.name}!`);
      return true;
    }
    if (!spendStones(w.cost)) { onToast?.(`Cần ${w.cost} Linh Thạch để mua ${w.name}!`); return false; }
    owned.weapons.push(id);
    save();
    onEquipWeapon?.(id);
    onToast?.(`⚔ Mua & trang bị thành công ${w.name}!`);
    return true;
  }

  return {
    getOwned: () => owned,
    buyPill,
    buyTreasure,
    buyWeapon,
  };
}
