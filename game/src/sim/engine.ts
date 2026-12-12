// Runa Idle — núcleo de simulação (sem DOM).
// Separado da interface de propósito: quando o backend Node/Fastify + PostgreSQL
// entrar (design, seção 12), este módulo migra pro servidor e vira a autoridade
// dos números (ganhos offline, drops, transações de mercado).
import content from '../content.json';

export const C: any = content;
export const RARITIES = ['Comum', 'Incomum', 'Raro', 'Épico', 'Lendário', 'Mítico'];
export const RARITY_COLORS = ['#b8b8b8', '#4ade80', '#60a5fa', '#c084fc', '#fb923c', '#f87171'];
export const SLOTS = ['weapon', 'armor', 'helmet', 'boots', 'amulet', 'ring'];
export const SLOT_NAMES: any = { weapon: 'Arma', armor: 'Armadura', helmet: 'Elmo', boots: 'Botas', amulet: 'Amuleto', ring: 'Anel' };
// Sprite de cada hunt/boss no atlas (assets de Tibia da pasta do dono).
export const HUNT_SPRITES = ['mob_javali', 'mob_lobo', 'mob_sapo', 'mob_golem', 'mob_esqueleto', 'mob_yeti',
  'mob_aranha_cristal', 'mob_dragao', 'mob_vampiro', 'mob_demonio'];
export const HUNT_GROUNDS = ['grass', 'dirt', 'swamp', 'cave', 'stone', 'snow', 'cave', 'stone', 'blackmarble', 'lava'];
export const MATERIAL_ICONS = ['mat_couro', 'mat_presa', 'mat_glandula', 'mat_minerio', 'mat_osso', 'mat_cristal',
  'mat_seda', 'mat_escama', 'mat_po_vampiro', 'mat_chifre'];
export const VOC_SPRITE: any = { knight: 'hero_knight', paladin: 'hero_paladin', druid: 'hero_druid', sorcerer: 'hero_sorcerer' };
export const ELEMENT_COLORS: any = {
  physical: '#ffffff', fire: '#fb923c', ice: '#7dd3fc', energy: '#c084fc',
  holy: '#fde047', earth: '#a3e635', heal: '#4ade80',
};
const ITEM_ICONS: any = {
  weapon: ['sword', 'fire_sword', 'war_hammer', 'magic_sword', 'dagger', 'fire_axe', 'obsidian_lance', 'dragon_hammer'],
  armor: ['leather_armor', 'plate_armor', 'golden_armor', 'dragon_scale_mail', 'magic_plate_armor', 'dragon_scale_mail', 'magic_plate_armor', 'magic_plate_armor'],
  helmet: ['steel_helmet', 'steel_helmet', 'crown_helmet', 'crown_helmet', 'demon_helmet', 'dragon_scale_helmet', 'demon_helmet', 'demon_helmet'],
  boots: ['leather_boots', 'leather_boots', 'boots_of_haste', 'boots_of_haste', 'boots_of_haste', 'boots_of_haste', 'boots_of_haste', 'boots_of_haste'],
  amulet: ['amulet_terra', 'amulet_crystal', 'amulet_sapphire', 'amulet_ruby', 'amulet_demonbone', 'amulet_demonbone', 'amulet_demonbone', 'amulet_demonbone'],
  ring: ['ring_life', 'ring_energy', 'ring_stealth', 'ring_might', 'ring_sword', 'ring_sword', 'ring_might', 'ring_sword'],
};
export const ITEM_TIERS = [1, 10, 25, 45, 65, 85, 100, 130];
export function itemIcon(item: any): string {
  let t = ITEM_TIERS.indexOf(item.levelReq);
  if (t < 0) t = 0;
  return 'item_' + (ITEM_ICONS[item.slot]?.[t] || 'sword');
}

let uidCounter = 1;
export function uid(): string { return 'i' + (uidCounter++) + '_' + Math.floor(Math.random() * 1e9).toString(36); }
export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const rndi = (a: number, b: number) => Math.floor(rnd(a, b + 1));
export function fmt(n: number): string {
  n = Math.floor(n);
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'k';
  return '' + n;
}
export const xpForLevel = (n: number) => Math.floor(60 * Math.pow(n, 2.15));
export function today(): string { return new Date().toISOString().slice(0, 10); }
export const isVip = (s: any) => s.vipUntil > Date.now();

const VOC_MIGRATION: any = { guardiao: 'knight', cacador: 'paladin', arcanista: 'sorcerer', xama: 'druid' };
export function newState(name: string, vocation: string): any {
  return {
    version: 2, createdAt: Date.now(), lastSeen: Date.now(),
    playerName: name, level: 1, xp: 0, gold: 100, runas: 0,
    heroes: [{ voc: vocation, hp: null, mana: null }], // hp/mana null = cheio
    huntIndex: 0, bestiary: {}, materials: new Array(10).fill(0),
    inventory: [], equipment: {}, // equipment[heroIdx][slot] = uid
    talents: { dmg: 0, hp: 0, eco: 0 }, talentPointsUsed: 0,
    bossCharges: 10, bossChargesDay: today(), bossCooldowns: {}, bossKills: 0,
    dailyBossDay: '', dailyClaimed: 0, lastDailyDate: '',
    prey: { huntIdx: -1, type: 'xp', pct: 0, rerolls: 0 },
    counters: {
      kills: 0, bossWins: 0, refines: 0, marketSells: 0, marketBuys: 0, materials: 0,
      goldHunt: 0, runaListings: 0, bestiaryStages: 0, spellsCast: 0, forges: 0, imbuements: 0, preyKills: 0,
    },
    missionsClaimed: {}, playerListings: [], vipUntil: 0,
  };
}
// Migra save do MVP (v1) pra v2 sem perder progresso: vocações renomeadas,
// materiais estendidos pra 10 hunts, sistemas novos com padrão.
export function migrateState(s: any): any {
  if (!s) return s;
  for (const h of s.heroes || []) {
    h.voc = VOC_MIGRATION[h.voc] || h.voc;
    if (!C.vocations.some((v: any) => v.id === h.voc)) h.voc = 'knight';
    if (h.mana === undefined) h.mana = null;
  }
  s.materials = [...(s.materials || []), ...new Array(10).fill(0)].slice(0, 10);
  if (!s.prey) s.prey = { huntIdx: -1, type: 'xp', pct: 0, rerolls: 0 };
  s.counters = Object.assign({
    kills: 0, bossWins: 0, refines: 0, marketSells: 0, marketBuys: 0, materials: 0,
    goldHunt: 0, runaListings: 0, bestiaryStages: 0, spellsCast: 0, forges: 0, imbuements: 0, preyKills: 0,
  }, s.counters || {});
  s.version = 2;
  return s;
}

export function vocation(id: string): any { return C.vocations.find((v: any) => v.id === id) || C.vocations[0]; }
export function heroSlotsUnlocked(level: number): number {
  return 1 + (level >= 10 ? 1 : 0) + (level >= 25 ? 1 : 0) + (level >= 45 ? 1 : 0);
}
export function itemPower(item: any): number {
  const rarityMult = [1, 1.25, 1.6, 2.1, 2.8, 3.8][item.rarity];
  return item.basePower * rarityMult * Math.pow(1.08, item.refine);
}
// Afixos valem pro herói que veste o item (como no Tibia) — somar a party
// inteira globalmente quebrava a escala com 24 itens equipados.
export function affixSums(s: any, heroIdx: number): any {
  const sums: any = {};
  const eq = s.equipment[heroIdx] || {};
  for (const u of Object.values(eq)) {
    const it = s.inventory.find((i: any) => i.uid === u);
    if (!it) continue;
    for (const a of it.affixes) sums[a.stat] = (sums[a.stat] || 0) + a.pct;
    if (it.imbue) {
      const def = IMBUEMENTS.find(d => d.id === it.imbue.id);
      if (def) sums[def.stat] = (sums[def.stat] || 0) + def.values[it.imbue.tier - 1];
    }
  }
  return sums;
}
// Afixos econômicos (XP/gold/drop): média da party.
export function ecoAffixSums(s: any): any {
  const total: any = {};
  s.heroes.forEach((_h: any, i: number) => {
    const sums = affixSums(s, i);
    for (const [k, v] of Object.entries(sums)) total[k] = (total[k] || 0) + (v as number) / s.heroes.length;
  });
  return total;
}
// Pontos de bestiário: cada estágio completo em qualquer hunt = 1 ponto,
// bônus passivo pequeno e permanente (+0,5% dano e gold por ponto).
export function bestiaryPoints(s: any): number {
  let pts = 0;
  for (let i = 0; i < C.hunts.length; i++) pts += bestiaryStage(s, i);
  return pts;
}
export function heroStats(s: any, idx: number): any {
  const h = s.heroes[idx]; const v = vocation(h.voc);
  const lvl = s.level;
  let hp = v.baseHp * (1 + 0.14 * (lvl - 1));
  let dmg = v.baseDmg * (1 + 0.11 * (lvl - 1));
  const eq = s.equipment[idx] || {};
  for (const slot of SLOTS) {
    const it = s.inventory.find((i: any) => i.uid === eq[slot]);
    if (!it) continue;
    const p = itemPower(it);
    if (slot === 'weapon') dmg += p * 0.55;
    else if (slot === 'armor' || slot === 'helmet') hp += p * 2.2;
    else { dmg += p * 0.18; hp += p * 0.9; }
  }
  const aff = affixSums(s, idx);
  dmg *= 1 + (aff.dmgPct || 0) / 100 + s.talents.dmg * 0.02 + bestiaryPoints(s) * 0.005;
  hp *= 1 + (aff.hpPct || 0) / 100 + s.talents.hp * 0.02;
  return {
    maxHp: Math.floor(hp), dmg, atkSpeed: v.atkSpeed * (1 + (aff.atkSpeedPct || 0) / 100),
    critChance: 5 + (aff.critChance || 0), critDmg: 50 + (aff.critDmg || 0),
    defensePct: Math.min(65, aff.defensePct || 0), healPct: aff.healPct || 0,
    maxMana: Math.floor(v.baseMana * (1 + 0.04 * (lvl - 1))),
    manaRegen: v.manaRegen * (1 + 0.008 * (lvl - 1)),
    lifestealPct: aff.lifestealPct || 0, manaleechPct: aff.manaleechPct || 0,
    spellDmgPct: aff.spellDmgPct || 0,
  };
}
export function partyDps(s: any): number {
  // DPS efetivo estimado (básico 0.8x + magias) — usado em offline e UI.
  return s.heroes.reduce((acc: number, _h: any, i: number) => {
    const st = heroStats(s, i); return acc + st.dmg * st.atkSpeed;
  }, 0) * 1.15;
}
export function huntUnlocked(s: any, idx: number): boolean {
  if (idx === 0) return true;
  const hunt = C.hunts[idx];
  const prevKills = s.bestiary[C.hunts[idx - 1].id] || 0;
  return s.level >= hunt.levelReq && prevKills >= C.hunts[idx - 1].bestiaryStages[0];
}
export function bestiaryStage(s: any, idx: number): number {
  const kills = s.bestiary[C.hunts[idx].id] || 0;
  return C.hunts[idx].bestiaryStages.filter((t: number) => kills >= t).length;
}
export function preyBonus(s: any, huntIdx: number, type: string): number {
  if (s.prey && s.prey.huntIdx === huntIdx && s.prey.type === type) return s.prey.pct / 100;
  return 0;
}

export function rollRarity(huntIdx: number, boss = false): number {
  const w = boss
    ? [0, 10, 35, 35, 17, 3]
    : [Math.max(8, 55 - huntIdx * 4), 28, 12 + huntIdx, 4 + huntIdx * 0.7, 0.8 + huntIdx * 0.25, 0.05 + huntIdx * 0.02];
  let total = w.reduce((a, b) => a + b, 0); let r = Math.random() * total;
  for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i; }
  return 0;
}
export function makeItem(huntIdx: number, boss = false, forceRarity = -1): any {
  const lvl = C.hunts[huntIdx].levelReq;
  const tiers = ITEM_TIERS.filter(t => t <= Math.max(lvl, 1));
  const tier = tiers[tiers.length - 1];
  const pool = C.items.filter((i: any) => i.levelReq === tier);
  const base = pool[rndi(0, pool.length - 1)];
  const rarity = forceRarity >= 0 ? forceRarity : rollRarity(huntIdx, boss);
  const affixes = [];
  for (let i = 0; i < rarity; i++) {
    const a = C.affixes[rndi(0, C.affixes.length - 1)];
    affixes.push({ stat: a.stat, name: a.name, pct: Math.round(rnd(a.minPct, a.maxPct) * 10) / 10 });
  }
  return {
    uid: uid(), baseId: base.id, name: base.name, slot: base.slot,
    levelReq: base.levelReq, basePower: base.basePower, rarity, affixes, refine: 0, imbue: null,
  };
}
export function itemValue(item: any): number {
  // valor de referência em gold (mercado e NPC)
  return Math.floor(itemPower(item) * 45 * (1 + item.affixes.length * 0.35) * (item.imbue ? 1 + item.imbue.tier * 0.25 : 1));
}

// ---- Refino (design seção 7): falha consome material, nunca quebra ----
export const REFINE_CHANCE = [1, 1, 1, 0.8, 0.7, 0.6, 0.45, 0.35, 0.25, 0.15];
export function refineCost(item: any): any {
  const r = item.refine; // próximo nível = r+1
  const goldBase = [2000, 5000, 12000, 30000, 70000, 150000, 350000, 800000, 1800000, 4000000][r];
  const matBase = [5, 10, 20, 10, 15, 25, 10, 15, 5, 10][r];
  const scale = Math.max(0.02, item.levelReq / 50);
  const materialIdx = Math.min(9, Math.floor(item.levelReq / 15));
  return { gold: Math.floor(goldBase * scale), materials: Math.max(1, Math.round(matBase * Math.min(1, scale + 0.3))), materialIdx, chance: REFINE_CHANCE[r] };
}
export function tryRefine(s: any, itemUid: string): any {
  const item = s.inventory.find((i: any) => i.uid === itemUid);
  if (!item || item.refine >= 10) return { ok: false, msg: 'Item já está no refino máximo.' };
  const cost = refineCost(item);
  if (s.gold < cost.gold) return { ok: false, msg: 'Gold insuficiente.' };
  if (s.materials[cost.materialIdx] < cost.materials) return { ok: false, msg: 'Material insuficiente: ' + C.hunts[cost.materialIdx].material.name };
  s.gold -= cost.gold; s.materials[cost.materialIdx] -= cost.materials;
  s.counters.refines++;
  if (Math.random() < cost.chance) {
    item.refine++;
    return { ok: true, success: true, msg: `${item.name} agora é +${item.refine}!` };
  }
  return { ok: true, success: false, msg: 'O refino falhou, mas o item está intacto. Só os materiais se perderam.' };
}

// ---- Prey: criatura-alvo com bônus (estilo Tibia) ----
export const PREY_TYPES: any = {
  xp: { name: 'XP', desc: 'de XP nas criaturas da hunt alvo' },
  loot: { name: 'Loot', desc: 'de chance de material e item na hunt alvo' },
  gold: { name: 'Gold', desc: 'de gold nas criaturas da hunt alvo' },
};
export function preyRerollCost(s: any): number {
  return Math.floor(1500 * Math.pow(Math.max(1, s.level) / 10, 1.6) * (1 + (s.prey?.rerolls || 0) * 0.4));
}
export function rollPrey(s: any, huntIdx: number, free = false): any {
  if (!huntUnlocked(s, huntIdx)) return { ok: false, msg: 'Hunt ainda bloqueada.' };
  const cost = free ? 0 : preyRerollCost(s);
  if (s.gold < cost) return { ok: false, msg: 'Gold insuficiente pro reroll da Prey.' };
  s.gold -= cost;
  const types = ['xp', 'loot', 'gold'];
  s.prey = {
    huntIdx, type: types[rndi(0, 2)], pct: rndi(15, 40),
    rerolls: free ? 0 : (s.prey?.rerolls || 0) + 1,
  };
  return { ok: true, prey: s.prey };
}

// ---- Imbuement: bônus em item com materiais de hunt (3 tiers) ----
export const IMBUEMENTS = [
  { id: 'strike', name: 'Strike', stat: 'critChance', values: [3, 6, 10], desc: 'chance de crítico', icon: 'item_gem_red' },
  { id: 'vampirism', name: 'Vampirism', stat: 'lifestealPct', values: [2, 4, 7], desc: 'roubo de vida', icon: 'item_gem_violet' },
  { id: 'void', name: 'Void', stat: 'manaleechPct', values: [1.5, 3, 5], desc: 'roubo de mana', icon: 'item_gem_blue' },
  { id: 'swiftness', name: 'Swiftness', stat: 'atkSpeedPct', values: [4, 8, 13], desc: 'velocidade de ataque', icon: 'item_gem_green' },
  { id: 'protection', name: 'Protection', stat: 'defensePct', values: [3, 6, 10], desc: 'defesa', icon: 'item_gem_yellow' },
  { id: 'epiphany', name: 'Epiphany', stat: 'spellDmgPct', values: [5, 10, 16], desc: 'dano de magia', icon: 'item_spellbook' },
];
export function imbueCost(item: any, tier: number): any {
  const materialIdx = Math.min(9, Math.floor(item.levelReq / 15));
  const scale = Math.max(0.05, item.levelReq / 50);
  return {
    gold: Math.floor([8000, 30000, 90000][tier - 1] * scale),
    materials: [10, 25, 50][tier - 1], materialIdx,
  };
}
export function applyImbue(s: any, itemUid: string, imbueId: string, tier: number): any {
  const item = s.inventory.find((i: any) => i.uid === itemUid);
  const def = IMBUEMENTS.find(d => d.id === imbueId);
  if (!item || !def) return { ok: false, msg: 'Item ou imbuement inválido.' };
  const cost = imbueCost(item, tier);
  if (s.gold < cost.gold) return { ok: false, msg: 'Gold insuficiente.' };
  if (s.materials[cost.materialIdx] < cost.materials)
    return { ok: false, msg: 'Material insuficiente: ' + C.hunts[cost.materialIdx].material.name };
  s.gold -= cost.gold; s.materials[cost.materialIdx] -= cost.materials;
  item.imbue = { id: imbueId, tier };
  s.counters.imbuements++;
  return { ok: true, msg: `${item.name} imbuído com ${def.name} ${'I'.repeat(tier)} (+${def.values[tier - 1]}% ${def.desc})!` };
}

// ---- Forge: fundir 2 itens iguais por chance de subir a raridade ----
export function forgeChance(a: any, b: any): number {
  return Math.min(0.85, 0.5 + 0.05 * Math.min(a.refine, b.refine));
}
export function forgeCost(a: any): number { return Math.floor(itemValue(a) * 0.5); }
export function forgeItems(s: any, uidA: string, uidB: string): any {
  const a = s.inventory.find((i: any) => i.uid === uidA);
  const b = s.inventory.find((i: any) => i.uid === uidB);
  if (!a || !b || uidA === uidB) return { ok: false, msg: 'Selecione dois itens diferentes.' };
  if (a.baseId !== b.baseId || a.rarity !== b.rarity)
    return { ok: false, msg: 'A Forge exige dois itens iguais (mesmo item e mesma raridade).' };
  if (a.rarity >= 5) return { ok: false, msg: 'Item já é Mítico, a Forge não sobe mais.' };
  const cost = forgeCost(a);
  if (s.gold < cost) return { ok: false, msg: 'Gold insuficiente pra Forge.' };
  s.gold -= cost;
  s.inventory = s.inventory.filter((i: any) => i.uid !== uidB);
  unequipEverywhere(s, uidB);
  s.counters.forges++;
  if (Math.random() < forgeChance(a, b)) {
    a.rarity++;
    a.refine = Math.max(a.refine, b.refine);
    const aff = C.affixes[rndi(0, C.affixes.length - 1)];
    a.affixes.push({ stat: aff.stat, name: aff.name, pct: Math.round(rnd(aff.minPct, aff.maxPct) * 10) / 10 });
    return { ok: true, success: true, item: a, msg: `Forge sucesso! ${a.name} virou ${RARITIES[a.rarity]}!` };
  }
  return { ok: true, success: false, item: a, msg: 'A Forge falhou e consumiu o segundo item. O primeiro está intacto.' };
}

// ---- Combate com lure + magias ----
export interface FightEvent { type: string; [k: string]: any }
function dayOfYear(): number {
  const now = new Date(); const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 86400000);
}
export function spawnCreature(s: any, bossIdx = -1, dailyBoss = false): any {
  if (dailyBoss) {
    const scale = Math.pow(s.level, 1.85);
    return {
      kind: 'daily', name: 'Guardião Diário do Vale', sprite: 'daily_' + (1 + (dayOfYear() % 3)),
      maxHp: Math.floor(220 * scale), hp: Math.floor(220 * scale),
      dmg: Math.floor(2.2 * Math.pow(s.level, 1.6)), xp: Math.floor(120 * Math.pow(s.level, 1.9)),
      goldMin: Math.floor(60 * Math.pow(s.level, 1.9)), goldMax: Math.floor(100 * Math.pow(s.level, 1.9)),
      huntIdx: s.huntIndex, atkTimer: rnd(1.2, 2), flash: 0,
    };
  }
  if (bossIdx >= 0) {
    const b = C.bosses[bossIdx];
    return {
      kind: 'boss', bossIdx, name: b.name, sprite: 'boss_' + (bossIdx + 1),
      maxHp: b.hp, hp: b.hp, dmg: b.dmg, xp: Math.floor(b.hp * 0.9),
      goldMin: b.goldMin, goldMax: b.goldMax, huntIdx: Math.min(9, bossIdx), atkTimer: rnd(1.2, 2), flash: 0,
    };
  }
  const hunt = C.hunts[s.huntIndex];
  return {
    kind: 'mob', name: hunt.creature.name, sprite: HUNT_SPRITES[s.huntIndex],
    maxHp: hunt.creature.hp, hp: hunt.creature.hp,
    dmg: hunt.creature.dmg, xp: hunt.creature.xp, goldMin: hunt.creature.goldMin, goldMax: hunt.creature.goldMax,
    huntIdx: s.huntIndex, atkTimer: rnd(1, 2), flash: 0,
  };
}
export function lureSize(s: any): number {
  const hunt = C.hunts[s.huntIndex];
  let n = 2;
  if (s.heroes.length >= 3) n++;
  if (s.level >= hunt.levelReq + 15 && s.heroes.length >= 2) n++;
  return Math.min(4, n);
}
export function createEncounter(s: any, bossIdx = -1, daily = false): any {
  const creatures = (bossIdx >= 0 || daily)
    ? [spawnCreature(s, bossIdx, daily)]
    : Array.from({ length: lureSize(s) }, () => spawnCreature(s));
  return {
    kind: bossIdx >= 0 ? 'boss' : daily ? 'daily' : 'hunt',
    creatures, time: 0, over: false, wipe: false,
    heroesRt: s.heroes.map(() => ({
      atkTimer: rnd(0.1, 0.6), tauntUntil: 0, defBuffUntil: 0, lunge: 0, castFlash: 0,
    })),
  };
}
export function heroHp(s: any, i: number): number {
  const st = heroStats(s, i);
  if (s.heroes[i].hp == null || s.heroes[i].hp > st.maxHp) s.heroes[i].hp = st.maxHp;
  return s.heroes[i].hp;
}
export function heroMana(s: any, i: number): number {
  const st = heroStats(s, i);
  if (s.heroes[i].mana == null || s.heroes[i].mana > st.maxMana) s.heroes[i].mana = st.maxMana;
  return s.heroes[i].mana;
}
function aliveCreatures(enc: any): number[] {
  return enc.creatures.map((c: any, i: number) => i).filter((i: number) => enc.creatures[i].hp > 0);
}
function damageCreature(s: any, enc: any, heroIdx: number, creatureIdx: number, rawDmg: number,
  element: string, events: FightEvent[], spellId = '') {
  const c = enc.creatures[creatureIdx];
  if (!c || c.hp <= 0) return 0;
  const st = heroStats(s, heroIdx);
  let dmg = rawDmg * (0.85 + Math.random() * 0.3);
  const crit = Math.random() * 100 < st.critChance;
  if (crit) dmg *= 1 + st.critDmg / 100;
  dmg = Math.max(1, Math.floor(dmg));
  c.hp -= dmg; c.flash = 0.12;
  if (st.lifestealPct > 0 && heroHp(s, heroIdx) > 0)
    s.heroes[heroIdx].hp = Math.min(st.maxHp, s.heroes[heroIdx].hp + dmg * st.lifestealPct / 100);
  if (st.manaleechPct > 0)
    s.heroes[heroIdx].mana = Math.min(st.maxMana, heroMana(s, heroIdx) + dmg * st.manaleechPct / 100);
  events.push({ type: 'hit', hero: heroIdx, creature: creatureIdx, dmg, crit, element, spell: spellId });
  if (c.hp <= 0) killRewards(s, c, events);
  return dmg;
}
function healHero(s: any, target: number, amount: number, events: FightEvent[], heroIdx: number, spellId: string) {
  const st = heroStats(s, target);
  if (heroHp(s, target) <= 0) return;
  const healed = Math.min(st.maxHp - s.heroes[target].hp, Math.floor(amount));
  if (healed <= 0) return;
  s.heroes[target].hp += healed;
  events.push({ type: 'heal', hero: heroIdx, target, amount: healed, spell: spellId });
}
// Auto-cast inteligente: cura < 60%, taunt se criatura mira em mago,
// UE em boss/lure grande, área com 2+, nuke single em boss ou mana cheia.
function tryAutoCast(s: any, enc: any, i: number, events: FightEvent[]): boolean {
  const h = s.heroes[i]; const v = vocation(h.voc); const rt = enc.heroesRt[i];
  const st = heroStats(s, i);
  const alive = aliveCreatures(enc);
  if (!alive.length) return false;
  const allies = s.heroes.map((_hh: any, j: number) => j).filter((j: number) => heroHp(s, j) > 0);
  const hurt = allies.filter((j: number) => heroHp(s, j) / heroStats(s, j).maxHp < 0.6);
  const worstAlly = allies.reduce((a: number, b: number) =>
    heroHp(s, a) / heroStats(s, a).maxHp <= heroHp(s, b) / heroStats(s, b).maxHp ? a : b, allies[0]);
  const isBoss = enc.kind !== 'hunt';
  for (const spell of v.spells) {
    if (((h.cds || {})[spell.id] || 0) > (s.clock || 0)) continue;
    if (heroMana(s, i) < spell.mana) continue;
    let want = false;
    if (spell.type === 'healParty') want = hurt.length >= 2 || (hurt.length === 1 && heroHp(s, hurt[0]) / heroStats(s, hurt[0]).maxHp < 0.4);
    else if (spell.type === 'heal') want = hurt.length > 0;
    else if (spell.type === 'selfHeal') want = heroHp(s, i) / st.maxHp < 0.55;
    else if (spell.type === 'taunt') want = alive.length >= 2 || isBoss;
    else if (spell.type === 'aoe') want = spell.id === 'exevo-gran-mas-vis'
      ? (isBoss || alive.length >= 3)
      : (alive.length >= 2 || (isBoss && heroMana(s, i) > st.maxMana * 0.7));
    else if (spell.type === 'single') want = isBoss || heroMana(s, i) > st.maxMana * 0.75;
    if (!want) continue;
    // lança
    s.heroes[i].mana -= spell.mana;
    h.cds = h.cds || {}; h.cds[spell.id] = (s.clock || 0) + spell.cooldown;
    rt.castFlash = 0.35;
    s.counters.spellsCast++;
    const spellDmg = st.dmg * spell.power * (1 + st.spellDmgPct / 100);
    events.push({ type: 'spell', hero: i, spell: spell.id, name: spell.name, element: spell.element, fx: spell.fx, targets: [...alive] });
    if (spell.type === 'aoe') for (const ci of alive) damageCreature(s, enc, i, ci, spellDmg, spell.element, events, spell.id);
    else if (spell.type === 'single') damageCreature(s, enc, i, alive[0], spellDmg, spell.element, events, spell.id);
    else if (spell.type === 'heal') healHero(s, worstAlly, st.dmg * spell.power * (1 + st.healPct / 100), events, i, spell.id);
    else if (spell.type === 'healParty') for (const j of allies) healHero(s, j, st.dmg * spell.power * (1 + st.healPct / 100), events, i, spell.id);
    else if (spell.type === 'selfHeal') healHero(s, i, st.dmg * spell.power * (1 + st.healPct / 100), events, i, spell.id);
    else if (spell.type === 'taunt') { rt.tauntUntil = enc.time + 6; rt.defBuffUntil = enc.time + 6; }
    return true;
  }
  return false;
}
export function combatTick(s: any, enc: any, dt: number): FightEvent[] {
  const events: FightEvent[] = [];
  if (enc.over) return events;
  enc.time += dt;
  s.clock = (s.clock || 0) + dt;
  // regeneração
  s.heroes.forEach((_h: any, i: number) => {
    if (heroHp(s, i) <= 0) return;
    const st = heroStats(s, i);
    s.heroes[i].hp = Math.min(st.maxHp, s.heroes[i].hp + st.maxHp * 0.015 * dt);
    s.heroes[i].mana = Math.min(st.maxMana, heroMana(s, i) + st.manaRegen * dt);
    enc.heroesRt[i].lunge = Math.max(0, enc.heroesRt[i].lunge - dt * 4);
    enc.heroesRt[i].castFlash = Math.max(0, enc.heroesRt[i].castFlash - dt);
  });
  for (const c of enc.creatures) c.flash = Math.max(0, (c.flash || 0) - dt);
  // heróis: magia primeiro, senão ataque básico
  s.heroes.forEach((h: any, i: number) => {
    if (heroHp(s, i) <= 0) return;
    const rt = enc.heroesRt[i];
    if (tryAutoCast(s, enc, i, events)) return;
    rt.atkTimer -= dt;
    if (rt.atkTimer <= 0) {
      const alive = aliveCreatures(enc);
      if (!alive.length) return;
      const st = heroStats(s, i);
      rt.atkTimer = 1 / st.atkSpeed;
      rt.lunge = 1;
      // foco: criatura com menos HP (finaliza o lure)
      const target = alive.reduce((a: number, b: number) =>
        enc.creatures[a].hp <= enc.creatures[b].hp ? a : b, alive[0]);
      const element = h.voc === 'sorcerer' ? 'fire' : h.voc === 'druid' ? 'ice' : h.voc === 'paladin' ? 'holy' : 'physical';
      damageCreature(s, enc, i, target, st.dmg * 0.8, element, events);
    }
  });
  // criaturas atacam: taunt do Knight segura; senão alvo ponderado
  const knightIdx = s.heroes.findIndex((h: any, i: number) => h.voc === 'knight' && heroHp(s, i) > 0);
  const tauntActive = knightIdx >= 0 && enc.heroesRt[knightIdx].tauntUntil > enc.time;
  enc.creatures.forEach((c: any, ci: number) => {
    if (c.hp <= 0) return;
    c.atkTimer -= dt;
    if (c.atkTimer > 0) return;
    c.atkTimer = 2.0;
    const alive = s.heroes.map((_h: any, i: number) => i).filter((i: number) => heroHp(s, i) > 0);
    if (!alive.length) return;
    let target: number;
    if (tauntActive) target = knightIdx;
    else {
      const weights = alive.map((i: number) =>
        s.heroes[i].voc === 'knight' ? 3 : s.heroes[i].voc === 'paladin' ? 1.6 : 1);
      let r = Math.random() * weights.reduce((a: number, b: number) => a + b, 0);
      target = alive[alive.length - 1];
      for (let k = 0; k < alive.length; k++) { r -= weights[k]; if (r <= 0) { target = alive[k]; break; } }
    }
    const st = heroStats(s, target);
    const defBuff = enc.heroesRt[target].defBuffUntil > enc.time ? 25 : 0;
    const dmg = Math.max(1, Math.floor(c.dmg * (0.85 + Math.random() * 0.3) *
      (1 - Math.min(80, st.defensePct + defBuff) / 100)));
    s.heroes[target].hp -= dmg;
    events.push({ type: 'creatureHit', creature: ci, hero: target, dmg });
    if (s.heroes[target].hp <= 0) events.push({ type: 'heroDown', hero: target, voc: s.heroes[target].voc });
  });
  if (s.heroes.every((_h: any, i: number) => heroHp(s, i) <= 0)) {
    enc.over = true; enc.wipe = true;
    events.push({ type: 'wipe' });
  } else if (!aliveCreatures(enc).length) {
    enc.over = true;
    events.push({ type: 'encounterEnd', kind: enc.kind });
  }
  return events;
}
export function gainXp(s: any, amount: number, events: FightEvent[]) {
  const aff = ecoAffixSums(s);
  amount = Math.floor(amount * (1 + (aff.xpPct || 0) / 100) * (isVip(s) ? 1.5 : 1));
  s.xp += amount;
  while (s.xp >= xpForLevel(s.level)) {
    s.xp -= xpForLevel(s.level); s.level++;
    events.push({ type: 'levelup', level: s.level });
    const slots = heroSlotsUnlocked(s.level);
    if (slots > s.heroes.length) events.push({ type: 'heroSlot', slots });
  }
  return amount;
}
export function killRewards(s: any, creature: any, events: FightEvent[]) {
  const aff = ecoAffixSums(s);
  const goldMult = (1 + (aff.goldPct || 0) / 100 + s.talents.eco * 0.02 +
    bestiaryPoints(s) * 0.005 + preyBonus(s, creature.huntIdx, 'gold'));
  const gold = Math.floor(rndi(creature.goldMin, creature.goldMax) * goldMult);
  s.gold += gold;
  const xp = gainXp(s, creature.xp * (1 + preyBonus(s, creature.huntIdx, 'xp')), events);
  const hunt = C.hunts[creature.huntIdx];
  let material = 0;
  if (creature.kind === 'mob') {
    s.counters.kills++; s.counters.goldHunt += gold;
    if (s.prey && s.prey.huntIdx === creature.huntIdx) s.counters.preyKills++;
    const prevStage = bestiaryStage(s, creature.huntIdx);
    s.bestiary[hunt.id] = (s.bestiary[hunt.id] || 0) + 1;
    const newStage = bestiaryStage(s, creature.huntIdx);
    if (newStage > prevStage) {
      s.counters.bestiaryStages++;
      events.push({ type: 'bestiary', hunt: hunt.name, stage: newStage, points: bestiaryPoints(s) });
      if (creature.huntIdx + 1 < C.hunts.length && huntUnlocked(s, creature.huntIdx + 1))
        events.push({ type: 'huntUnlocked', hunt: C.hunts[creature.huntIdx + 1].name });
    }
    const lootMult = 1 + preyBonus(s, creature.huntIdx, 'loot');
    const dropChance = hunt.material.dropChance * (1 + (aff.dropPct || 0) / 100) * (isVip(s) ? 1.5 : 1) * lootMult;
    if (Math.random() < dropChance) {
      material = rndi(1, 3);
      s.materials[creature.huntIdx] += material; s.counters.materials += material;
    }
    if (Math.random() < 0.06 * (1 + (aff.dropPct || 0) / 100) * lootMult) {
      const item = makeItem(creature.huntIdx);
      s.inventory.push(item);
      events.push({ type: 'itemDrop', item });
    }
  } else {
    // boss / daily
    s.counters.bossWins++; s.bossKills++;
    material = rndi(10, 25);
    s.materials[creature.huntIdx] += material; s.counters.materials += material;
    const item = makeItem(creature.huntIdx, true, creature.kind === 'daily' ? -1 : Math.max(2, rollRarity(creature.huntIdx, true)));
    s.inventory.push(item);
    events.push({ type: 'itemDrop', item, boss: true });
    if (creature.kind === 'boss') s.bossCooldowns[creature.bossIdx] = Date.now() + 20 * 3600 * 1000;
    if (creature.kind === 'daily') s.dailyBossDay = today();
  }
  events.push({ type: 'kill', gold, xp, material, materialName: hunt.material.name, name: creature.name });
}

// ---- Offline (design seção 9): grátis 10h/60%, VIP 24h/100% ----
export function offlineGains(s: any, now = Date.now()): any {
  const elapsedSec = Math.max(0, (now - s.lastSeen) / 1000);
  if (elapsedSec < 120) return null;
  const vip = isVip(s);
  const capSec = (vip ? 24 : 10) * 3600;
  const effSec = Math.min(elapsedSec, capSec);
  const rate = vip ? 1 : 0.6;
  const hunt = C.hunts[s.huntIndex];
  const dps = partyDps(s);
  const killsPerSec = dps / Math.max(1, hunt.creature.hp + dps * 0.25); // lure: respawn diluído
  const kills = Math.floor(killsPerSec * effSec * rate);
  if (kills <= 0) return null;
  const gold = Math.floor(kills * (hunt.creature.goldMin + hunt.creature.goldMax) / 2 *
    (1 + preyBonus(s, s.huntIndex, 'gold') + bestiaryPoints(s) * 0.005));
  const xpRaw = kills * hunt.creature.xp * (1 + preyBonus(s, s.huntIndex, 'xp'));
  const materials = Math.floor(kills * hunt.material.dropChance * 2 * (1 + preyBonus(s, s.huntIndex, 'loot')));
  const events: FightEvent[] = [];
  s.gold += gold; s.materials[s.huntIndex] += materials;
  s.counters.kills += kills; s.counters.goldHunt += gold; s.counters.materials += materials;
  if (s.prey && s.prey.huntIdx === s.huntIndex) s.counters.preyKills += kills;
  const prevStage = bestiaryStage(s, s.huntIndex);
  s.bestiary[hunt.id] = (s.bestiary[hunt.id] || 0) + kills;
  if (bestiaryStage(s, s.huntIndex) > prevStage) s.counters.bestiaryStages++;
  const xp = gainXp(s, xpRaw, events);
  return { seconds: Math.floor(effSec), capped: elapsedSec > capSec, kills, gold, xp, materials, materialName: hunt.material.name, events };
}

// ---- Mercado simulado (local; vira mercado real com backend) ----
// Listagens de "outros jogadores" geradas pela simulação; taxas do design:
// 8% em gold, 5% em Runas. Preço de referência da Runa em gold oscila.
export function runaPriceGold(s: any): number {
  const base = 450 * Math.pow(Math.max(1, s.level) / 10, 1.4);
  return Math.floor(base);
}
export const MATERIAL_UNIT_PRICES = [8, 25, 70, 200, 550, 1400, 3200, 7000, 15000, 32000];
export function genMarketListings(s: any, count = 14): any[] {
  const listings = [];
  for (let i = 0; i < count; i++) {
    const huntIdx = Math.min(9, Math.max(0, s.huntIndex + rndi(-1, 1)));
    const item = makeItem(huntIdx, Math.random() < 0.25);
    item.refine = Math.random() < 0.3 ? rndi(1, 5) : 0;
    const value = itemValue(item);
    const inRunas = Math.random() < 0.3 && value > runaPriceGold(s) * 2;
    const price = inRunas
      ? Math.max(1, Math.round(value / runaPriceGold(s) * rnd(0.85, 1.5)))
      : Math.floor(value * rnd(0.8, 1.6));
    listings.push({ id: uid(), item, price, currency: inRunas ? 'runas' : 'gold', seller: randomSeller(), value });
  }
  // materiais em lote
  for (let i = 0; i < 4; i++) {
    const idx = rndi(0, Math.min(9, s.huntIndex + 1)); const qty = rndi(20, 120);
    const unit = MATERIAL_UNIT_PRICES[idx];
    listings.push({
      id: uid(), materialIdx: idx, qty, price: Math.floor(unit * qty * rnd(0.85, 1.4)),
      currency: 'gold', seller: randomSeller(), value: unit * qty,
    });
  }
  return listings;
}
const SELLERS = ['Mogli', 'Rafa F', 'David Oka', 'Erik Florencio', 'Kauã Nunes', 'Thiago Sete', 'Shibuyaa', 'Odraude', 'VHdantass', 'Patrick Morais'];
function randomSeller(): string { return SELLERS[rndi(0, SELLERS.length - 1)]; }

export function sellToNpc(s: any, itemUid: string): number {
  const idx = s.inventory.findIndex((i: any) => i.uid === itemUid);
  if (idx < 0) return 0;
  const [item] = s.inventory.splice(idx, 1);
  unequipEverywhere(s, itemUid);
  const gold = Math.max(1, Math.floor(itemValue(item) * 0.25));
  s.gold += gold;
  return gold;
}
export function unequipEverywhere(s: any, itemUid: string) {
  for (const eq of Object.values(s.equipment)) {
    for (const slot of Object.keys(eq as any)) if ((eq as any)[slot] === itemUid) delete (eq as any)[slot];
  }
}
export function equipItem(s: any, heroIdx: number, itemUid: string) {
  const item = s.inventory.find((i: any) => i.uid === itemUid);
  if (!item) return;
  unequipEverywhere(s, itemUid);
  s.equipment[heroIdx] = s.equipment[heroIdx] || {};
  s.equipment[heroIdx][item.slot] = itemUid;
}
export function talentPoints(s: any): number {
  return Math.floor(s.level / 2) - s.talentPointsUsed;
}
export function missionProgress(s: any, i: number): number {
  const m = C.missions[i];
  return s.counters[m.counter] || 0;
}
