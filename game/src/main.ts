import {
  C, RARITIES, RARITY_COLORS, SLOTS, SLOT_NAMES, HUNT_SPRITES, HUNT_GROUNDS, MATERIAL_ICONS,
  VOC_SPRITE, ELEMENT_COLORS, IMBUEMENTS, PREY_TYPES, itemIcon, fmt, xpForLevel, newState, migrateState,
  today, isVip, vocation, heroSlotsUnlocked, itemPower, heroStats, heroHp, heroMana, partyDps,
  huntUnlocked, bestiaryStage, bestiaryPoints, createEncounter, combatTick, offlineGains,
  genMarketListings, runaPriceGold, sellToNpc, equipItem, unequipEverywhere, refineCost, tryRefine,
  talentPoints, itemValue, uid, makeItem, missionProgress, preyRerollCost, rollPrey,
  imbueCost, applyImbue, forgeChance, forgeCost, forgeItems,
} from './sim/engine';

const SAVE_KEY = 'runa-idle-save-v1';
let S: any = null;
let atlasImg: HTMLImageElement | null = null;
let atlas: any = {};
let enc: any = null;
let floaters: any[] = [];
let fxActive: any[] = [];
let respawnTimer = 0;
let wipeTimer = 0;
let tab = 'caca';
let marketListings: any[] = [];
let selectedItem: string | null = null;
let imbueItemUid: string | null = null;
let feed: string[] = [];
let lastTick = performance.now();
let saveTimer = 0;
let panelTimer = 0;

const $ = (sel: string) => document.querySelector(sel) as HTMLElement;
const esc = (t: string) => t.replace(/[&<>"]/g, (c: any) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const HERO_POS = [[0.30, 0.72], [0.17, 0.52], [0.13, 0.86], [0.21, 0.34]];
const MOB_POS = [[0.72, 0.64], [0.85, 0.44], [0.64, 0.86], [0.89, 0.80]];

function save() {
  if (!S) return;
  S.lastSeen = Date.now();
  localStorage.setItem(SAVE_KEY, JSON.stringify(S));
}
function load(): any {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? migrateState(JSON.parse(raw)) : null;
  } catch { return null; }
}
function spriteKey(base: string, dir: string, phase: number): string | null {
  for (const p of [phase, 0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    const k = `${base}_${dir}_${p}`;
    if (atlas[k]) return k;
  }
  // fallback: sprite antigo da vocação (atlas anterior ao rebuild)
  const legacy: any = { hero_knight: 'hero_guardiao', hero_paladin: 'hero_cacador', hero_sorcerer: 'hero_arcanista', hero_druid: 'hero_xama' };
  if (legacy[base]) return spriteKey(legacy[base], dir, phase);
  return atlas[`${base}_s_0`] ? `${base}_s_0` : null;
}
function iconHtml(key: string, size = 36): string {
  const r = atlas[key];
  if (!r) {
    const legacy: any = { hero_knight: 'hero_guardiao', hero_paladin: 'hero_cacador', hero_sorcerer: 'hero_arcanista', hero_druid: 'hero_xama' };
    for (const [n, o] of Object.entries(legacy)) if (key.startsWith(n)) return iconHtml(key.replace(n, o as string), size);
    return `<span class="icon-missing" style="width:${size}px;height:${size}px"></span>`;
  }
  const scale = size / Math.max(r[2], r[3]);
  const w = Math.round(r[2] * scale), h = Math.round(r[3] * scale);
  const bgW = Math.round((atlas.__w || 1024) * scale), bgH = Math.round((atlas.__h || 1024) * scale);
  return `<span class="icon" style="width:${w}px;height:${h}px;background-position:-${Math.round(r[0] * scale)}px -${Math.round(r[1] * scale)}px;background-size:${bgW}px ${bgH}px"></span>`;
}
function toast(msg: string, cls = '') {
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + cls; el.innerHTML = msg;
  box.appendChild(el);
  setTimeout(() => el.classList.add('show'), 10);
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, 4200);
  while (box.children.length > 5) box.firstChild?.remove();
}
function pushFeed(html: string) {
  feed.unshift(html);
  feed = feed.slice(0, 8);
}

// ---------- combate ----------
function startEncounter(bossIdx = -1, daily = false) {
  enc = createEncounter(S, bossIdx, daily);
  respawnTimer = 0;
  buildPartyBar();
  renderHeader(); renderPanel();
}
function creaturePos(ci: number): [number, number] {
  if (enc && enc.kind !== 'hunt') return [0.74, 0.76];
  return MOB_POS[ci % MOB_POS.length] as [number, number];
}
function handleEvents(events: any[]) {
  let dirty = false;
  for (const e of events) {
    if (e.type === 'hit') {
      const [x, y] = creaturePos(e.creature);
      floaters.push({ x: x + (Math.random() - 0.5) * 0.05, y: y - 0.24, text: (e.crit ? 'CRIT ' : '') + fmt(e.dmg), color: e.crit ? '#fbbf24' : ELEMENT_COLORS[e.element] || '#fff', t: 0, big: !!e.spell });
    } else if (e.type === 'spell') {
      const [hx, hy] = HERO_POS[e.hero];
      floaters.push({ x: hx, y: hy - 0.30, text: e.name + '!', color: ELEMENT_COLORS[e.element] || '#fff', t: 0, big: true });
      for (const ci of e.targets) {
        const [x, y] = creaturePos(ci);
        fxActive.push({ key: e.fx, t: 0, x, y: y - 0.10 });
      }
    } else if (e.type === 'heal') {
      const [x, y] = HERO_POS[e.target];
      floaters.push({ x, y: y - 0.26, text: '+' + fmt(e.amount), color: '#4ade80', t: 0 });
      fxActive.push({ key: 'fx_17', t: 0, x, y: y - 0.10 });
    } else if (e.type === 'creatureHit') {
      const [x, y] = HERO_POS[e.hero];
      floaters.push({ x, y: y - 0.24, text: '-' + fmt(e.dmg), color: '#f87171', t: 0 });
    } else if (e.type === 'kill') {
      pushFeed(`${iconHtml('item_gold_coin', 18)} <b>${esc(e.name)}</b> · +${fmt(e.gold)} gold · +${fmt(e.xp)} XP${e.material ? ` · +${e.material}x ${esc(e.materialName)}` : ''}`);
      dirty = true;
    } else if (e.type === 'levelup') { toast(`<b>Nível ${e.level}!</b>`, 'good'); pushFeed(`⬆️ <b>Nível ${e.level}!</b>`); dirty = true; }
    else if (e.type === 'heroSlot' && S.heroes.length < e.slots) showHeroChoice();
    else if (e.type === 'bestiary') { toast(`Bestiário de <b>${esc(e.hunt)}</b>: estágio ${e.stage}! (+${(e.points * 0.5).toFixed(1)}% dano/gold)`, 'good'); dirty = true; }
    else if (e.type === 'huntUnlocked') toast(`Nova hunt desbloqueada: <b>${esc(e.hunt)}</b>`, 'good');
    else if (e.type === 'itemDrop') {
      const it = e.item;
      toast(`${iconHtml(itemIcon(it), 28)} Drop: <b style="color:${RARITY_COLORS[it.rarity]}">${esc(it.name)}</b> (${RARITIES[it.rarity]})`, it.rarity >= 3 ? 'good' : '');
      pushFeed(`${iconHtml(itemIcon(it), 18)} Drop <b style="color:${RARITY_COLORS[it.rarity]}">${esc(it.name)}</b> (${RARITIES[it.rarity]})`);
      dirty = true;
    } else if (e.type === 'heroDown') toast(`<b>${vocation(e.voc).name}</b> caiu!`, 'bad');
    else if (e.type === 'wipe') {
      wipeTimer = 6;
      toast('Sua party caiu! Recuperando em alguns segundos...', 'bad');
    } else if (e.type === 'encounterEnd') {
      if (e.kind !== 'hunt') toast('<b>Boss derrotado!</b>', 'good');
      respawnTimer = e.kind === 'hunt' ? 0.8 : 1.4;
      dirty = true;
    }
  }
  if (dirty) { renderHeader(); if (tab === 'caca') renderPanel(); }
}
function combatFrame(dt: number) {
  if (wipeTimer > 0) {
    wipeTimer -= dt;
    if (wipeTimer <= 0) {
      S.heroes.forEach((h: any, i: number) => { h.hp = heroStats(S, i).maxHp; h.mana = heroStats(S, i).maxMana; });
      startEncounter();
      toast('Sua party se recuperou e voltou à caça.');
    }
  } else if (respawnTimer > 0) {
    respawnTimer -= dt;
    if (respawnTimer <= 0) startEncounter();
  } else if (enc && !enc.over) {
    handleEvents(combatTick(S, enc, dt));
  }
  floaters = floaters.filter(f => (f.t += dt) < 1.15);
  fxActive = fxActive.filter(f => (f.t += dt) < 0.5);
}

// ---------- canvas ----------
function drawScene(ctx: CanvasRenderingContext2D, w: number, h: number, now: number) {
  const huntIdx = enc && enc.creatures[0] ? enc.creatures[0].huntIdx : S.huntIndex;
  const groundKey = HUNT_GROUNDS[huntIdx];
  const tile = 64;
  for (let y = 0; y < h; y += tile) {
    for (let x = 0; x < w; x += tile) {
      const hash = Math.abs(((x / tile) * 73856093 ^ (y / tile) * 19349663) % 10);
      const variant = hash < 8 ? 0 : hash < 9 ? 1 : 2;
      const r = atlas[`ground_${groundKey}_${variant}`] || atlas[`ground_${groundKey}_0`];
      if (r && atlasImg) ctx.drawImage(atlasImg, r[0], r[1], r[2], r[3], x, y, tile, tile);
      else { ctx.fillStyle = '#2d4a22'; ctx.fillRect(x, y, tile, tile); }
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(0, 0, w, h);
  const phase = Math.floor(now / 140) % 8 + 1;
  const drawSprite = (key: string | null, cx: number, cy: number, scale: number, flash = false, alpha = 1) => {
    if (!key || !atlasImg) return;
    const r = atlas[key];
    const dw = r[2] * scale, dh = r[3] * scale;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (flash) ctx.filter = 'brightness(2.2)';
    ctx.drawImage(atlasImg, r[0], r[1], r[2], r[3], cx - dw / 2, cy - dh, dw, dh);
    ctx.restore();
  };
  const shadow = (cx: number, cy: number, rw: number) => {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rw * 0.32, 0, 0, Math.PI * 2); ctx.fill();
  };
  const bar = (cx: number, cy: number, frac: number, bw: number, color: string, bh = 7) => {
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(cx - bw / 2, cy, bw, bh);
    ctx.fillStyle = color; ctx.fillRect(cx - bw / 2 + 1, cy + 1, (bw - 2) * Math.max(0, Math.min(1, frac)), bh - 2);
  };
  const label = (text: string, cx: number, cy: number, size = 12, color = '#fff') => {
    ctx.fillStyle = color; ctx.font = `bold ${size}px system-ui`; ctx.textAlign = 'center';
    ctx.shadowColor = '#000'; ctx.shadowBlur = 3;
    ctx.fillText(text, cx, cy);
    ctx.shadowBlur = 0;
  };
  // entidades ordenadas por Y (profundidade)
  const ents: any[] = [];
  S.heroes.forEach((hero: any, i: number) => ents.push({ kind: 'hero', i, y: HERO_POS[i][1] }));
  if (enc) enc.creatures.forEach((c: any, ci: number) => ents.push({ kind: 'mob', i: ci, y: creaturePos(ci)[1] }));
  ents.sort((a, b) => a.y - b.y);
  for (const ent of ents) {
    if (ent.kind === 'hero') {
      const i = ent.i; const hero = S.heroes[i];
      const [fx, fy] = HERO_POS[i];
      const rt = enc?.heroesRt[i];
      const cx = fx * w + (rt?.lunge || 0) * 24, cy = fy * h;
      const st = heroStats(S, i);
      const dead = heroHp(S, i) <= 0;
      shadow(cx, cy, 28);
      if (rt && rt.tauntUntil > enc.time) { // aura do taunt
        ctx.strokeStyle = 'rgba(253,224,71,0.8)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(cx, cy - 4, 34, 12, 0, 0, Math.PI * 2); ctx.stroke();
      }
      drawSprite(spriteKey(VOC_SPRITE[hero.voc], 'e', dead ? 0 : phase), cx, cy, 2.05, (rt?.castFlash || 0) > 0, dead ? 0.35 : 1);
      bar(cx, cy - 100, heroHp(S, i) / st.maxHp, 58, '#4ade80');
      bar(cx, cy - 92, heroMana(S, i) / st.maxMana, 58, '#38bdf8', 5);
      label(vocation(hero.voc).name, cx, cy - 106, 11);
    } else {
      const ci = ent.i; const c = enc.creatures[ci];
      const [fx, fy] = creaturePos(ci);
      const cx = fx * w, cy = fy * h;
      const big = c.kind !== 'mob';
      const dead = c.hp <= 0;
      shadow(cx, cy, big ? 62 : 40);
      drawSprite(spriteKey(c.sprite, 'w', dead ? 0 : phase), cx, cy, big ? 3.3 : 2.35, c.flash > 0, dead ? 0.25 : 1);
      if (!dead) {
        const bw = big ? 150 : 92, top = cy - (big ? 200 : 138);
        bar(cx, top, c.hp / c.maxHp, bw, '#f87171', big ? 9 : 7);
        label(c.name, cx, top - 6, big ? 14 : 11);
        if (big) label(`${fmt(Math.max(0, c.hp))} / ${fmt(c.maxHp)} HP`, cx, top + 22, 12);
      }
    }
  }
  if (wipeTimer > 0) label('Party caída... recuperando', w / 2, h / 2, 20);
  for (const fx of fxActive) {
    const ph = Math.floor(fx.t / 0.08);
    const key = atlas[`${fx.key}_${ph}`] ? `${fx.key}_${ph}` : `${fx.key}_0`;
    drawSprite(key, fx.x * w, fx.y * h + 30, 2.3);
  }
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = 1 - f.t / 1.15;
    ctx.fillStyle = f.color;
    ctx.font = `bold ${f.big ? 19 : 16}px system-ui`;
    ctx.shadowColor = '#000'; ctx.shadowBlur = 4;
    ctx.fillText(f.text, f.x * w, f.y * h - f.t * 44);
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
}
function loop(now: number) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (S) {
    combatFrame(dt);
    const canvas = $('#scene') as HTMLCanvasElement;
    if (canvas && tab === 'caca') {
      const ctx = canvas.getContext('2d')!;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== w * 2) { canvas.width = w * 2; canvas.height = h * 2; }
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.imageSmoothingEnabled = false;
      drawScene(ctx, w, h, now);
      updatePartyBar();
    }
    panelTimer += dt;
    if (panelTimer > 1 && tab === 'bosses') { panelTimer = 0; renderPanel(); }
    saveTimer += dt;
    if (saveTimer > 5) { saveTimer = 0; save(); }
  }
  requestAnimationFrame(loop);
}

// ---------- barra da party (cards com HP/mana/magias) ----------
function buildPartyBar() {
  const bar = $('#party-bar');
  if (!bar || !S) return;
  bar.innerHTML = S.heroes.map((hero: any, i: number) => {
    const v = vocation(hero.voc);
    return `<div class="hero-card" id="hcard-${i}">
      <div class="hc-top">${iconHtml(`${VOC_SPRITE[hero.voc]}_s_0`, 40)}
        <div class="hc-name"><b>${v.name}</b><span class="sub">${v.role}</span></div></div>
      <div class="hc-bar hp"><div id="hp-${i}"></div><span id="hpt-${i}"></span></div>
      <div class="hc-bar mana"><div id="mp-${i}"></div><span id="mpt-${i}"></span></div>
      <div class="hc-spells">${v.spells.map((sp: any) => `
        <div class="spell" id="spell-${i}-${sp.id}" title="${esc(sp.name)} (${esc(sp.words)}) — ${esc(sp.desc)} Mana ${sp.mana}, cooldown ${sp.cooldown}s">
          ${iconHtml(sp.icon, 30)}<div class="spell-cd"></div><span class="spell-mana">${sp.mana}</span>
        </div>`).join('')}</div>
    </div>`;
  }).join('');
}
function updatePartyBar() {
  if (!S || !enc) return;
  S.heroes.forEach((hero: any, i: number) => {
    const st = heroStats(S, i);
    const hpEl = document.getElementById('hp-' + i) as HTMLElement | null;
    if (!hpEl) return;
    hpEl.style.width = Math.max(0, heroHp(S, i) / st.maxHp * 100) + '%';
    (document.getElementById('hpt-' + i) as HTMLElement).textContent = `${fmt(Math.max(0, heroHp(S, i)))}/${fmt(st.maxHp)}`;
    (document.getElementById('mp-' + i) as HTMLElement).style.width = Math.max(0, heroMana(S, i) / st.maxMana * 100) + '%';
    (document.getElementById('mpt-' + i) as HTMLElement).textContent = `${fmt(heroMana(S, i))}/${fmt(st.maxMana)}`;
    document.getElementById('hcard-' + i)?.classList.toggle('dead', heroHp(S, i) <= 0);
    for (const sp of vocation(hero.voc).spells) {
      const el = document.getElementById(`spell-${i}-${sp.id}`) as HTMLElement | null;
      if (!el) continue;
      const remain = Math.max(0, ((hero.cds || {})[sp.id] || 0) - (S.clock || 0));
      const cd = el.querySelector('.spell-cd') as HTMLElement;
      cd.style.height = (remain / sp.cooldown * 100) + '%';
      el.classList.toggle('nomana', heroMana(S, i) < sp.mana);
      el.classList.toggle('ready', remain <= 0 && heroMana(S, i) >= sp.mana);
    }
  });
}

// ---------- interface ----------
function renderHeader() {
  if (!S) return;
  const xpNeed = xpForLevel(S.level);
  $('#header').innerHTML = `
    <div class="hrow">
      <div class="hname">${esc(S.playerName)} <span class="lvl">Nv ${S.level}</span>${isVip(S) ? '<span class="vip">VIP</span>' : ''}</div>
      <div class="hres">
        <span>${iconHtml('item_gold_coin', 20)} ${fmt(S.gold)}</span>
        <span>${iconHtml('item_rune_uh', 20)} ${fmt(S.runas)} Runas</span>
      </div>
    </div>
    <div class="xpbar"><div style="width:${Math.min(100, S.xp / xpNeed * 100)}%"></div><span>${fmt(S.xp)} / ${fmt(xpNeed)} XP</span></div>`;
}
function imbueLabel(it: any): string {
  if (!it.imbue) return '';
  const def = IMBUEMENTS.find(d => d.id === it.imbue.id);
  return def ? ` · <span class="imbue">${def.name} ${'I'.repeat(it.imbue.tier)}</span>` : '';
}
function itemCard(it: any): string {
  const equipped = Object.values(S.equipment).some((eq: any) => Object.values(eq).includes(it.uid));
  return `<div class="item ${selectedItem === it.uid ? 'sel' : ''}" data-act="selItem" data-id="${it.uid}">
    ${iconHtml(itemIcon(it), 40)}
    <div class="item-info">
      <div class="item-name" style="color:${RARITY_COLORS[it.rarity]}">${esc(it.name)}${it.refine ? ' +' + it.refine : ''}</div>
      <div class="item-sub">${RARITIES[it.rarity]} · ${SLOT_NAMES[it.slot]} · Nv ${it.levelReq} · Poder ${fmt(itemPower(it))}${equipped ? ' · <b>equipado</b>' : ''}${imbueLabel(it)}</div>
      ${it.affixes.length ? `<div class="item-aff">${it.affixes.map((a: any) => `${a.name} +${a.pct}%`).join(' · ')}</div>` : ''}
    </div></div>`;
}
function renderPanel() {
  if (!S) return;
  const p = $('#panel');
  document.querySelectorAll('.tabbtn').forEach(b => b.classList.toggle('active', (b as HTMLElement).dataset.tab === tab));
  $('#scene-wrap').style.display = tab === 'caca' ? 'block' : 'none';
  $('#party-bar').style.display = tab === 'caca' ? 'grid' : 'none';
  if (tab === 'caca') {
    const hunt = C.hunts[S.huntIndex];
    const stage = bestiaryStage(S, S.huntIndex);
    const kills = S.bestiary[hunt.id] || 0;
    const nextStage = hunt.bestiaryStages[stage];
    const preyHere = S.prey.huntIdx === S.huntIndex;
    p.innerHTML = `
      <div class="card">
        <h2>${esc(hunt.name)} <span class="sub">Nv recomendado ${hunt.levelReq}${preyHere ? ` · 🎯 Prey +${S.prey.pct}% ${PREY_TYPES[S.prey.type].name}` : ''}</span></h2>
        <p class="flavor">${esc(hunt.flavor)}</p>
        <div class="row"><span>${iconHtml('item_' + MATERIAL_ICONS[S.huntIndex], 24)} ${esc(hunt.material.name)}: <b>${fmt(S.materials[S.huntIndex])}</b></span>
        <span>Bestiário: <b>${fmt(kills)}</b>${nextStage ? ' / ' + fmt(nextStage) : ' (completo)'} ${'★'.repeat(stage)}</span></div>
        <div class="row sub"><span>DPS da party: ~${fmt(partyDps(S))}</span><span>Abates: ${fmt(S.counters.kills)} · Magias: ${fmt(S.counters.spellsCast)}</span></div>
      </div>
      <div class="card"><h2>Registro da caça</h2>
        <div class="feed">${feed.length ? feed.map(f => `<div class="feed-row">${f}</div>`).join('') : '<p class="sub">Os drops e abates aparecem aqui.</p>'}</div>
      </div>`;
  } else if (tab === 'herois') {
    const pts = talentPoints(S);
    p.innerHTML = `<div class="card"><h2>Sua Party <span class="sub">bestiário: ${bestiaryPoints(S)} pts (+${(bestiaryPoints(S) * 0.5).toFixed(1)}% dano/gold)</span></h2>
      ${S.heroes.map((h: any, i: number) => {
        const st = heroStats(S, i); const v = vocation(h.voc);
        return `<div class="hero-row">${iconHtml(`${VOC_SPRITE[h.voc]}_s_0`, 52)}
          <div class="grow"><b>${v.name}</b> <span class="sub">${v.role}</span>
          <div class="sub">HP ${fmt(Math.max(0, heroHp(S, i)))}/${fmt(st.maxHp)} · Mana ${fmt(heroMana(S, i))}/${fmt(st.maxMana)} · Dano ${fmt(st.dmg)} · Vel. ${st.atkSpeed.toFixed(2)}/s · Crit ${st.critChance.toFixed(0)}%${st.lifestealPct ? ` · Roubo vida ${st.lifestealPct}%` : ''}${st.manaleechPct ? ` · Roubo mana ${st.manaleechPct}%` : ''}</div>
          <div class="spell-list">${v.spells.map((sp: any) => `<span class="spell-chip" title="${esc(sp.desc)}">${iconHtml(sp.icon, 20)} <b>${esc(sp.name)}</b> <span class="sub">${sp.mana} mana · ${sp.cooldown}s</span></span>`).join('')}</div>
          </div></div>`;
      }).join('')}
      ${S.heroes.length < heroSlotsUnlocked(S.level) ? '<button class="btn primary" data-act="chooseHero">Escolher novo herói da party!</button>' : ''}
      <p class="sub">Novos heróis nos níveis 10, 25 e 45. Party atual: ${S.heroes.length}/4. As magias são lançadas sozinhas na hora certa.</p></div>
      <div class="card"><h2>Talentos <span class="sub">${pts} ponto(s) disponível(is)</span></h2>
        ${[['dmg', 'Dano +2%'], ['hp', 'Vida +2%'], ['eco', 'Gold +2%']].map(([k, label]) => `
          <div class="row"><span>${label} — nível ${S.talents[k]}</span>
          <button class="btn" data-act="talent" data-id="${k}" ${pts <= 0 ? 'disabled' : ''}>+</button></div>`).join('')}
      </div>`;
  } else if (tab === 'hunts') {
    p.innerHTML = `<div class="card"><h2>Hunts</h2>${C.hunts.map((hunt: any, i: number) => {
      const unlocked = huntUnlocked(S, i);
      const stage = bestiaryStage(S, i);
      return `<div class="hunt-row ${i === S.huntIndex ? 'sel' : ''}">
        ${iconHtml(`${HUNT_SPRITES[i]}_s_0`, 52)}
        <div class="grow"><b>${esc(hunt.name)}</b> <span class="sub">Nv ${hunt.levelReq}${S.prey.huntIdx === i ? ' · 🎯 Prey' : ''}</span>
        <div class="sub">${esc(hunt.creature.name)} · HP ${fmt(hunt.creature.hp)} · ${esc(hunt.material.name)} (${iconHtml('item_' + MATERIAL_ICONS[i], 18)} ${fmt(S.materials[i])})</div>
        <div class="sub">Bestiário ${fmt(S.bestiary[hunt.id] || 0)} abates ${'★'.repeat(stage)}</div></div>
        ${unlocked
          ? `<button class="btn ${i === S.huntIndex ? '' : 'primary'}" data-act="goHunt" data-id="${i}" ${i === S.huntIndex ? 'disabled' : ''}>${i === S.huntIndex ? 'Caçando' : 'Caçar'}</button>`
          : `<span class="sub">🔒 Nv ${hunt.levelReq} + bestiário anterior</span>`}
      </div>`;
    }).join('')}</div>`;
  } else if (tab === 'bosses') {
    if (S.bossChargesDay !== today()) { S.bossCharges = isVip(S) ? 15 : 10; S.bossChargesDay = today(); }
    p.innerHTML = `<div class="card"><h2>Fila de Bosses <span class="sub">${S.bossCharges} carga(s) hoje</span></h2>
      <p class="sub">Loot de boss é o que hunt não dropa: equipamento raro e material em volume. Cooldown de 20h por boss.</p>
      ${C.bosses.map((b: any, i: number) => {
        const cd = (S.bossCooldowns[i] || 0) - Date.now();
        const locked = S.level < b.levelReq;
        return `<div class="hunt-row">${iconHtml(`boss_${i + 1}_s_0`, 56)}
          <div class="grow"><b>${esc(b.name)}</b> <span class="sub">Nv ${b.levelReq}</span>
          <div class="sub">HP ${fmt(b.hp)} · Dano ${fmt(b.dmg)} · Gold ${fmt(b.goldMin)}-${fmt(b.goldMax)}</div>
          <div class="flavor">${esc(b.flavor)}</div></div>
          <button class="btn primary" data-act="fightBoss" data-id="${i}" ${locked || cd > 0 || S.bossCharges <= 0 ? 'disabled' : ''}>
            ${locked ? '🔒 Nv ' + b.levelReq : cd > 0 ? Math.ceil(cd / 3600000) + 'h' : 'Lutar'}</button></div>`;
      }).join('')}
      <div class="hunt-row">${iconHtml('daily_2_s_0', 56)}
        <div class="grow"><b>Guardião Diário do Vale</b> <span class="sub">escala com seu nível</span>
        <div class="sub">Um boss rotativo por dia, recompensa garantida.</div></div>
        <button class="btn primary" data-act="fightDaily" ${S.dailyBossDay === today() ? 'disabled' : ''}>${S.dailyBossDay === today() ? 'Feito hoje' : 'Lutar'}</button></div>
    </div>`;
  } else if (tab === 'mochila') {
    const sel = S.inventory.find((i: any) => i.uid === selectedItem);
    p.innerHTML = `<div class="card"><h2>Mochila <span class="sub">${S.inventory.length} itens</span></h2>
      <div class="row sub">${S.materials.map((m: number, i: number) => `<span title="${esc(C.hunts[i].material.name)}">${iconHtml('item_' + MATERIAL_ICONS[i], 22)} ${fmt(m)}</span>`).join('')}</div>
      ${sel ? itemDetail(sel) : '<p class="sub">Toque num item pra equipar, refinar, imbuir, forjar ou vender.</p>'}
      <div class="item-grid">${[...S.inventory].sort((a, b) => itemPower(b) - itemPower(a)).map((it: any) => itemCard(it)).join('') || '<p class="sub">Nenhum item ainda. Continue caçando!</p>'}</div>
    </div>`;
  } else if (tab === 'mercado') {
    p.innerHTML = `<div class="card"><h2>Mercado <span class="sub">taxa 8% gold · 5% Runas · Runa ≈ ${fmt(runaPriceGold(S))} gold</span></h2>
      <p class="sub">Mercado simulado nesta versão (jogadores de verdade chegam com o servidor). Venda seu excedente, cace flips.</p>
      <button class="btn" data-act="refreshMarket">Atualizar ofertas</button>
      <h3>Ofertas de outros caçadores</h3>
      ${marketListings.map((l: any, i: number) => l.item
        ? `<div class="market-row">${itemCard(l.item)}<div class="price">${iconHtml(l.currency === 'runas' ? 'item_rune_uh' : 'item_gold_coin', 22)} ${fmt(l.price)}<div class="sub">${esc(l.seller)}</div>
           <button class="btn primary" data-act="buyListing" data-id="${i}">Comprar</button></div></div>`
        : `<div class="market-row"><div class="item">${iconHtml('item_' + MATERIAL_ICONS[l.materialIdx], 40)}<div class="item-info">
           <div class="item-name">${esc(C.hunts[l.materialIdx].material.name)} x${l.qty}</div><div class="item-sub">material de refino/imbuement</div></div></div>
           <div class="price">${iconHtml('item_gold_coin', 22)} ${fmt(l.price)}<div class="sub">${esc(l.seller)}</div>
           <button class="btn primary" data-act="buyListing" data-id="${i}">Comprar</button></div></div>`).join('')}
      <h3>Suas listagens</h3>
      ${S.playerListings.length ? S.playerListings.map((l: any) => `<div class="row"><span>${esc(l.item.name)}${l.item.refine ? ' +' + l.item.refine : ''} — ${fmt(l.price)} ${l.currency}</span>
        <button class="btn" data-act="cancelListing" data-id="${l.id}">Cancelar</button></div>`).join('') : '<p class="sub">Nada listado. Selecione um item na Mochila pra listar.</p>'}
    </div>`;
  } else if (tab === 'sistemas') {
    renderSistemas(p);
  } else if (tab === 'mais') {
    const canDaily = S.lastDailyDate !== today();
    p.innerHTML = `
    <div class="card"><h2>Recompensa diária</h2>
      <p class="sub">Dia ${Math.min(30, S.dailyClaimed + 1)} de 30. Falhar um dia não reseta, só atrasa.</p>
      <button class="btn primary" data-act="claimDaily" ${canDaily ? '' : 'disabled'}>${canDaily ? 'Coletar recompensa do dia' : 'Já coletada hoje'}</button></div>
    <div class="card"><h2>Missões</h2>${C.missions.map((m: any, i: number) => {
      const prog = missionProgress(S, i);
      const done = prog >= m.target; const claimed = S.missionsClaimed[i];
      return `<div class="row"><span>${esc(m.text)} <span class="sub">${fmt(Math.min(prog, m.target))}/${fmt(m.target)} · ${fmt(m.rewardGold)} gold</span></span>
        <button class="btn ${done && !claimed ? 'primary' : ''}" data-act="claimMission" data-id="${i}" ${done && !claimed ? '' : 'disabled'}>${claimed ? 'Feita' : 'Coletar'}</button></div>`;
    }).join('')}</div>
    <div class="card"><h2>Loja</h2>
      <div class="row"><span><b>VIP mensal</b> — +50% XP/drop, offline 24h a 100%, +5 cargas de boss, 300 Runas/mês</span><b>R$ 9,90/mês</b></div>
      <div class="row"><span>100 Runas</span><b>R$ 4,90</b></div>
      <div class="row"><span>550 Runas</span><b>R$ 19,90</b></div>
      <div class="row"><span>1.500 Runas</span><b>R$ 49,90</b></div>
      <p class="sub">Pagamento via Pix entra com o servidor. Nesta versão a loja é só a vitrine — nada é cobrado nem fingido.</p>
      <button class="btn" disabled>Assinar VIP (em breve)</button></div>
    <div class="card"><h2>Conta</h2>
      <p class="sub">Progresso salvo neste navegador. Offline: até ${isVip(S) ? '24h a 100%' : '10h a 60%'}.</p>
      <button class="btn danger" data-act="resetSave">Apagar progresso e recomeçar</button></div>`;
  }
}
function renderSistemas(p: HTMLElement) {
  const prey = S.prey;
  const preyHunt = prey.huntIdx >= 0 ? C.hunts[prey.huntIdx] : null;
  const imbueItem = S.inventory.find((i: any) => i.uid === imbueItemUid) ||
    [...S.inventory].sort((a, b) => itemPower(b) - itemPower(a))[0];
  // pares pra forge: mesmo baseId+raridade, 2+ cópias
  const groups: any = {};
  for (const it of S.inventory) {
    const k = it.baseId + '|' + it.rarity;
    (groups[k] = groups[k] || []).push(it);
  }
  const pairs = Object.values(groups).filter((g: any) => g.length >= 2 && g[0].rarity < 5) as any[];
  p.innerHTML = `
  <div class="card"><h2>🎯 Prey</h2>
    <p class="flavor">Escolha uma criatura-alvo: enquanto caçar na hunt dela, o bônus vale. Reroll troca o bônus.</p>
    ${preyHunt ? `<div class="row"><span>Alvo atual: <b>${esc(preyHunt.creature.name)}</b> (${esc(preyHunt.name)})</span>
      <b class="prey-bonus">+${prey.pct}% ${PREY_TYPES[prey.type].name}</b></div>
      <p class="sub">+${prey.pct}% ${PREY_TYPES[prey.type].desc}.</p>`
      : '<p class="sub">Nenhuma Prey ativa. Escolha uma hunt abaixo (primeira rolagem grátis).</p>'}
    <div class="btnrow">${C.hunts.map((hunt: any, i: number) => huntUnlocked(S, i)
      ? `<button class="btn ${prey.huntIdx === i ? 'primary' : ''}" data-act="preyPick" data-id="${i}">${esc(hunt.creature.name)}</button>` : '').join('')}</div>
    ${preyHunt ? `<button class="btn" data-act="preyReroll">Reroll do bônus (${fmt(preyRerollCost(S))} gold)</button>` : ''}
  </div>
  <div class="card"><h2>🔮 Imbuement</h2>
    <p class="flavor">Aplique um bônus permanente num item usando materiais de hunt. Um imbuement por item; aplicar outro substitui.</p>
    ${imbueItem ? `<div class="row"><span>Item: <b style="color:${RARITY_COLORS[imbueItem.rarity]}">${esc(imbueItem.name)}${imbueItem.refine ? ' +' + imbueItem.refine : ''}</b>${imbueLabel(imbueItem)}</span>
      <span class="sub">troque na Mochila (botão Imbuir)</span></div>
    ${IMBUEMENTS.map(def => `<div class="row"><span>${iconHtml(def.icon, 24)} <b>${def.name}</b> <span class="sub">+${def.values[0]}/${def.values[1]}/${def.values[2]}% ${def.desc}</span></span>
      <span class="btnrow">${[1, 2, 3].map(tier => {
        const cost = imbueCost(imbueItem, tier);
        return `<button class="btn" data-act="imbue" data-id="${def.id}|${tier}" title="${fmt(cost.gold)} gold + ${cost.materials}x ${esc(C.hunts[cost.materialIdx].material.name)}">${'I'.repeat(tier)}</button>`;
      }).join('')}</span></div>`).join('')}
    <p class="sub">Custo do tier I: ${fmt(imbueCost(imbueItem, 1).gold)} gold + ${imbueCost(imbueItem, 1).materials}x ${esc(C.hunts[imbueCost(imbueItem, 1).materialIdx].material.name)} (você tem ${fmt(S.materials[imbueCost(imbueItem, 1).materialIdx])}). Tiers II/III custam mais — passe o dedo/mouse pra ver.</p>`
    : '<p class="sub">Sem itens na mochila ainda.</p>'}
  </div>
  <div class="card"><h2>🔥 Forge</h2>
    <p class="flavor">Funda dois itens iguais (mesmo item e raridade) por chance de subir a raridade. Falha consome o segundo item; o primeiro fica intacto.</p>
    ${pairs.length ? pairs.map((g: any) => {
      const a = g[0], b = g[1];
      return `<div class="row"><span>${iconHtml(itemIcon(a), 28)} <b style="color:${RARITY_COLORS[a.rarity]}">${esc(a.name)}</b> (${RARITIES[a.rarity]}) x${g.length}
        <span class="sub">→ ${RARITIES[a.rarity + 1]} · ${Math.round(forgeChance(a, b) * 100)}% · ${fmt(forgeCost(a))} gold</span></span>
        <button class="btn primary" data-act="forge" data-id="${a.uid}|${b.uid}">Forjar</button></div>`;
    }).join('') : '<p class="sub">Nenhum par de itens iguais na mochila. Drops repetidos viram combustível de Forge.</p>'}
  </div>`;
}
function itemDetail(it: any): string {
  const cost = refineCost(it);
  const equippedBy = Object.entries(S.equipment).find(([_i, eq]: any) => Object.values(eq).includes(it.uid));
  return `<div class="detail">
    <div class="row"><b style="color:${RARITY_COLORS[it.rarity]}">${esc(it.name)}${it.refine ? ' +' + it.refine : ''}</b>
    <span class="sub">valor ~${fmt(itemValue(it))} gold${imbueLabel(it)}</span></div>
    <div class="btnrow">
      ${S.heroes.map((h: any, i: number) => `<button class="btn" data-act="equip" data-id="${i}">Equipar: ${vocation(h.voc).name}</button>`).join('')}
      ${equippedBy ? `<button class="btn" data-act="unequip">Desequipar</button>` : ''}
      <button class="btn" data-act="goImbue">🔮 Imbuir</button>
    </div>
    <div class="row"><span>Refinar para +${it.refine + 1}: ${fmt(cost.gold)} gold + ${cost.materials}x ${esc(C.hunts[cost.materialIdx].material.name)} (${Math.round(cost.chance * 100)}%, sem quebra)</span>
      <button class="btn primary" data-act="refine" ${it.refine >= 10 ? 'disabled' : ''}>Refinar</button></div>
    <div class="btnrow">
      <button class="btn" data-act="sellNpc">Vender ao NPC (${fmt(itemValue(it) * 0.25)} gold)</button>
      <button class="btn" data-act="listGold">Listar por gold</button>
      <button class="btn" data-act="listRunas">Listar por Runas</button>
    </div></div>`;
}

// ---------- modais ----------
function showModal(html: string) {
  $('#modal').innerHTML = `<div class="modal-box">${html}</div>`;
  $('#modal').style.display = 'flex';
}
function hideModal() { $('#modal').style.display = 'none'; $('#modal').innerHTML = ''; }
function vocCard(v: any, act: string): string {
  return `<button class="voc-card" data-act="${act}" data-id="${v.id}">
    ${iconHtml(`${VOC_SPRITE[v.id]}_s_0`, 64)}
    <b>${v.name}</b><span class="sub">${v.role}</span><span class="sub">${esc(v.flavor)}</span>
    <span class="sub">${v.spells.map((sp: any) => esc(sp.name)).join(' · ')}</span>
  </button>`;
}
function showStart() {
  showModal(`<h1 class="logo">RUNA IDLE</h1>
    <p>Um vale onde runas antigas despertaram as criaturas. Monte sua party de Knight, Paladin, Druid e Sorcerer, cace em lure, lance magias, refine, domine o mercado.</p>
    <label>Nome do caçador<input id="start-name" maxlength="20" placeholder="Seu nome"></label>
    <p class="sub">Escolha sua primeira vocação:</p>
    <div class="voc-grid">${C.vocations.map((v: any) => vocCard(v, 'startGame')).join('')}</div>`);
}
function showHeroChoice() {
  showModal(`<h2>Novo herói na party!</h2><p>Escolha a vocação do herói ${S.heroes.length + 1}:</p>
    <div class="voc-grid">${C.vocations.map((v: any) => vocCard(v, 'addHero')).join('')}</div>`);
}
function showOffline(g: any) {
  const hrs = Math.floor(g.seconds / 3600), mins = Math.floor((g.seconds % 3600) / 60);
  showModal(`<h2>Enquanto você estava fora...</h2>
    <p>Sua party caçou por <b>${hrs}h ${mins}min</b>${g.capped ? ' (teto offline atingido)' : ''}:</p>
    <ul class="offline-list">
      <li>${fmt(g.kills)} criaturas derrotadas</li>
      <li>${iconHtml('item_gold_coin', 22)} ${fmt(g.gold)} gold</li>
      <li>${fmt(g.xp)} XP</li>
      <li>${fmt(g.materials)}x ${esc(g.materialName)}</li>
    </ul>
    <button class="btn primary big" data-act="closeModal">Coletar e caçar</button>`);
  handleEvents(g.events || []);
}

// ---------- ações ----------
document.addEventListener('click', (ev) => {
  const el = (ev.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
  const tabBtn = (ev.target as HTMLElement).closest('.tabbtn') as HTMLElement | null;
  if (tabBtn) { tab = tabBtn.dataset.tab!; renderPanel(); return; }
  if (!el) return;
  const act = el.dataset.act; const id = el.dataset.id;
  if (act === 'startGame') {
    const name = ($('#start-name') as HTMLInputElement)?.value.trim() || 'Caçador';
    S = newState(name, id!);
    hideModal(); startEncounter(); renderHeader(); renderPanel(); save();
    toast('Você caça sozinho. Volte quando quiser.');
    return;
  }
  if (!S) return;
  switch (act) {
    case 'closeModal': hideModal(); if (S.heroes.length < heroSlotsUnlocked(S.level)) showHeroChoice(); break;
    case 'chooseHero': showHeroChoice(); break;
    case 'addHero':
      S.heroes.push({ voc: id, hp: null, mana: null });
      hideModal(); startEncounter(); toast(`<b>${vocation(id!).name}</b> entrou pra party!`, 'good');
      break;
    case 'talent':
      if (talentPoints(S) > 0) { S.talents[id!]++; S.talentPointsUsed++; }
      break;
    case 'goHunt':
      S.huntIndex = +id!; tab = 'caca'; startEncounter();
      toast(`Caçando em <b>${esc(C.hunts[S.huntIndex].name)}</b>`);
      break;
    case 'fightBoss': {
      const i = +id!;
      if (S.bossCharges <= 0) { toast('Sem cargas de boss hoje.', 'bad'); break; }
      S.bossCharges--; tab = 'caca'; startEncounter(i);
      toast(`Boss: <b>${esc(C.bosses[i].name)}</b>`);
      break;
    }
    case 'fightDaily': tab = 'caca'; startEncounter(-1, true); break;
    case 'selItem': selectedItem = selectedItem === id ? null : id!; break;
    case 'equip': if (selectedItem) { equipItem(S, +id!, selectedItem); toast('Equipado!'); } break;
    case 'unequip': if (selectedItem) unequipEverywhere(S, selectedItem); break;
    case 'goImbue': imbueItemUid = selectedItem; tab = 'sistemas'; break;
    case 'refine': {
      if (!selectedItem) break;
      const r = tryRefine(S, selectedItem);
      toast(r.msg, r.success ? 'good' : r.ok ? '' : 'bad');
      break;
    }
    case 'sellNpc': {
      if (!selectedItem) break;
      const gold = sellToNpc(S, selectedItem); selectedItem = null;
      toast(`Vendido por ${fmt(gold)} gold.`);
      break;
    }
    case 'listGold': case 'listRunas': {
      const it = S.inventory.find((i: any) => i.uid === selectedItem);
      if (!it) break;
      const currency = act === 'listRunas' ? 'runas' : 'gold';
      const suggested = currency === 'runas' ? Math.max(1, Math.round(itemValue(it) / runaPriceGold(S))) : itemValue(it);
      const input = prompt(`Preço em ${currency} (referência: ${fmt(suggested)}). Taxa de venda: ${currency === 'runas' ? '5%' : '8%'}.`, '' + suggested);
      if (input == null) break;
      const price = Math.max(1, Math.floor(+input || suggested));
      S.inventory = S.inventory.filter((i: any) => i.uid !== it.uid);
      unequipEverywhere(S, it.uid);
      S.playerListings.push({ id: uid(), item: it, price, currency, listedAt: Date.now() });
      if (currency === 'runas') S.counters.runaListings++;
      selectedItem = null;
      toast('Item listado no mercado!');
      break;
    }
    case 'cancelListing': {
      const idx = S.playerListings.findIndex((l: any) => l.id === id);
      if (idx >= 0) { S.inventory.push(S.playerListings[idx].item); S.playerListings.splice(idx, 1); }
      break;
    }
    case 'refreshMarket': marketListings = genMarketListings(S); break;
    case 'buyListing': {
      const l = marketListings[+id!];
      if (!l) break;
      if (l.currency === 'runas' ? S.runas < l.price : S.gold < l.price) { toast('Saldo insuficiente.', 'bad'); break; }
      if (l.currency === 'runas') S.runas -= l.price; else S.gold -= l.price;
      if (l.item) S.inventory.push(l.item);
      else S.materials[l.materialIdx] += l.qty;
      S.counters.marketBuys++;
      marketListings.splice(+id!, 1);
      toast('Compra feita!', 'good');
      break;
    }
    case 'preyPick': {
      const free = S.prey.huntIdx < 0;
      const r = rollPrey(S, +id!, free);
      toast(r.ok ? `🎯 Prey: <b>${esc(C.hunts[S.prey.huntIdx].creature.name)}</b> +${S.prey.pct}% ${PREY_TYPES[S.prey.type].name}` : r.msg, r.ok ? 'good' : 'bad');
      break;
    }
    case 'preyReroll': {
      const r = rollPrey(S, S.prey.huntIdx, false);
      toast(r.ok ? `🎯 Novo bônus: +${S.prey.pct}% ${PREY_TYPES[S.prey.type].name}` : r.msg, r.ok ? 'good' : 'bad');
      break;
    }
    case 'imbue': {
      const [imbueId, tier] = id!.split('|');
      const item = S.inventory.find((i: any) => i.uid === imbueItemUid) ||
        [...S.inventory].sort((a, b) => itemPower(b) - itemPower(a))[0];
      if (!item) break;
      const r = applyImbue(S, item.uid, imbueId, +tier);
      toast(r.msg, r.ok ? 'good' : 'bad');
      break;
    }
    case 'forge': {
      const [a, b] = id!.split('|');
      const r = forgeItems(S, a, b);
      toast(r.msg, r.success ? 'good' : r.ok ? '' : 'bad');
      break;
    }
    case 'claimDaily': {
      if (S.lastDailyDate === today()) break;
      const day = Math.min(30, S.dailyClaimed + 1);
      const reward = C.dailyRewards[day - 1];
      if (reward.type === 'gold') S.gold += reward.amount;
      else if (reward.type === 'runas') S.runas += reward.amount;
      else if (reward.type === 'material') S.materials[S.huntIndex] += reward.amount;
      else if (reward.type === 'item') {
        const it = makeItem(S.huntIndex, true, 3); // dia 30: item Épico
        S.inventory.push(it);
        toast(`Item Épico: <b style="color:${RARITY_COLORS[3]}">${esc(it.name)}</b>`, 'good');
      }
      S.dailyClaimed = day >= 30 ? 0 : day;
      S.lastDailyDate = today();
      toast(`Recompensa do dia ${day} coletada!`, 'good');
      break;
    }
    case 'claimMission': {
      const i = +id!; const m = C.missions[i];
      if (missionProgress(S, i) >= m.target && !S.missionsClaimed[i]) {
        S.missionsClaimed[i] = true; S.gold += m.rewardGold;
        toast(`Missão completa: +${fmt(m.rewardGold)} gold`, 'good');
      }
      break;
    }
    case 'resetSave':
      if (confirm('Apagar todo o progresso e recomeçar?')) {
        localStorage.removeItem(SAVE_KEY); location.reload();
      }
      break;
  }
  renderHeader(); renderPanel(); save();
});

// vendas das listagens do jogador (simulação): chance por minuto conforme preço
setInterval(() => {
  if (!S || !S.playerListings.length) return;
  for (const l of [...S.playerListings]) {
    const value = l.currency === 'runas' ? itemValue(l.item) / runaPriceGold(S) : itemValue(l.item);
    const ratio = l.price / Math.max(1, value);
    const chance = ratio <= 0.9 ? 0.5 : ratio <= 1.1 ? 0.3 : ratio <= 1.4 ? 0.12 : 0.03;
    if (Math.random() < chance) {
      const fee = l.currency === 'runas' ? 0.05 : 0.08;
      const net = Math.floor(l.price * (1 - fee));
      if (l.currency === 'runas') S.runas += net; else S.gold += net;
      S.playerListings = S.playerListings.filter((x: any) => x.id !== l.id);
      S.counters.marketSells++;
      toast(`Vendeu <b>${esc(l.item.name)}</b> por ${fmt(net)} ${l.currency} (taxa ${fee * 100}%)`, 'good');
      renderHeader(); if (tab === 'mercado') renderPanel(); save();
    }
  }
}, 20000);

// ---------- boot ----------
function demoState(): any {
  const s = newState('Mogli', 'knight');
  s.level = 85; s.gold = 850000; s.runas = 120;
  s.heroes = ['knight', 'paladin', 'druid', 'sorcerer'].map(voc => ({ voc, hp: null, mana: null }));
  s.huntIndex = 6;
  s.materials = [400, 300, 220, 160, 120, 90, 60, 25, 10, 4];
  for (let i = 0; i < 5; i++) s.bestiary[C.hunts[i].id] = C.hunts[i].bestiaryStages[2];
  s.bestiary[C.hunts[5].id] = 1500; s.bestiary[C.hunts[6].id] = 220;
  for (let h = 0; h < 4; h++) {
    for (const slot of SLOTS) {
      const base = C.items.find((it: any) => it.slot === slot && it.levelReq === 65);
      const item = { uid: uid(), baseId: base.id, name: base.name, slot, levelReq: 65, basePower: base.basePower, rarity: 3, affixes: [{ stat: 'dmgPct', name: 'Voraz', pct: 8 }], refine: 4, imbue: null };
      s.inventory.push(item);
      s.equipment[h] = s.equipment[h] || {};
      s.equipment[h][slot] = item.uid;
    }
  }
  s.prey = { huntIdx: 6, type: 'xp', pct: 32, rerolls: 1 };
  return s;
}
async function boot() {
  const injected = (window as any).__ATLAS_JSON__;
  const [manifest] = await Promise.all([
    injected ? Promise.resolve(injected) : fetch('assets/atlas.json').then(r => r.json()),
    new Promise<void>((resolve) => {
      atlasImg = new Image();
      atlasImg.onload = () => resolve();
      atlasImg.onerror = () => resolve();
      atlasImg.src = (window as any).__ATLAS_DATA_URI__ || 'assets/atlas.png';
    }),
  ]);
  atlas = manifest;
  atlas.__w = atlasImg?.naturalWidth || 1024;
  atlas.__h = atlasImg?.naturalHeight || 1024;
  if ((window as any).__ATLAS_DATA_URI__)
    document.documentElement.style.setProperty('--atlas', `url(${(window as any).__ATLAS_DATA_URI__})`);
  const tabMatch = location.hash.match(/tab=(\w+)/);
  if (tabMatch) tab = tabMatch[1];
  S = load();
  if (!S && /[?#]demo/.test(location.href)) S = demoState();
  marketListings = S ? genMarketListings(S) : [];
  if (!S) {
    showStart();
  } else {
    const gains = offlineGains(S);
    startEncounter(); renderHeader(); renderPanel();
    if (gains) showOffline(gains);
    else if (S.heroes.length < heroSlotsUnlocked(S.level)) showHeroChoice();
  }
  requestAnimationFrame(loop);
}
boot();
