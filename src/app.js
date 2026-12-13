/* ---------- what counts, read from the save ---------- */
function contextOf(save) {
  const pd = save.playerData || {};
  const sd = save.sceneData || {};
  const bools = sd.persistentBoolItems || [];
  const grubRooms = pd.scenesGrubRescued || [];
  const c = {
    pd,
    num: n => Number(pd[n]) || 0,
    flag: n => pd[n] === true,
    door: n => !!(pd[n] && pd[n].completed),
    scene: (scene, id) => {
      const re = new RegExp('^' + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( \\(\\d+\\))?$');
      return bools.some(e => e.sceneName === scene && e.activated === true && re.test(e.id));
    },
    scenere: (scene, re) => bools.some(e => e.sceneName === scene && e.activated === true && new RegExp(re).test(e.id)),
    grub: (room, nth) => grubRooms.filter(r => r === room).length >= nth,
  };
  c.finished = c.flag('killedHollowKnight') || c.flag('killedFinalBoss') || c.door('bossDoorStateTier5');
  // A check is a small array: ['flag', name] | ['min', field, n] | ['door', field] | ['scene', room, id]
  // | ['scenere', room, regex] | ['grub', room, nth] | ['any' / 'all', check, check...] | ['siblings'] | ['flower']
  c.check = chk => {
    if (!chk) return null;
    const [k, a, b] = chk;
    if (k === 'flag') return c.flag(a);
    if (k === 'min') return c.num(a) >= b;
    if (k === 'door') return c.door(a);
    if (k === 'scene') return c.scene(a, b);
    if (k === 'scenere') return c.scenere(a, b);
    if (k === 'grub') return c.grub(a, b);
    // The save keeps no record of which ending played: Sealed Siblings is possible once the Hollow Knight
    // is beaten while holding Void Heart, Delicate Flower once the flower went to the Godseeker before Pantheon 5.
    if (k === 'siblings') return c.flag('killedHollowKnight') && c.num('royalCharmState') >= 4 ? null : false;
    if (k === 'flower') return c.door('bossDoorStateTier5') && c.flag('givenGodseekerFlower') ? null : false;
    if (k === 'any') { const r = chk.slice(1).map(c.check); return r.includes(true) ? true : r.includes(null) ? null : false; }
    if (k === 'all') { const r = chk.slice(1).map(c.check); return r.includes(false) ? false : r.includes(null) ? null : true; }
    return null;
  };
  return c;
}

// Pale Ore already spent on nail upgrades 2-4 (1 + 2 + 3).
const ORE_SPENT = [0, 0, 1, 3, 6];

const CATS = [
  { id: 'equipment', title: 'Equipment', unit: 'items', max: 7, pctMax: 14, fromItems: true,
    note: 'Movement abilities and King’s Brand. Each one is 2%.' },
  { id: 'spells', title: 'Spells', unit: 'spells', max: 6, pctMax: 6, fromItems: true,
    note: 'Each spell and each upgrade is 1%.' },
  { id: 'arts', title: 'Nail Arts', unit: 'arts', max: 3, pctMax: 3, fromItems: true },
  { id: 'dream', title: 'Dream Nail & Seer', unit: 'items', max: 3, pctMax: 3, fromItems: true,
    note: 'The Dream Nail, its Awoken upgrade (1800 Essence) and the Seer’s ascension (2400 Essence) are 1% each.' },
  { id: 'charms', title: 'Charms', unit: 'charms', max: 40, pctMax: 40, fromItems: true,
    note: 'Each charm is 1%. Kingsoul counts once both White Fragments are joined; Void Heart keeps it. Grimmchild or Carefree Melody count as one.' },
  { id: 'masks', title: 'Mask Shards', unit: 'shards', max: 16, pctMax: 4,
    count: c => Math.max(0, c.num('maxHealthBase') - 5) * 4 + c.num('heartPieces'),
    pct: c => Math.max(0, c.num('maxHealthBase') - 5),
    note: 'Four shards make one new mask. Only whole masks count, 1% each, so 16 shards = 4%.' },
  { id: 'vessels', title: 'Vessel Fragments', unit: 'fragments', max: 9, pctMax: 3,
    count: c => Math.floor(c.num('MPReserveMax') / 33) * 3 + c.num('vesselFragments'),
    pct: c => Math.min(3, Math.floor(c.num('MPReserveMax') / 33)),
    note: 'Three fragments make one Soul Vessel. Each whole vessel is 1%, so 9 fragments = 3%.' },
  { id: 'nail', title: 'Nail Upgrades', unit: 'upgrades', max: 4, pctMax: 4,
    count: c => c.num('nailSmithUpgrades'), pct: c => c.num('nailSmithUpgrades'),
    note: 'From the Nailsmith in City of Tears: 250 geo; 800 geo + 1 Pale Ore; 2000 geo + 2 Pale Ore; 4000 geo + 3 Pale Ore.' },
  { id: 'ore', title: 'Pale Ore', unit: 'ore', max: 6, pctMax: 0, helper: true,
    count: c => c.num('ore') + ORE_SPENT[Math.min(4, c.num('nailSmithUpgrades'))], pct: () => 0,
    note: 'Pale Ore does not count by itself. You need all six for the Pure Nail.' },
  { id: 'bosses', title: 'Bosses', unit: 'bosses', max: 15, pctMax: 15, fromItems: true,
    note: 'Each of these is 1%. In Steel Soul a death in these fights ends the run, so the tags matter.' },
  { id: 'dreamers', title: 'Dreamers', unit: 'dreamers', max: 3, pctMax: 3, fromItems: true,
    note: 'Each Dreamer is 1%. All three open the Black Egg Temple for the final fight.' },
  { id: 'warriors', title: 'Warrior Dreams', unit: 'warriors', max: 7, pctMax: 7, fromItems: true,
    note: 'Dream fights against the seven fallen warriors, 1% each. Dying in a dream does not end a Steel Soul save.' },
  { id: 'colosseum', title: 'Colosseum of Fools', unit: 'trials', max: 3, pctMax: 3, fromItems: true,
    note: 'Each trial is 1%. These are real fights: a death here ends a Steel Soul run.' },
  { id: 'grimm', title: 'Grimm Troupe', unit: 'steps', max: 2, pctMax: 2, fromItems: true,
    note: 'Troupe Master Grimm is 1%. Nightmare King Grimm or banishing the troupe with Brumm is the other 1%.' },
  { id: 'godhome', title: 'Godhome', unit: 'items', max: 5, pctMax: 5, fromItems: true,
    note: 'The Godtuner and Pantheons 1 to 4 are 1% each. Godhome fights are dreams, so a death there is safe.' },
  { id: 'grubs', title: 'Grubs', unit: 'grubs', max: 46, pctMax: 0, helper: true,
    count: c => c.num('grubsCollected'), pct: () => 0,
    note: 'Grubs do not count by themselves, but the Grubfather gives Grubsong (10), a Mask Shard (5), Pale Ore (31) and Grubberfly’s Elegy (all 46).' },
];
const MAX_PCT = CATS.reduce((s, k) => s + k.pctMax, 0);   // 112

// Stable key per item, used to look up its guide (GUIDES) and links (LINKS).
function itemKey(cat, it) { return `${cat}:${it.id}`; }
function withLinks(cat, it) {
  const key = itemKey(cat, it);
  const l = (typeof LINKS !== 'undefined' && LINKS[key]) || {};
  const g = (typeof GUIDES !== 'undefined' && GUIDES[key]) || null;
  return {
    ...it, key, cat, wiki: l.wiki || null, map: l.map || null, guide: g,
    area: it.area || (g && g.area) || '', how: it.how || (g && g.how) || '',
    warn: g && g.risk && !g.safe ? g.risk : null, risk: !!(g && g.risk && !g.safe), safe: !!(g && g.safe),
    missable: (g && g.missable) || null,
  };
}

// What each "needs" code in a guide means, and how to read it from the save.
const NEEDS = {
  mothwing_cloak: { label: 'Mothwing Cloak', chk: ['flag', 'hasDash'] },
  mantis_claw: { label: 'Mantis Claw', chk: ['flag', 'hasWalljump'] },
  crystal_heart: { label: 'Crystal Heart', chk: ['flag', 'hasSuperDash'] },
  monarch_wings: { label: 'Monarch Wings', chk: ['flag', 'hasDoubleJump'] },
  ismas_tear: { label: 'Isma’s Tear', chk: ['flag', 'hasAcidArmour'] },
  shade_cloak: { label: 'Shade Cloak', chk: ['flag', 'hasShadowDash'] },
  kings_brand: { label: 'King’s Brand', chk: ['flag', 'hasKingsBrand'] },
  dream_nail: { label: 'Dream Nail', chk: ['flag', 'hasDreamNail'] },
  vengeful_spirit: { label: 'Vengeful Spirit', chk: ['min', 'fireballLevel', 1] },
  desolate_dive: { label: 'Desolate Dive', chk: ['min', 'quakeLevel', 1] },
  howling_wraiths: { label: 'Howling Wraiths', chk: ['min', 'screamLevel', 1] },
  lumafly_lantern: { label: 'Lumafly Lantern', chk: ['flag', 'hasLantern'] },
  shopkeepers_key: { label: 'Shopkeeper’s Key', chk: ['flag', 'hasSlykey'] },
  elegant_key: { label: 'Elegant Key', chk: ['flag', 'hasWhiteKey'] },
  love_key: { label: 'Love Key', chk: ['flag', 'hasLoveKey'] },
  tram_pass: { label: 'Tram Pass', chk: ['flag', 'hasTramPass'] },
  city_crest: { label: 'City Crest', chk: ['flag', 'hasCityKey'] },
  dreamers: { label: 'all three Dreamers', chk: ['all', ['flag', 'monomonDefeated'], ['flag', 'lurienDefeated'], ['flag', 'hegemolDefeated']] },
  godtuner: { label: 'Godtuner', chk: ['flag', 'hasGodfinder'] },
};
// Which item gives each need, so "what to focus on" can point at it.
const NEED_SOURCE = {
  mothwing_cloak: 'equipment:dash', mantis_claw: 'equipment:walljump', crystal_heart: 'equipment:superdash',
  monarch_wings: 'equipment:doublejump', ismas_tear: 'equipment:acid', shade_cloak: 'equipment:shadowdash',
  kings_brand: 'equipment:kingsbrand', dream_nail: 'dream:dreamnail', vengeful_spirit: 'spells:vs',
  desolate_dive: 'spells:dive', howling_wraiths: 'spells:wraiths', godtuner: 'godhome:godtuner',
};
const PREREQ = {
  'colosseum:silver': 'colosseum:bronze', 'colosseum:gold': 'colosseum:silver', 'grimm:nkg': 'grimm:grimm',
  'spells:ss': 'spells:vs', 'spells:ddark': 'spells:dive', 'spells:shriek': 'spells:wraiths',
  'dream:awoken': 'dream:dreamnail', 'dream:ascension': 'dream:awoken',
  'nail:n2': 'nail:n1', 'nail:n3': 'nail:n2', 'nail:n4': 'nail:n3',
  'masks:sly2': 'masks:sly1', 'masks:sly3': 'masks:sly2', 'masks:sly4': 'masks:sly3', 'vessels:sly2': 'vessels:sly1',
  'godhome:p2': 'godhome:p1', 'godhome:p3': 'godhome:p2', 'godhome:p4': 'godhome:p3',
};
let ITEM_NAMES = {};
const needLabel = n => n.startsWith('item:') ? (ITEM_NAMES[n.slice(5)] || n.slice(5)) : NEEDS[n].label;
function withGate(c, it) {
  const g = it.guide;
  const needs = [...((g && g.needs) || [])];
  const missing = needs.filter(n => NEEDS[n] && c.check(NEEDS[n].chk) !== true);
  return { ...it, needs, missingNeeds: missing, ready: it.status !== true && missing.length === 0 };
}

function evaluate(save) {
  const c = contextOf(save);
  const cats = CATS.map(def => {
    const items = (DATA[def.id] || []).map(it => ({ ...withLinks(def.id, it), status: c.check(it.chk) }));
    const doneW = items.filter(i => i.status === true).reduce((s, i) => s + (i.w || 1), 0);
    const count = def.fromItems ? items.filter(i => i.status === true).length : def.count(c);
    const pct = def.fromItems ? doneW : def.pct(c);
    const full = count >= def.max;
    if (full) items.forEach(i => { if (i.status !== true) i.status = true; });
    // sequential upgrades (nail): the first N are done
    if (def.id === 'nail') items.forEach(i => { i.status = i.seq <= count; });
    return { ...def, items: items.map(i => withGate(c, i)), count, pct, full };
  });
  // Steps that come in order: the later one stays locked until the earlier one is done.
  const byKey = new Map(cats.flatMap(k => k.items).map(i => [i.key, i]));
  ITEM_NAMES = Object.fromEntries([...byKey].map(([k, i]) => [k, k.includes(':sly') ? `the cheaper ${i.name} from Sly` : i.name]));
  for (const [key, pre] of Object.entries(PREREQ)) {
    const it = byKey.get(key), p = byKey.get(pre);
    if (!it || !p || p.status === true || it.status === true) continue;
    it.missingNeeds = [...it.missingNeeds, 'item:' + pre];
    it.ready = false;
  }
  const total = cats.reduce((s, k) => s + k.pct, 0);
  // Hunter's Journal: the game's own list (JournalList in resources.assets). An entry is recorded at the first kill
  // (killed<Name>) and its notes open when kills<Name>, which starts at the entry's count, reaches 0.
  const journal = (typeof JOURNAL !== 'undefined' ? JOURNAL : []).filter(r => !r.item && r.pd !== 'BindingSeal').map((r, i) => {
    const got = c.flag(r.killedField), left = Math.max(0, c.num(r.killsField));
    return { key: 'journal:' + r.key, cat: 'journal', n: i + 1, name: r.name, need: r.kills, kills: got ? Math.max(0, r.kills - left) : 0,
      recorded: got, status: got && left <= 0, ghost: !!r.ghost, grimm: !!r.grimm, killedField: r.killedField, img: r.img || '',
      places: r.places || [], more: r.more || 0, area: (r.places || []).join(', '), spots: r.spots || [], spotsMore: r.spotsMore || 0 };
  });
  const endings = ENDINGS.map(e => ({ ...withLinks('endings', e), status: c.check(e.chk) }));
  const route = (typeof ROUTE !== 'undefined' ? ROUTE : []).map(r => ({ ...r, status: c.check(r.done) === true }));
  return {
    c, cats, total, endings, route, journal, hunterMark: c.flag('killedHunterMark'), finished: c.finished,
    stored: Number(c.pd.completionPercentage) || 0,
    perm: c.num('permadeathMode'),
    hours: c.num('playTime') / 3600,
    version: c.pd.version || '',
    profile: c.pd.profileID,
    essence: c.num('dreamOrbs'),
  };
}

/* ---------- page ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const state = { maps: new Set(), mapView: new Map(), mapBig: null, slots: [], active: -1, filter: 'missing', q: '', sample: true, timer: 0, open: new Set(),
  shut: new Set(),
  record: null, achPrev: {}, fresh: new Set() };
try { state.jsort = localStorage.getItem('hkshk-jsort') || 'order'; } catch (e) { state.jsort = 'order'; }
try { const f = localStorage.getItem('hkshk-filter'); if (f === 'all' || f === 'missing') state.filter = f; } catch (e) {}

function slotLabel(s) {
  const m = s.model;
  const mode = m.perm === 1 ? 'Steel Soul' : m.perm === 2 ? 'Steel Soul (shattered)' : 'Normal';
  return `${s.label} · ${mode} · ${Math.round(m.total)}%`;
}

/* ---------- achievements ---------- */
// Status of each achievement: "unlocked" (in the game's record, shared.dat), "earned" (done on this save),
// "locked", or "unknown" (the save alone can't tell and no shared.dat is open).
function evalAchievements(m, record) {
  const c = m.c, cat = id => m.cats.find(k => k.id === id);
  const charms = cat('charms').count, shards = cat('masks').count, frags = cat('vessels').count;
  const grubs = c.num('grubsCollected'), fin = m.finished, pct = Math.round(m.total);
  const maps = ['mapCrossroads', 'mapGreenpath', 'mapFogCanyon', 'mapRoyalGardens', 'mapFungalWastes', 'mapCity',
    'mapWaterways', 'mapMines', 'mapDeepnest', 'mapCliffs', 'mapOutskirts', 'mapRestingGrounds', 'mapAbyss'].filter(f => c.flag(f)).length;
  const R = (done, prog) => ({ done, prog: prog || null });
  const F = f => R(c.flag(f)), D = n => R(c.door('bossDoorStateTier' + n));
  // Play time now is an upper bound on play time at the ending, so "under N hours" is only sure while still under.
  const timed = (hrs, need) => R(!fin || !need ? false : m.hours < hrs ? true : null, `${m.hours.toFixed(1)} h played`);
  const hunt = c.num('journalEntriesTotal');
  const rules = {
    STEELSOUL_COMPLETION: R(m.perm >= 1 && fin && m.total >= 100, `${pct}% · ${m.perm >= 1 ? 'Steel Soul save' : 'not a Steel Soul save'}`),
    STEELSOUL: R(m.perm >= 1 && fin),
    COMPLETION: R(fin && m.total >= 100, `${pct}%`),
    SPEED_COMPLETION: timed(20, m.total >= 100),
    COMPLETIONGG: R(fin && m.total >= 112, `${pct}% / 112%`),
    SPEEDRUN_1: timed(10, true), SPEEDRUN_2: timed(5, true),
    CHARMED: R(charms >= 1), ENCHANTED: R(charms >= 20, `${charms} / 40 charms`),
    BLESSED: R(c.flag('salubraBlessing'), `${charms} / 40 charms`),
    PROTECTED: R(shards >= 4, `${Math.min(shards, 4)} / 4 shards`), MASKED: R(shards >= 16, `${shards} / 16 shards`),
    SOULFUL: R(frags >= 3, `${Math.min(frags, 3)} / 3 fragments`), WORLDSOUL: R(frags >= 9, `${frags} / 9 fragments`),
    FK_DEFEAT: F('killedFalseKnight'), DREAM_FK: F('falseKnightDreamDefeated'),
    HORNET_1: F('hornet1Defeated'), HORNET_2: F('hornetOutskirtsDefeated'),
    SOUL_MASTER_DEFEAT: F('killedMageLord'), DREAM_SOUL_MASTER_DEFEAT: F('mageLordDreamDefeated'),
    BROKEN_VESSEL: F('killedInfectedKnight'), DREAM_BROKEN_VESSEL: F('infectedKnightDreamDefeated'),
    DUNG_DEFENDER: F('killedDungDefender'), WHITE_DEFENDER: F('whiteDefenderDefeated'),
    MANTIS_LORDS: F('killedMantisLord'), COLLECTOR: F('killedJarCollector'), TRAITOR_LORD: F('killedTraitorLord'),
    ZOTE: R(c.flag('zoteDefeated') || c.flag('killedZote')), GREY_PRINCE: F('greyPrinceDefeated'), NEGLECT: F('zoteDead'),
    ATTUNEMENT: R(c.num('dreamOrbs') >= 600 || c.flag('dreamReward5'), `${m.essence} Essence`),
    AWAKENING: F('dreamNailUpgraded'), ASCENSION: F('mothDeparted'),
    GRUBFRIEND: R(grubs >= 23, `${grubs} / 46 grubs`), METAMORPHOSIS: R(grubs >= 46, `${grubs} / 46 grubs`),
    NAILSMITH_KILL: F('nailsmithKilled'),
    NAILSMITH_SPARE: R(c.flag('nailsmithSheo') ? true : c.flag('nailsmithSpared') ? null : false),
    QUIRREL_EPILOGUE: F('quirrelEpilogueCompleted'), MOURNER: F('xunRewardGiven'),
    MR_MUSHROOM: R(null),
    STAG_STATION_HALF: R(c.flag('openedStagNest') ? true : null, `${c.num('stationsOpened')} stations opened`),
    STAG_STATION_ALL: R(c.flag('openedStagNest') ? true : null, `${c.num('stationsOpened')} stations opened`),
    MAP: R(maps >= 13, `${maps} / 13 area maps`),
    HUNTER_1: R(hunt > 0 ? c.num('journalEntriesCompleted') >= hunt : null, hunt ? `${c.num('journalEntriesCompleted')} / ${hunt} entries` : null),
    HUNTER_2: F('hasHuntersMark'),
    TEACHER: F('monomonDefeated'), WATCHER: F('lurienDefeated'), BEAST: F('hegemolDefeated'),
    COLOSSEUM_1: F('colosseumBronzeCompleted'), COLOSSEUM_2: F('colosseumSilverCompleted'), COLOSSEUM_3: F('colosseumGoldCompleted'),
    GRIMM: F('killedGrimm'), NIGHTMARE_GRIMM: F('killedNightmareGrimm'), BANISHMENT: F('destroyedNightmareLantern'),
    VOID: R(c.num('royalCharmState') >= 4),
    ENDING_A: R(c.flag('killedHollowKnight') ? (c.num('royalCharmState') >= 4 ? null : true) : false),
    ENDING_B: R(c.check(['siblings'])), ENDING_C: F('killedFinalBoss'),
    PANTHEON1: D(1), PANTHEON2: D(2), PANTHEON3: D(3), PANTHEON4: D(4), ENDINGD: D(5),
  };
  return ACHIEVEMENTS.map(a => {
    const r = rules[a.id] || R(null);
    const status = record && record.keys.has(a.id) ? 'unlocked' : r.done === true ? 'earned' : (r.done === null && !record) ? 'unknown' : 'locked';
    return { ...a, status, prog: r.prog, got: status === 'unlocked' || status === 'earned' };
  });
}

function toast(title, text) {
  const box = $('#toasts');
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span class="tmk" aria-hidden="true"></span><div><div class="tt">${esc(title)}</div><div class="td">${esc(text)}</div></div>`;
  box.appendChild(t);
  setTimeout(() => t.classList.add('out'), 7000);
  setTimeout(() => t.remove(), 7600);
}

// A lasting notice with a Reload button when a new version of the site is ready.
function showUpdate() {
  if ($('#update-toast')) return;
  const t = document.createElement('div');
  t.className = 'toast update';
  t.id = 'update-toast';
  const files = state.slots.some(s => s.handle);
  t.innerHTML = `<span class="tmk" aria-hidden="true"></span><div><div class="tt">New version ready</div>
    <div class="td">Reload to get it.${files ? ' Your save reopens with one click.' : ''}</div>
    <div class="t-act"><button class="btn primary" type="button" id="update-go">Reload</button><button class="btn" type="button" id="update-later">Later</button></div></div>`;
  $('#toasts').appendChild(t);
  $('#update-go').addEventListener('click', () => location.reload());
  $('#update-later').addEventListener('click', () => t.remove());
}

/* ---------- since last time ---------- */
// For each save (by file name) this browser keeps what was collected the last time the page saw it, and a short log of
// earlier visits. Nothing leaves the browser. A save that suddenly lost many things or play time is treated as a
// different save (another account's user1.dat, a restored backup) and starts fresh.
const PROG_KEY = 'hkshk-progress';
const progress = { base: {}, rec: {}, sid: Date.now() };
// open or closed state of a fold, by key, with a default when the user has not touched it
const foldAttr = (key, dflt) => ` data-key="${key}"${state.open.has(key) || (dflt && !state.shut.has(key)) ? ' open' : ''}`;
function snapOf(m) {
  const got = m.cats.flatMap(k => k.items).filter(i => i.status === true).map(i => i.key);
  // achievements as this save alone shows them: shared.dat is account-wide and would look like progress
  evalAchievements(m, null).filter(a => a.got).forEach(a => got.push('ach:' + a.id));
  // A fingerprint: the game appends each room to scenesVisited the first time you enter it, so the first few
  // stay the same for one save over time and differ between two runs.
  const fp = { v: (m.c.pd.scenesVisited || []).slice(0, 6) };
  return { at: Date.now(), pct: Math.round(m.total), play: Math.round(m.c.num('playTime')), got, fp };
}
const sameRun = (a, b) => !a || !b || ['v'].every(k => {
  const x = a[k] || [], y = b[k] || [], n = Math.min(x.length, y.length);
  return x.slice(0, n).join('|') === y.slice(0, n).join('|');
});
function trackProgress(slot) {
  if (state.sample || !slot || !slot.model) return null;
  const now = snapOf(slot.model), have = new Set(now.got);
  let db = {};
  try { db = JSON.parse(localStorage.getItem(PROG_KEY) || '{}') || {}; } catch (e) { db = {}; }
  // Up to 4 saves can share a file name (a restored backup, a second computer): keep each apart and
  // continue the one this save fits (nothing much lost, no play time lost).
  let recs = db[slot.name];
  recs = Array.isArray(recs) ? recs : recs ? [recs] : [];
  const fits = r => r && r.last && sameRun(r.last.fp, now.fp) && r.last.got.filter(k => !have.has(k)).length <= 5 && now.play + 60 >= r.last.play;
  const prev = progress.rec[slot.name];
  let rec = recs.find(r => prev && r.born === prev.born && fits(r))
    || recs.filter(fits).sort((x, y) => y.last.at - x.last.at)[0];
  if (!rec) {
    rec = { born: now.at, log: [] };
    recs = [rec, ...recs.sort((x, y) => ((y.last || {}).at || 0) - ((x.last || {}).at || 0))].slice(0, 4);
  }
  if (!rec.born) rec.born = rec.last ? rec.last.at : now.at;
  const key = slot.name + '|' + rec.born;
  if (!(key in progress.base)) progress.base[key] = rec.last || null;      // how it stood when this visit began
  progress.rec[slot.name] = rec;
  const base = progress.base[key];
  const had = new Set(base ? base.got : []);
  const gained = base ? now.got.filter(k => !had.has(k)) : [];
  if (gained.length) {
    const entry = { sid: progress.sid, from: base.at, to: now.at, pctFrom: base.pct, pctTo: now.pct, playFrom: base.play, playTo: now.play, gained };
    const i = rec.log.findIndex(e => e.sid === progress.sid);
    if (i >= 0) rec.log[i] = entry; else rec.log.push(entry);
    rec.log = rec.log.slice(-30);
  }
  rec.last = now;
  db[slot.name] = recs;
  try { localStorage.setItem(PROG_KEY, JSON.stringify(db)); } catch (e) { /* storage full or blocked: show this visit only */ }
  return { base, now, gained, log: rec.log.filter(e => e.sid !== progress.sid).reverse() };
}

const fmtPlay = sec => { const t = Math.round(sec / 60), h = Math.floor(t / 60), mn = t % 60; return h ? `${h} h ${String(mn).padStart(2, '0')} m` : `${mn} m`; };
const fmtWhen = t => new Date(t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
function ago(t) {
  const d = (Date.now() - t) / 1000;
  if (d < 90) return 'just now';
  if (d < 3600) return `${Math.round(d / 60)} minutes ago`;
  if (d < 86400 * 1.5) return `${Math.round(d / 3600)} hours ago`;
  return `${Math.round(d / 86400)} days ago`;
}

// Names for what was gained: items with their region when the name is shared (Mask Shard), bosses, achievements.
function gainedList(m, keys, max) {
  const items = new Map(m.cats.flatMap(k => k.items).map(i => [i.key, i]));
  const ach = new Map((m.ach || []).map(a => ['ach:' + a.id, a]));
  const shown = keys.slice(0, max).map(k => {
    const it = items.get(k), a = ach.get(k);
    if (it) {
      const r = regionsOf(it.area || it.region)[0];
      const kind = it.cat === 'bosses' ? 'Boss' : CAT_LABEL[it.cat];
      return `<li><a href="#${rowId(it)}" data-goto="${esc(rowId(it))}">${esc(it.name)}</a>${kind && kind !== it.name ? `<span class="rmeta">${esc(kind)}</span>` : ''}${r ? `<span class="rmeta">${esc(r)}</span>` : ''}</li>`;
    }
    if (a) return `<li><a href="#ach-${esc(a.id.toLowerCase())}" data-goto="ach-${esc(a.id.toLowerCase())}">${esc(a.name)}</a><span class="rmeta">Achievement</span></li>`;
    return '';
  }).join('');
  return `<ul class="since-list">${shown}</ul>${keys.length > max ? `<p class="fd">…and ${keys.length - max} more.</p>` : ''}`;
}

function renderSince(m) {
  const slot = state.slots[state.active], pr = slot && slot.progress;
  if (!pr) return '';
  if (!pr.base) return `<div class="since first"><p class="fd"><b>Progress log is on.</b> This browser now remembers this save. Next time you open it, you’ll see here what you collected in between, session by session.</p></div>`;
  const log = pr.log;
  const logHtml = log.length ? `<details class="since-log"${foldAttr('since-log')}><summary>Earlier sessions (${log.length})</summary><ol>${log.map(e => `<li>
      <span class="sl-when">${esc(fmtWhen(e.to))}</span>
      <span class="sl-bar" title="${e.pctTo}%"><i style="width:${(100 * e.pctTo / MAX_PCT).toFixed(1)}%"></i></span>
      <span class="sl-what"><b>+${e.gained.length}</b> · ${e.pctFrom}% → ${e.pctTo}%${e.playTo > e.playFrom ? ` · ${fmtPlay(e.playTo - e.playFrom)} played` : ''}</span>
      <details class="sl-more"${foldAttr('sl-' + e.sid)}><summary>What</summary>${gainedList(m, e.gained, 30)}</details></li>`).join('')}</ol></details>` : '';
  const played = pr.now.play - pr.base.play;
  if (!pr.gained.length) return `<div class="since quiet"><div class="since-head"><h3>Since last time</h3><span class="since-when">${esc(fmtWhen(pr.base.at))} · ${esc(ago(pr.base.at))}</span></div>
      <p class="fd">Nothing new on this save since then.${log[0] ? ` Last session (${esc(fmtWhen(log[0].to))}) you got ${log[0].gained.length} ${log[0].gained.length === 1 ? 'thing' : 'things'}, ${log[0].pctFrom}% → ${log[0].pctTo}%.` : ''}</p>${logHtml}</div>`;
  return `<div class="since"><div class="since-head"><h3>Since last time</h3>
      <span class="since-when">${esc(fmtWhen(pr.base.at))} · ${esc(ago(pr.base.at))}${played > 30 ? ` · ${fmtPlay(played)} played` : ''}</span></div>
    <p class="since-big"><b>+${pr.gained.length}</b> ${pr.gained.length === 1 ? 'thing' : 'things'}${pr.now.pct !== pr.base.pct ? ` · completion ${pr.base.pct}% → ${pr.now.pct}%` : ''}</p>
    ${gainedList(m, pr.gained, 14)}${logHtml}</div>`;
}

function render() {
  const slot = state.slots[state.active];
  const m = slot.model;
  m.ach = evalAchievements(m, state.record);
  SEARCH_IDX.delete(m);                            // achievement marks may have changed
  // Pop a notice for every achievement that appeared since the last read of this slot (live watching).
  const got = new Set(m.ach.filter(a => a.got).map(a => a.id));
  const ctx = slot.name + '|' + (state.record ? state.record.name : '');
  const prev = state.achPrev[ctx];
  if (prev && !state.sample) {
    for (const a of m.ach) if (a.got && !prev.has(a.id)) {
      toast(a.id === 'STEELSOUL_COMPLETION' ? 'Steel Heart unlocked!' : 'Achievement unlocked', `${a.name}: ${a.desc}`);
      state.fresh.add(a.id);
    }
  }
  state.achPrev[ctx] = got;
  slot.progress = trackProgress(slot);
  $('#demo-bar').hidden = !state.sample;
  renderSlots();
  renderRail(m);
  renderLedger(m);
  const st = $('#status');
  if (state.sample) st.innerHTML = `Example: ${esc(SAMPLE_LABEL)}. <b>Open your save</b> to track your own.`;
  else st.innerHTML = `<b>${esc(slot.name)}</b> · ${m.hours.toFixed(1)} h played · game ${esc(m.version)}`
    + (slot.handle ? ` · <span class="live">live, updated ${slot.loadedAt}</span>` : ` · read at ${slot.loadedAt}${canPickHandles ? ' (read once: open it again to refresh)' : ''}`)
    + (state.record ? ` · achievements from ${esc(state.record.name)}${state.record.handle ? ' (live)' : ''}` : '');
}

function renderSlots() {
  const box = $('#slots');
  if (state.slots.length < 2) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = state.slots.map((s, i) =>
    `<button class="slot" type="button" data-i="${i}" aria-pressed="${i === state.active}">${esc(slotLabel(s))}</button>`).join('');
}

// Short names for the thread scale in the header.
const SCALE_NAME = { equipment: 'Equipment', spells: 'Spells', arts: 'Arts', dream: 'Dream', charms: 'Charms', masks: 'Masks',
  vessels: 'Vessels', nail: 'Nail', bosses: 'Bosses', dreamers: 'Dreamers', warriors: 'Warriors', colosseum: 'Colosseum', grimm: 'Grimm', godhome: 'Godhome' };

function renderRail(m) {
  const left = 100 - Math.round(m.total);
  $('#ring').innerHTML = `<div class="num">${Math.round(m.total)}<small>%</small></div>
    <div class="sub">completion · ${MAX_PCT}% is the most${Math.round(m.stored) !== Math.round(m.total) && m.stored ? ` · game’s last count ${Math.round(m.stored)}%` : ''}</div>`;

  const steel = m.perm === 1 ? ['ok', 'Steel Soul save, alive', 'One real death ends the run. Dream fights (Warrior Dreams, dream bosses, Godhome) are safe; the White Palace and the Radiance are not.']
    : m.perm === 2 ? ['bad', 'Steel Soul save, shattered', 'This run died. It can’t earn Steel Heart any more.']
    : ['bad', 'Not a Steel Soul save', 'Steel Heart needs a slot started in Steel Soul mode.'];
  const full = m.total >= 100;
  const conds = [
    steel,
    [full ? 'ok' : 'wait', `100% completion (${Math.round(m.total)} / 100)`, full
      ? `Enough for Steel Heart.${m.total < MAX_PCT ? ` ${MAX_PCT - Math.round(m.total)}% more is possible (Pure Completion needs ${MAX_PCT}%).` : ''}`
      : `${100 - Math.round(m.total)}% to go. You can skip any ${MAX_PCT - 100}% of the ${MAX_PCT}%, so leave out the riskiest fights.`],
    [m.finished && full && m.perm === 1 ? 'ok' : 'wait', 'Finish the game',
      m.finished ? (full ? 'You have beaten the game on this save. If you were at 100% when the credits rolled, Steel Heart is yours; otherwise beat the Hollow Knight again now.'
        : 'You have beaten the game, but under 100%. Reach 100% and beat the Hollow Knight again: the game lets you replay the final fight from the Black Egg Temple.')
        : 'Any ending works. Reach 100% first, then beat the Hollow Knight in the Black Egg Temple (needs all three Dreamers).'],
  ];
  const sh = m.ach && m.ach.find(a => a.id === 'STEELSOUL_COMPLETION');
  if (sh && sh.status === 'unlocked') conds.unshift(['ok', 'Steel Heart unlocked', 'The game recorded the achievement on this account. Well done.']);
  $('#conds').innerHTML = conds.map(([k, t, d]) =>
    `<li class="cond"><span class="pip ${k}"></span><div><div class="t">${esc(t)}</div><div class="d">${esc(d)}</div></div></li>`).join('');

  // The thread: your total on a 0–112% line with a mark at Steel Heart's 100%; under it one segment per category,
  // as wide as it is worth, filled as far as you have it. fitScale() hides labels that don't fit.
  const segs = m.cats.filter(k => k.pctMax > 0);
  const at = v => (100 * Math.min(Math.max(v, 0), MAX_PCT) / MAX_PCT).toFixed(2);
  const togo = left > 0 ? `${left}% to go` : '';
  $('#scale').innerHTML = `<div class="total" role="img" aria-label="${Math.round(m.total)}% of ${MAX_PCT}%. Steel Heart needs 100%.">
      <i style="width:${at(m.total)}%"></i>${togo ? `<span class="togo" style="left:${at(m.total)}%">${togo}</span>` : ''}</div>
    <div class="track">${segs.map(k => {
      const got = Math.max(0, k.pct), rest = k.pctMax - got;
      const tip = `${k.title}: ${k.count} of ${k.max} ${k.unit}, ${got} of ${k.pctMax}%${rest ? ` · ${rest}% left` : ' · done'}`;
      return `<a class="stitch${k.full ? ' full' : ''}" href="#${k.id}" style="flex:${k.pctMax} 1 0;--n:${k.pctMax}" data-tip="${esc(tip)}" aria-label="${esc(tip)}">
        <i style="width:${(100 * got / k.pctMax).toFixed(1)}%"></i><span>${esc(SCALE_NAME[k.id] || k.title)}</span></a>`;
    }).join('')}</div>
    <div class="bell" style="left:${at(100)}%"><span>Steel Heart 100%</span></div>
    <p class="readout" id="readout">${SCALE_HINT}</p>`;
  requestAnimationFrame(fitScale);

  const gauge = (href, name, val, w, full, note) => `<li class="gauge${full ? ' full' : ''}"><a href="#${href}"><span class="gname">${esc(name)}</span>
      <span class="gval">${val}</span><span class="bar"><i style="width:${Math.min(100, w).toFixed(1)}%"></i></span>
      <span class="gnote">${full ? 'Done' : esc(note)}</span></a></li>`;
  const a = m.ach || [], ad = a.filter(x => x.got).length;
  $('#gauges').innerHTML = m.cats.map(k => gauge(k.id, k.title, `${k.count} / ${k.max}`, 100 * k.count / k.max, k.full,
      k.helper ? 'Helper, not part of completion' : `${k.pctMax - Math.max(0, k.pct)}% left of ${k.pctMax}%`)).join('')
    + gauge('dream', 'Essence', `${m.essence} / 2400`, 100 * m.essence / 2400, m.essence >= 2400 || m.c.flag('mothDeparted'), `${Math.max(0, 2400 - m.essence)} more for the Seer`)
    + gauge('achievements', 'Achievements', `${ad} / ${a.length}`, 100 * ad / Math.max(1, a.length), ad === a.length, `${a.length - ad} left`);
}

const SCALE_HINT = `Each piece is one category, as wide as the % it is worth. ${matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click'} one to open its list.`;

// Hide labels that don't fit their segment, the "to go" label if the gap is too small, and draw a notch per 1%
// only when there is room for it (segments are sized by %, so one check covers them all).
function fitScale() {
  const sc = $('#scale'), track = sc && sc.querySelector('.track');
  if (!track || !track.clientWidth) return;
  track.querySelectorAll('.stitch').forEach(st => {
    const sp = st.querySelector('span');
    st.classList.remove('tight');
    if (sp.scrollWidth + 8 > st.clientWidth) st.classList.add("tight");
  });
  track.classList.toggle('notched', track.clientWidth / MAX_PCT >= 8);
  const tg = sc.querySelector('.togo'), bell = sc.querySelector('.bell');
  if (tg && bell) {
    tg.hidden = false;
    const room = bell.getBoundingClientRect().left - tg.getBoundingClientRect().left;
    tg.hidden = tg.offsetWidth + 16 > room;
  }
}

function matches(it) {
  if (state.filter === 'missing' && it.status === true) return false;
  if (!state.q) return true;
  const g = it.guide ? [(it.guide.steps || []).join(' '), it.guide.other, it.guide.tip].join(' ') : '';
  const hay = [it.name, it.area, it.room, it.how, it.source, it.warn, g].join(' ');
  return hit(hay);
}

/* ---------- search ---------- */
// Fold text for matching: no case, accents, apostrophes or punctuation ("Hunter’s March" = "hunters march").
const fold = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`]/g, '')
  .toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim();
function hit(hay) {
  const h = fold(hay), words = fold(state.q).split(' ').filter(Boolean);
  return words.length > 0 && words.every(w => h.includes(w));
}

// Everything the search box can jump to: items, endings, achievements, merchants, areas and the sections themselves.
const SEARCH_IDX = new WeakMap();
function searchIndex(m) {
  if (SEARCH_IDX.has(m)) return SEARCH_IDX.get(m);
  const out = [];
  const tabName = id => ((TABS.find(t => t.id === id) || {}).label || '') + ' tab';
  for (const k of m.cats) {
    const tab = TAB_OF_CAT[k.id];
    out.push({ kind: 'section', name: k.title, target: k.id, tab, meta: `${tabName(tab)} · ${k.count} / ${k.max}` });
    for (const it of k.items) out.push({ kind: 'item', name: it.name, area: it.area || '', meta: CAT_LABEL[it.cat] || k.title,
      done: it.status === true, key: it.key, target: rowId(it), tab, extra: [it.room, it.how].join(' ') });
  }
  (m.journal || []).forEach(e => out.push({ kind: 'item', name: e.name, area: e.places[0] || '', meta: `Journal · ${e.need ? `${e.kills} / ${e.need} kills` : 'with the journal'}`, done: e.status, key: e.key, target: rowId(e), tab: 'journal', extra: 'hunter journal' }));
  m.endings.forEach(e => out.push({ kind: 'item', name: e.name, area: '', meta: 'Ending', done: e.status === true, key: e.key, target: rowId(e), tab: 'bosses', extra: e.how || '' }));
  (m.ach || []).forEach(a => out.push({ kind: 'item', name: a.name, area: '', meta: 'Achievement', done: !!a.got,
    target: 'ach-' + a.id.toLowerCase(), tab: 'achievements', extra: a.desc }));
  shopList(m).merchants.forEach(mc => out.push({ kind: 'shop', name: mc.name, area: mc.home, target: mc.slug, tab: 'shops',
    meta: `Merchant · ${mc.todo.length ? `${mc.todo.length} to buy, ${fmt(mc.left)} Geo` : 'all bought'}` }));
  areaList(m).forEach(a => out.push({ kind: 'area', name: a.name, area: '', target: a.name, tab: 'areas',
    meta: `Area · ${a.left ? `${a.left} left${a.ready ? `, ${a.ready} you can get now` : ''}` : 'all done'}` }));
  [['focus', 'What to focus on next', 'next'], ['endings', 'Endings', 'bosses'], ['achievements', 'Achievements', 'achievements']]
    .forEach(([target, name, tab]) => out.push({ kind: 'section', name, target, tab, meta: tabName(tab) }));
  out.forEach(e => { e.fn = fold(e.name); e.fa = fold(e.area); e.fx = fold(e.meta + ' ' + (e.extra || '')); });
  SEARCH_IDX.set(m, out);
  return out;
}

// One typo allowed in a word of four letters or more.
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, d = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++d > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return d + (a.length - i) + (b.length - j) <= 1;
}

function scoreEntry(e, q, words) {
  const n = e.fn, nw = n.split(' '), fa = ' ' + e.fa, fx = ' ' + e.fx;
  const word = (h, w) => h.includes(' ' + w);   // a word that starts with w
  let s = 0;
  if (n === q) s = 100;
  else if (n.startsWith(q)) s = 90;
  else if (words.every(w => nw.some(x => x.startsWith(w)))) s = 80;
  else if (n.includes(q)) s = 70;
  else if (words.every(w => n.includes(w))) s = 60;
  else if (words.every(w => n.includes(w) || word(fa, w))) s = 45;
  else if (words.every(w => n.includes(w) || word(fa, w) || word(fx, w))) s = 25;
  else if (words.every(w => w.length >= 4 ? nw.some(x => near(w, x.slice(0, w.length + 1)) || near(w, x)) : nw.some(x => x.startsWith(w)))) s = 18;
  if (!s) return 0;
  return s + (e.kind !== 'item' ? 6 : 0) - (e.done ? 4 : 0);
}

function suggest(qRaw) {
  const q = fold(qRaw), words = q.split(' ').filter(Boolean);
  if (!q || !state.slots[state.active]) return [];
  return searchIndex(state.slots[state.active].model)
    .map(e => [scoreEntry(e, q, words), e]).filter(x => x[0] > 0)
    .sort((a, b) => b[0] - a[0] || a[1].name.length - b[1].name.length)
    .slice(0, 8).map(x => x[1]);
}

// Mark the typed words inside a name.
function markName(name, qRaw) {
  let html = esc(name);
  fold(qRaw).split(' ').filter(w => w.length > 1).forEach(w => {
    const i = html.toLowerCase().indexOf(w);
    if (i >= 0 && !/<[^>]*$/.test(html.slice(0, i))) html = html.slice(0, i) + '<mark>' + html.slice(i, i + w.length) + '</mark>' + html.slice(i + w.length);
  });
  return html;
}

const sug = { list: [], active: -1 };
function renderSuggest() {
  const box = $('#qlist'), q = $('#q').value.trim();
  sug.list = suggest(q);
  sug.active = sug.list.length ? 0 : -1;
  if (!q) return closeSuggest();
  const fine = matchMedia('(pointer: fine)').matches;
  box.innerHTML = (sug.list.length ? sug.list.map((e, i) => {
    const p = splitPlace(e.area);
    const meta = esc(e.meta) + (p ? ` · <b>${esc(p[0])}</b>${p[1] ? ' ' + esc(p[1]) : ''}` : '') + (e.done ? ' · <span class="qdone">collected</span>' : '');
    return `<li role="option" id="qo-${i}" class="qopt k-${e.kind}${e.done ? ' done' : ''}" data-i="${i}" aria-selected="${i === sug.active}">
      <span class="qk" aria-hidden="true"></span><span class="qt"><span class="qn">${markName(e.name, q)}</span><span class="qm">${meta}</span></span>
      <span class="qgo" aria-hidden="true">${e.kind === 'item' ? 'Go' : 'Open'}</span></li>`;
  }).join('') : `<li class="qnone">No item or section is called “${esc(q)}”. The list below shows anything that mentions it.</li>`)
    + (fine && sug.list.length ? '<li class="qfoot" aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> choose · <kbd>Enter</kbd> go there · <kbd>Esc</kbd> close</li>' : '');
  box.hidden = false;
  $('#q').setAttribute('aria-expanded', 'true');
  $('#q').setAttribute('aria-activedescendant', sug.active >= 0 ? 'qo-' + sug.active : '');
}
function closeSuggest() {
  sug.list = []; sug.active = -1;
  $('#qlist').hidden = true;
  $('#q').setAttribute('aria-expanded', 'false');
  $('#q').removeAttribute('aria-activedescendant');
}
function moveSuggest(d) {
  if (!sug.list.length) return;
  sug.active = (sug.active + d + sug.list.length) % sug.list.length;
  document.querySelectorAll('#qlist .qopt').forEach((o, i) => o.setAttribute('aria-selected', i === sug.active));
  const o = $('#qo-' + sug.active);
  if (o) { o.scrollIntoView({ block: 'nearest' }); $('#q').setAttribute('aria-activedescendant', o.id); }
}

// Go to a suggestion: clear the search, open the right tab, show the row (switching to "Everything" if it is
// already collected), open its guide, scroll to it and flash it.
function goTo(e) {
  closeSuggest();
  if (e.kind === 'area') { $('#q').value = ''; state.q = ''; $('#q').blur(); return openArea(e.target); }
  state.q = ''; $('#q').value = '';
  if (e.key) state.open.add(e.key);
  const m = state.slots[state.active].model;
  renderLedger(m);
  if (TABS.some(t => t.id === e.target)) { showTab(e.target, true); $('#q').blur(); return; }
  let el = document.getElementById(e.target);
  if (!el && e.kind === 'item' && state.filter === 'missing') {
    state.filter = 'all';
    try { localStorage.setItem('hkshk-filter', 'all'); } catch (err) {}
    document.querySelectorAll('#filter button').forEach(x => x.setAttribute('aria-pressed', x.dataset.f === 'all'));
    renderLedger(m);
    el = document.getElementById(e.target);
  }
  if (!el) { showTab(e.tab, true); $('#q').blur(); return; }
  const pane = el.closest('.tabpane');
  if (pane) showTab(pane.dataset.tab);
  $('#q').blur();
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  if (e.kind === 'item') { el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1800); }
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

const rowId = it => 'it-' + String(it.key || it.name).replace(/[^a-z0-9]+/gi, '-').toLowerCase();

function gateLine(it) {
  if (!it.guide || it.status === true || !it.needs) return '';
  const abil = (it.missingNeeds || []).filter(n => NEEDS[n]), first = (it.missingNeeds || []).filter(n => n.startsWith('item:'));
  if (abil.length || first.length)
    return `<div class="gate locked">${abil.length ? `Locked until you have ${esc(abil.map(needLabel).join(' + '))}` : ''}${abil.length && first.length ? ', and ' : ''}${first.length ? `${abil.length ? 'after' : 'Comes after'} ${esc(first.map(needLabel).join(' + '))}` : ''}</div>`;
  return it.status === false ? '<div class="gate ready">You can get this now</div>' : '';
}

function guideBlock(it) {
  const g = it.guide;
  if (!g || !g.steps || !g.steps.length) return '';
  const label = it.cat === 'bosses' || it.cat === 'warriors' || it.cat === 'colosseum' || it.cat === 'grimm' ? 'How to reach and beat it'
    : it.cat === 'endings' ? 'How to get this ending' : 'How to get it';
  const needs = (g.needs || []).filter(n => NEEDS[n]).map(n =>
    `<span class="need ${it.missingNeeds && it.missingNeeds.includes(n) ? 'no' : 'yes'}">${esc(NEEDS[n].label)}</span>`).join('');
  return `<details class="guide" data-key="${esc(it.key)}"${state.open.has(it.key) ? ' open' : ''}><summary>${label}</summary>
    <div class="gbody">
      ${needs || g.other ? `<div class="gneeds"><span class="glabel">You need</span>${needs}${g.other ? `<span class="gother">${esc(g.other)}</span>` : ''}</div>` : ''}
      <ol class="gsteps">${g.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      ${g.tip ? `<p class="gtip"><b>Tip</b> ${esc(g.tip)}</p>` : ''}
    </div></details>`;
}

/* ---------- Steel Soul: how risky each thing is ---------- */
// 0 safe (pickups, shops, dream fights), 1 a real fight, 2 the fights players find hardest.
const HARD_TOP = new Set(['colosseum:gold', 'grimm:grimm', 'bosses:traitor', 'colosseum:silver', 'bosses:collector', 'bosses:hiveknight']);
function danger(it) {
  if (it.safe || !it.risk) return 0;
  return HARD_TOP.has(it.key) ? 2 : 1;
}
const POWER_CATS = ['masks', 'vessels', 'nail'];
const steelSoul = () => { const sl = state.slots[state.active]; return !!(sl && sl.model && sl.model.perm === 1); };
const DANGER_CHIP = ['', '<span class="chip fight">real fight</span>', '<span class="chip danger">dangerous</span>'];
const dangerChip = it => DANGER_CHIP[danger(it)];

// Places: shown like a map label on the game's map, region first and the exact spot after it.
const REGIONS = ['Dirtmouth', 'King’s Pass', 'Forgotten Crossroads', 'Greenpath', 'Fog Canyon', 'Fungal Wastes', 'City of Tears',
  'Royal Waterways', 'Crystal Peak', 'Resting Grounds', 'Howling Cliffs', 'Ancient Basin', 'Kingdom’s Edge', 'The Hive', 'Deepnest',
  'Queen’s Gardens', 'The Abyss', 'White Palace', 'Godhome', 'Colosseum of Fools'];
const normPlace = x => x.replace(/[’']/g, "'").toLowerCase();
const REGION_SET = new Set(REGIONS.map(normPlace));
const isRegion = x => REGION_SET.has(normPlace(x.trim()));

function splitPlace(str) {
  const s = String(str || '').trim();
  if (!s) return null;
  const m = s.match(/^([^(,;]+?)\s*\(([^)]*)\)\s*[,;]?\s*(.*)$/);              // "Region (spot), more"
  if (m) return [m[1], [m[2], m[3]].filter(Boolean).join(', ')];
  const parts = s.split(/\s*[,;]\s*/);
  if (parts.length === 2 && isRegion(parts[1]) && !isRegion(parts[0])) return [parts[1], parts[0]];   // "Spot, Region"
  if (parts.length > 1 && parts.every(isRegion)) return [s, ''];                // a list of regions
  const pre = REGIONS.find(r => normPlace(s).startsWith(normPlace(r) + ' '));   // "Region wishwall"
  if (pre) return [s.slice(0, pre.length), s.slice(pre.length).trim()];
  return parts.length > 1 ? [parts[0], parts.slice(1).join(', ')] : [s, ''];
}

function placeTag(str, small) {
  const p = splitPlace(str);
  if (!p) return '';
  const r = regionsOf(str)[0];
  return `<div class="place${small ? ' sm' : ''}"><a class="pl-r" href="#areas" data-area="${esc(r)}" title="Everything in ${esc(r)}">${esc(p[0])}</a>${p[1] ? `<span class="pl-d">${esc(p[1])}</span>` : ''}</div>`;
}

/* ---------- shopping list ---------- */
// Relics Lemm buys in the City of Tears: money you can raise at any time.
const RELIC_VALUE = { trinket1: 200, trinket2: 450, trinket3: 800, trinket4: 1200 };
const RELIC_NAME = { trinket1: 'Wanderer’s Journal', trinket2: 'Hallownest Seal', trinket3: 'King’s Idol', trinket4: 'Arcane Egg' };
const fmt = n => Number(n).toLocaleString('en-US');
const RE_BUY_FROM = /\bBuy (?:it |them )?from (?:the )?([A-Z][a-z]+(?: [A-Z][a-z]+)*)(?:’s|'s)?\b[^.]*?\bfor ([\d,]+) Geo/;
const RE_BUY_OWN = /\bBuy ([A-Z][a-z]+(?: [A-Z][a-z]+)*)(?:’s|'s) [^.]*?\bfor ([\d,]+) Geo/;
const RE_BUY_HIS = /\bto ([A-Z][a-z]+(?: [A-Z][a-z]+)*)\b[^.]*?\bbuy [^.]*?\bfor ([\d,]+) Geo/;
const RE_BRING = /\bBring ([\d,]+) Geo(?: and (\d+) Pale Ore)? to (?:the )?([A-Z][a-z]+(?: [A-Z][a-z]+)*)\b/;
const RE_PAY = /\bPay (?:the )?([A-Z][a-z]+(?: [A-Z][a-z]+)*)\b[^.]*?([\d,]+) Geo/;
const RE_FOUNTAIN = /\bDrop a total of ([\d,]+) Geo into the fountain/i;

// What an item costs, read from its summary ("Buy it from Salubra … for 250 Geo", "Bring 800 Geo and 1 Pale Ore to the
// Nailsmith") or, when the summary names no price, from its guide steps.
function purchasesOf(it) {
  const out = [], seen = new Set();
  const add = (merchant, price, ore, step) => {
    const k = merchant + '|' + price;
    if (seen.has(k)) return;
    seen.add(k);
    out.push({ merchant, price: Number(String(price).replace(/,/g, '')), ore: Number(ore) || 0, step: !!step });
  };
  const texts = [[it.how || '', false], ...((it.guide && it.guide.steps) || []).map(t => [t, true])];
  for (const [t, step] of texts) {
    if (step && /\b(or|instead)\b/i.test(t)) continue;           // another way exists: not a must-buy
    let x;
    if ((x = t.match(RE_FOUNTAIN))) add('The fountain', x[1], 0, step);
    else if ((x = t.match(RE_BRING))) add(x[3], x[1], x[2], step);
    else if ((x = t.match(RE_BUY_FROM))) add(x[1], x[2], 0, step);
    else if ((x = t.match(RE_BUY_OWN))) add(x[1], x[2], 0, step);
    else if ((x = t.match(RE_BUY_HIS))) add(x[1], x[2], 0, step);
    else if ((x = t.match(RE_PAY))) add(x[1], x[2], 0, step);
    if (!step && out.length) break;
  }
  return out;
}

const SHOP_IDX = new WeakMap();
function shopList(m) {
  if (SHOP_IDX.has(m)) return SHOP_IDX.get(m);
  const entries = [];
  m.cats.forEach(k => k.items.forEach(it => purchasesOf(it).forEach(p => entries.push({ ...p, it, done: it.status === true, ready: !!it.ready }))));
  const by = new Map();
  entries.forEach(e => { if (!by.has(e.merchant)) by.set(e.merchant, []); by.get(e.merchant).push(e); });
  const sum = list => list.reduce((t, e) => t + e.price, 0);
  const merchants = [...by.entries()].map(([name, list]) => {
    const todo = list.filter(e => !e.done), now = todo.filter(e => e.ready);
    const regions = {};
    list.filter(e => !e.step).forEach(e => regionsOf(e.it.area).slice(0, 1).forEach(r => { regions[r] = (regions[r] || 0) + 1; }));
    const home = Object.entries(regions).sort((a, b) => b[1] - a[1])[0];
    return { name, slug: 'shop-' + normPlace(name).replace(/[^a-z0-9]+/g, '-'), list, todo, now, left: sum(todo), nowSum: sum(now), home: home ? home[0] : '' };
  }).sort((a, b) => (b.nowSum - a.nowSum) || (b.left - a.left) || a.name.localeCompare(b.name));
  const todo = entries.filter(e => !e.done), now = todo.filter(e => e.ready);
  const relics = Object.keys(RELIC_VALUE).map(k => [k, m.c.num(k)]).filter(x => x[1] > 0);
  const out = {
    entries, merchants, todo, now, need: sum(todo), needNow: sum(now),
    ore: todo.reduce((t, e) => t + e.ore, 0), oreHave: m.c.num('ore'),
    carried: m.c.num('geo'), relics, relicValue: relics.reduce((t, [k, n]) => t + n * RELIC_VALUE[k], 0),
  };
  out.have = out.carried + out.relicValue;
  SHOP_IDX.set(m, out);
  return out;
}

function renderShops(m) {
  const sh = shopList(m);
  if (!sh.entries.length) return '';
  const showDone = state.filter === 'all';
  const pct = (a, b) => (b ? Math.min(100, 100 * a / b) : 100).toFixed(1);
  const relTxt = sh.relics.length ? ` and ${sh.relics.map(([k, n]) => `${n} ${RELIC_NAME[k]}${n > 1 ? 's' : ''}`).join(', ')} that Lemm in the City of Tears buys for ${fmt(sh.relicValue)}` : '';
  const row = e => `<li class="buy${e.done ? ' done' : ''}${e.ready ? ' now' : ''}">
      <span class="mk" aria-hidden="true"></span>
      <div class="buy-main">${focusLink(e.it, e.it.name)}${CAT_LABEL[e.it.cat] && CAT_LABEL[e.it.cat] !== e.it.name ? ` <span class="rmeta">${esc(CAT_LABEL[e.it.cat])}</span>` : ''}
        ${e.ore ? `<span class="chip">+ ${e.ore} Pale Ore</span>` : ''}
        ${e.done ? '<div class="gate">Bought</div>' : gateLine(e.it)}</div>
      <span class="price">${fmt(e.price)}</span></li>`;
  const card = mc => {
    const list = mc.list.filter(e => showDone || !e.done).sort((a, b) => (a.done - b.done) || (b.ready - a.ready) || (a.price - b.price));
    if (!list.length) return '';
    return `<div class="shop" id="${mc.slug}"><div class="shop-head"><h3>${esc(mc.name)}</h3>
        <span class="shop-sum">${mc.todo.length ? `<b>${fmt(mc.left)}</b> for ${mc.todo.length}` : 'All bought'}</span></div>
      ${mc.home ? placeTag(mc.home, true) : ''}
      ${mc.nowSum && mc.nowSum !== mc.left ? `<p class="fd">${fmt(mc.nowSum)} of that you can buy now.</p>` : ''}
      <ul class="buys">${list.map(row).join('')}</ul></div>`;
  };
  return `<section class="cat" id="shopping"><div class="cat-head"><h2>Shopping list</h2>
      <span class="tally"><b>${sh.todo.length}</b> things to buy · ${fmt(sh.need)} Geo</span></div>
    <div class="wallet">
      ${!sh.todo.length ? `<div class="w-big"><b>All bought</b><span>Everything with a price on the list is yours</span></div>
        <div class="w-bar"><p class="fd">You carry <b>${fmt(sh.carried)}</b> Geo${relTxt}.</p></div>`
      : `<div class="w-big"><b>${fmt(sh.now.length ? sh.needNow : sh.need)}</b><span>${sh.now.length
          ? `Geo buys the ${sh.now.length} ${sh.now.length === 1 ? 'thing' : 'things'} you can get now`
          : 'Geo for the whole list. Nothing on it can be bought yet'}</span></div>
      <div class="w-bar"><div class="bar big"><i style="width:${pct(sh.have, sh.now.length ? sh.needNow : sh.need)}%"></i></div>
        <p class="fd">You carry <b>${fmt(sh.carried)}</b> Geo${relTxt}: ${fmt(sh.have)} in all.
          ${sh.now.length ? (sh.have >= sh.needNow ? 'Enough for everything you can buy now.' : `${fmt(sh.needNow - sh.have)} short for all of it.`)
            : 'Each item below says what opens it.'}
          ${sh.now.length && sh.need > sh.needNow ? `${fmt(sh.need)} for everything on the list.` : ''}${sh.ore ? ` The Nailsmith also needs ${sh.ore} Pale Ore; you have ${sh.oreHave}.` : ''}</p></div>`}
    </div>
    <p class="cat-note">Everything that counts toward completion and has a price, from the guides: shops, the Nailsmith, Oro and the Ancient Basin fountain. Leg Eater sells for less while you wear Defender’s Crest. Tap a name for its full guide.</p>
    <div class="shops">${sh.merchants.map(card).join('')}</div></section>`;
}

// The regions a place belongs to; an item listed in two regions shows in each.
const AREA_ALIAS = {};
function regionsOf(str) {
  const p = splitPlace(str);
  if (!p) return [];
  const parts = p[0].split(/\s*(?:,|\band\b)\s*/).filter(Boolean);           // "Howling Cliffs and Dirtmouth": both
  return parts.map(r => {
    const n = normPlace(r);
    return REGIONS.find(x => normPlace(x) === n) || REGIONS.find(x => n.includes(normPlace(x))) || r;
  });
}

// Every region with what is in it (charms, items, bosses), most you can get right now first.
const AREA_IDX = new WeakMap();
function areaList(m) {
  if (AREA_IDX.has(m)) return AREA_IDX.get(m);
  const map = new Map();
  const put = (it, cat) => regionsOf(it.area).forEach(name => {
    const key = normPlace(name);
    if (!map.has(key)) map.set(key, { key, name, things: [] });
    map.get(key).things.push({ it, cat });
  });
  m.cats.forEach(k => k.items.forEach(it => put(it, k.id)));
  const list = [...map.values()];
  list.forEach(a => {
    a.total = a.things.length;
    a.left = a.things.filter(t => t.it.status !== true).length;
    a.ready = a.things.filter(t => t.it.status !== true && t.it.ready).length;
  });
  list.sort((x, y) => (y.ready - x.ready) || (y.left - x.left) || x.name.localeCompare(y.name));
  AREA_IDX.set(m, list);
  return list;
}

function areaRow(t) {
  const kind = CAT_LABEL[t.cat];
  const it = { ...t.it, kindLabel: kind === t.it.name ? '' : kind };
  const html = itemRow(it);
  return html.replace(' id="it-', ' id="ar-');              // the same row also lives in its own tab
}

function renderAreas(m) {
  const list = areaList(m);
  if (!list.length) return '';
  const sel = list.find(a => a.key === state.area) || list.find(a => a.left) || list[0];
  const withLeft = list.filter(a => a.left).length;
  let shown = state.areaAll ? list : list.filter(a => a.left).slice(0, matchMedia('(max-width: 640px)').matches ? 6 : 12);
  if (!shown.includes(sel)) shown = [...shown, sel];
  const chip = a => `<button type="button" class="area-chip${a.left ? '' : ' clear'}" data-area="${esc(a.name)}" aria-pressed="${a === sel}">
      <span class="ac-n">${esc(a.name)}</span>
      <span class="ac-c">${a.left ? `<b>${a.left}</b> left${a.ready ? ` · <i>${a.ready} now</i>` : ''}` : 'All done'}</span>
      <span class="ac-bar"><i style="width:${(100 * (a.total - a.left) / a.total).toFixed(1)}%"></i></span></button>`;
  const order = (x, y) => (CAT_ORDER[x.cat] - CAT_ORDER[y.cat]) || x.it.name.localeCompare(y.it.name);
  const safeFirst = steelSoul();
  const now = sel.things.filter(t => t.it.status !== true && t.it.ready)
    .sort((x, y) => (safeFirst ? danger(x.it) - danger(y.it) : 0) || order(x, y));
  const later = sel.things.filter(t => t.it.status !== true && !t.it.ready).sort(order);
  const done = state.filter === 'all' ? sel.things.filter(t => t.it.status === true).sort(order) : [];
  const group = (title, rows, note) => rows.length ? `<h3 class="sub-h">${title}<span class="sub-n">${rows.length}</span></h3>
      ${note ? `<p class="cat-note">${note}</p>` : ''}<ul class="items">${rows.map(areaRow).join('')}</ul>` : '';
  return `<section class="cat" id="area-pick"><div class="cat-head"><h2>By area</h2>
      <span class="tally"><b>${withLeft}</b> of ${list.length} areas still have something</span></div>
    <p class="cat-note">Pick an area to see everything you still need there, charms, items and bosses, with what you can get right now first. Tap a place name anywhere on the page to come here.</p>
    <div class="area-pick" role="group" aria-label="Areas">${shown.map(chip).join('')}
      ${list.length > shown.length || state.areaAll ? `<button type="button" class="area-more" id="areaall">${state.areaAll ? 'Show fewer' : `All ${list.length} areas`}</button>` : ''}</div></section>
  <section class="cat area-detail" id="area-detail">
    <div class="area-head"><h2 class="area-name">${esc(sel.name)}</h2>
      <span class="tally">${sel.left ? `<b>${sel.left}</b> left · ` : ''}${sel.total - sel.left} of ${sel.total} done</span></div>
    <div class="bar big"><i style="width:${(100 * (sel.total - sel.left) / sel.total).toFixed(1)}%"></i></div>
    ${group('You can get these now', now, safeFirst && now.some(t => danger(t.it)) ? 'Safest first: in Steel Soul do the pickups before the fights.' : '')}
    ${group('Come back later', later, 'Each one says what it needs first.')}
    ${group('Already done', done)}
    ${!now.length && !later.length && !done.length ? '<p class="empty">Nothing left here. Pick another area, or choose Everything to see what you collected.</p>' : ''}
  </section>`;
}

function openArea(name, near) {
  state.area = normPlace(String(name || ''));
  try { localStorage.setItem('hkshk-area', state.area); } catch (e) {}
  if (state.q) { state.q = ''; $('#q').value = ''; closeSuggest(); }
  renderLedger(state.slots[state.active].model);
  showTab('areas');
  const d = $('#area-detail');
  if (d && !near) { d.setAttribute('tabindex', '-1'); d.focus({ preventScroll: true }); }
  if (d) d.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: near ? 'nearest' : 'start' });
}

const SOURCE_LABEL = { shop: 'shop', reward: 'reward', world: 'world' };
function itemRow(it) {
  const st = it.status === true ? 'done' : it.status === false ? 'missing' : 'unknown';
  const chips = (it.kindLabel ? `<span class="chip">${esc(it.kindLabel)}</span>` : '')
    + (it.source ? `<span class="chip">${esc(SOURCE_LABEL[it.source] || it.source)}</span>` : '')
    + (it.w > 1 ? `<span class="chip">${it.w}%</span>` : '')
    + dangerChip(it)
    + (it.safe ? '<span class="chip blue">dream: safe to die</span>' : '')
    + (it.missable ? '<span class="chip act">missable</span>' : '');
  return `<li class="item ${st}" id="${rowId(it)}" title="${st === 'unknown' ? 'The save does not record this one on its own' : ''}">
    <span class="mk" aria-label="${st}"></span>
    <div><div class="nm">${esc(it.name)}${chips}</div>
      ${placeTag(it.area)}
      ${gateLine(it)}
      ${it.how ? `<div class="how">${esc(it.how)}</div>` : ''}
      ${it.note ? `<div class="req">${esc(it.note)}</div>` : ''}
      ${it.warn && it.status !== true ? `<div class="warn">${esc(it.warn)}</div>` : ''}
      ${it.missable && it.status !== true ? `<div class="req">Missable: ${esc(it.missable)}</div>` : ''}
      ${guideBlock(it)}</div>
    <div class="where">${it.room ? `<code title="Room name in the game files">${esc(it.room)}</code>` : ''}${linkRow(it)}</div></li>`;
}

/* ---------- what to focus on next ---------- */
const CAT_ORDER = { equipment: 0, spells: 1, dream: 2, bosses: 3, dreamers: 4, nail: 5, ore: 6, masks: 7, vessels: 8,
  arts: 9, charms: 10, warriors: 11, grubs: 12, colosseum: 13, grimm: 14, godhome: 15 };
const CAT_LABEL = { equipment: 'Equipment', spells: 'Spell', dream: 'Dream Nail', bosses: 'Boss', dreamers: 'Dreamer',
  nail: 'Nail', ore: 'Pale Ore', masks: 'Mask Shard', vessels: 'Vessel Fragment', arts: 'Nail Art', charms: 'Charm',
  warriors: 'Warrior Dream', grubs: 'Grub', colosseum: 'Colosseum', grimm: 'Grimm Troupe', godhome: 'Godhome' };

// Progression the ending depends on (never offered as "skip it"), and the optional fights players find hardest.
const CORE_CATS = new Set(['equipment', 'spells', 'dream', 'dreamers', 'arts', 'nail', 'grubs', 'ore']);
const CORE_KEYS = new Set(['bosses:hornet1', 'bosses:vessel', 'bosses:watchers', 'bosses:uumuu', 'bosses:hornet2', 'bosses:soulmaster']);
const HARD = ['colosseum:gold', 'grimm:grimm', 'bosses:traitor', 'colosseum:silver', 'bosses:collector', 'bosses:hiveknight',
  'bosses:nosk', 'bosses:mantis', 'bosses:dung', 'colosseum:bronze'];
const hardRank = i => { const n = HARD.indexOf(i.key); return n < 0 ? 100 + (CAT_ORDER[i.cat] || 0) : n; };

function focusLink(it, text) {
  return `<a class="jump" href="#${rowId(it)}" data-key="${esc(it.key)}">${esc(text || it.name)}</a>`;
}

function renderFocus(m) {
  const all = m.cats.flatMap(k => k.items);
  const todo = all.filter(i => i.status === false && i.guide);
  if (!todo.length && !m.route.some(r => !r.status)) return renderSince(m);
  const cards = [];

  // 1. Next milestone on the main route
  if (m.route.length) {
    const next = m.route.find(r => !r.status);
    const done = m.route.filter(r => r.status).length;
    cards.push(`<div class="fcard"><h3>Next on the main route <span class="fcount">${done} / ${m.route.length}</span></h3>
      ${next ? `<p class="ft">${esc(next.title)}</p><p class="fd">${esc(next.what || '')}</p>` : '<p class="ft">Main route complete</p>'}
      <details class="route"${foldAttr('route')}><summary>See the whole route</summary><ol>${m.route.map(r =>
        `<li class="${r.status ? 'rdone' : r === next ? 'rnext' : ''}">${esc(r.title)}</li>`).join('')}</ol></details></div>`);
  }

  // 2. The ability that would open the most missing items
  const counts = {};
  todo.forEach(i => (i.missingNeeds || []).filter(n => NEEDS[n]).forEach(n => { counts[n] = (counts[n] || 0) + 1; }));
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (best) {
    const src = NEED_SOURCE[best[0]] && all.find(i => i.key === NEED_SOURCE[best[0]]);
    cards.push(`<div class="fcard"><h3>Biggest unlock</h3>
      <p class="ft">${esc(NEEDS[best[0]].label)}</p>
      <p class="fd">Opens the way to ${best[1]} more ${best[1] === 1 ? 'item' : 'items'} on your list.${src ? ` ${focusLink(src, 'How to get it')}` : ''}</p></div>`);
  }

  // 3. Steel Soul: how much can be skipped, and the risky fights still on the list
  if (m.perm !== 0 || state.sample) {
    const spare = MAX_PCT - 100;
    // Only things you can leave out: not the abilities, spells and Dreamers the ending needs, nor the bosses
    // that guard them. Hardest first.
    const risky = all.filter(i => i.status === false && i.risk && !CORE_CATS.has(i.cat) && !CORE_KEYS.has(i.key))
      .sort((a, b) => hardRank(a) - hardRank(b))
      .map(i => ({ i, p: CATS.find(k => k.id === i.cat).pctMax ? (i.w || 1) : 0 }))
      .filter(r => r.p > 0);
    const riskyPct = risky.reduce((s, r) => s + r.p, 0);
    cards.push(`<div class="fcard"><h3>Steel Soul plan</h3>
      <p class="ft">${spare}% can be skipped</p>
      <p class="fd">Steel Heart needs 100%, not ${MAX_PCT}%. ${risky.length
        ? `${risky.length} real ${risky.length === 1 ? 'fight is' : 'fights are'} still on your list (${riskyPct}% in all)${riskyPct <= spare ? ': you could skip every one of them and still reach 100%.' : '. Skip the ones you fear most, up to ' + spare + '%.'}`
        : 'No risky fights left on your list.'}</p>
      ${risky.length ? `<ul class="ready">${risky.slice(0, 6).map(r => `<li>${focusLink(r.i)}<span class="rmeta">${r.p ? r.p + '%' : 'needed for an item'}</span>${placeTag(r.i.area, true)}</li>`).join('')}</ul>` : ''}</div>`);
  }

  // 4. Missing things you can get right now. In Steel Soul: one plan in three steps, safest first.
  const whenN = i => ({ early: 1, mid: 2, late: 3 }[i.guide && i.guide.when] || 2);
  const steel = m.perm === 1;
  const ready = todo.filter(i => i.ready)
    .sort((a, b) => (steel ? (danger(a) - danger(b)) || (!POWER_CATS.includes(a.cat) - !POWER_CATS.includes(b.cat)) : 0)
      || (whenN(a) - whenN(b)) || (CAT_ORDER[a.cat] - CAT_ORDER[b.cat]));
  const readyLi = (i, chip) => `<li>${focusLink(i)}${CAT_LABEL[i.cat] && CAT_LABEL[i.cat] !== i.name ? `<span class="rmeta">${esc(CAT_LABEL[i.cat])}</span>` : ''}${chip === false ? '' : dangerChip(i)}${placeTag(i.area, true)}</li>`;
  if (ready.length && steel) {
    const POWER = { masks: ['Mask Shard', 'Mask Shards'], vessels: ['Vessel Fragment', 'Vessel Fragments'], nail: ['nail upgrade', 'nail upgrades'] };
    const tiers = [0, 1, 2].map(d => ready.filter(i => danger(i) === d));
    const power = Object.keys(POWER).map(k => [k, tiers[0].filter(i => i.cat === k).length]).filter(x => x[1]);
    const and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
    const powerTxt = and(power.map(([k, n]) => `${n === 1 ? (k === 'nail' ? 'the' : 'a') : n} ${POWER[k][n === 1 ? 0 : 1]}`));
    const masks = m.c.num('maxHealthBase'), vessels = Math.min(3, Math.floor(m.c.num('MPReserveMax') / 33)), nail = m.c.num('nailSmithUpgrades');
    const TIER = [
      ['safe', 'Safe now', 'Pickups, shops, charms and dream fights. Nothing here can end the run.', 8],
      ['fight', 'Real fights', 'A death here ends the run. Do these once the safe list is empty.', 6],
      ['danger', 'Leave for last', 'The fights players find hardest. Go in with every mask and nail upgrade you can get, or skip them: only 100% is needed.', 6],
    ];
    cards.push(`<div class="fcard wide plan"><h3>Safe-first plan for Steel Soul <span class="fcount">${ready.length} you can get now</span></h3>
      <p class="fd">You have ${masks} masks, ${vessels} soul ${vessels === 1 ? 'vessel' : 'vessels'} and nail upgrade ${nail} of 4.${power.length && (tiers[1].length || tiers[2].length)
        ? ` Before any fight, grab ${powerTxt} you can reach safely: more health, soul and damage make every fight safer.` : ''}</p>
      <ol class="tiers">${TIER.map(([cls, title, note, max], d) => tiers[d].length ? `<li class="tier ${cls}">
        <h4>${title} <span class="tier-n">${tiers[d].length}</span></h4><p class="fd">${note}</p>
        <ul class="ready">${tiers[d].slice(0, max).map(i => readyLi(i, false)).join('')}</ul>
        ${tiers[d].length > max ? `<p class="fd">…and ${tiers[d].length - max} more.</p>` : ''}</li>` : '').join('')}</ol></div>`);
  } else if (ready.length) {
    const shown = ready.slice(0, 10);
    cards.push(`<div class="fcard wide"><h3>You can get these now <span class="fcount">${ready.length}</span></h3>
      <ul class="ready">${shown.map(readyLi).join('')}</ul>
      ${ready.length > shown.length ? `<p class="fd">…and ${ready.length - shown.length} more. Rows marked “You can get this now” below.</p>` : ''}</div>`);
  }

  // 5. Shopping: what the things you can buy now cost, against the Geo you carry
  const sh = shopList(m);
  if (sh.now.length) cards.push(`<div class="fcard"><h3>Shopping <span class="fcount">${sh.now.length} to buy now</span></h3>
      <p class="ft"><span class="nb">${fmt(sh.needNow)}</span> Geo</p>
      <p class="fd">You carry ${fmt(sh.have)}${sh.relicValue ? ' with relics' : ''}: ${sh.have >= sh.needNow ? 'enough for all of it' : `${fmt(sh.needNow - sh.have)} short`}. <a href="#shops">Shopping list</a></p></div>`);

  // 6. The area with the most you can get right now
  const bestArea = areaList(m).find(a => a.ready);
  if (bestArea) cards.push(`<div class="fcard"><h3>Best area to visit <span class="fcount">${bestArea.ready} now</span></h3>
      <p class="ft"><a class="area-link" href="#areas" data-area="${esc(bestArea.name)}">${esc(bestArea.name)}</a></p>
      <p class="fd">${bestArea.ready} ${bestArea.ready === 1 ? 'thing' : 'things'} you can get there right now${bestArea.left > bestArea.ready ? `, ${bestArea.left - bestArea.ready} more for later` : ''}.
        <a href="#areas" data-area="${esc(bestArea.name)}">See the area</a></p></div>`);

  return `<section class="focus" id="focus">${renderSince(m)}<div class="cat-head"><h2>What to focus on next</h2>
    <span class="tally">Based on what this save has</span></div>
    <div class="fgrid flow">${cards.filter(c => !c.includes('fcard wide')).join('')}${cards.filter(c => c.includes('fcard wide')).join('')}</div></section>`;
}

function linkRow(it) {
  const a = [];
  if (it.map) a.push(`<a class="lk map" href="${esc(it.map)}" target="_blank" rel="noopener" aria-label="Show ${esc(it.name)} on the map">Map ↗</a>`);
  if (it.wiki) a.push(`<a class="lk" href="${esc(it.wiki)}" target="_blank" rel="noopener" aria-label="${esc(it.name)} on the wiki">Wiki ↗</a>`);
  return a.length ? `<div class="links">${a.join('')}</div>` : '';
}

/* ---------- tabs ---------- */
const TABS = [
  { id: 'next', label: 'Next steps', group: 'Plan' },
  { id: 'areas', label: 'By area', group: 'Plan' },
  { id: 'shops', label: 'Shops', group: 'Plan' },
  { id: 'upgrades', label: 'Abilities & upgrades', cats: ['equipment', 'spells', 'arts', 'dream', 'nail', 'ore'], group: 'Completion' },
  { id: 'charms', label: 'Charms', cats: ['charms'], group: 'Completion' },
  { id: 'masks', label: 'Masks & vessels', cats: ['masks', 'vessels'], group: 'Completion' },
  { id: 'bosses', label: 'Bosses & endings', cats: ['bosses', 'dreamers', 'warriors'], group: 'Completion' },
  { id: 'trials', label: 'Trials & Godhome', cats: ['colosseum', 'grimm', 'godhome'], group: 'Completion' },
  { id: 'grubs', label: 'Grubs', cats: ['grubs'], group: 'Completion' },
  { id: 'journal', label: 'Journal', group: 'More' },
  { id: 'achievements', label: 'Achievements', group: 'More' },
];
const TAB_OF_CAT = Object.fromEntries(TABS.flatMap(t => (t.cats || []).map(c => [c, t.id])));
try { const t = (location.hash || '').slice(1) || localStorage.getItem('hkshk-tab'); if (TABS.some(x => x.id === t)) state.tab = t; } catch (e) {}
state.tab = state.tab || 'next';
try { state.area = localStorage.getItem('hkshk-area') || ''; } catch (e) { state.area = ''; }
state.areaAll = false;

function showTab(id, scroll) {
  if (!TABS.some(t => t.id === id)) return;
  state.tab = id;
  try { localStorage.setItem('hkshk-tab', id); } catch (e) {}
  try { if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id); } catch (e) { /* sandboxed frame */ }
  document.querySelectorAll('#tabs .tab').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === id));
  document.querySelectorAll('#sidenav .side-tab').forEach(b => b.setAttribute('aria-current', b.dataset.tab === id ? 'page' : 'false'));
  document.querySelectorAll('#ledger .tabpane').forEach(p => { p.hidden = !state.q && p.dataset.tab !== id; });
  updateCount();
  scrollTabIntoView();
  if (scroll) $('#tabs').scrollIntoView({ block: 'nearest' });
}
// Bring any element into view, switching to the tab that holds it first.
function revealElement(el) {
  const pane = el.closest('.tabpane');
  if (pane && pane.hidden) showTab(pane.dataset.tab);
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
// Keep the selected tab visible in the sideways-scrolling tab bar (phones).
// The tab row slides: arrows at its ends when it overflows, the mouse wheel and a drag scroll it sideways.
function tabArrows() {
  const bar = $('#tabs');
  if (!bar) return;
  const more = bar.scrollWidth > bar.clientWidth + 2;
  const atStart = bar.scrollLeft <= 2, atEnd = bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 2;
  $('#tabs-prev').hidden = !more || atStart;
  $('#tabs-next').hidden = !more || atEnd;
  bar.classList.toggle('fade-l', more && !atStart);
  bar.classList.toggle('fade-r', more && !atEnd);
}
// Go to the tab before or after the current one (swipes on phones).
function stepTab(d) {
  const i = TABS.findIndex(t => t.id === state.tab), n = TABS[i + d];
  if (!n) return;
  showTab(n.id);
  const bar = $('.tools-bar');
  if (bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ block: 'start' });
}
// Keep the selected tab visible in the sideways-scrolling tab bar (phones).
function scrollTabIntoView() {
  const bar = $('#tabs'), b = bar && bar.querySelector('.tab[aria-selected="true"]');
  if (b) {   // centre the open tab when it is out of view (on-screen boxes: the row sits inside the arrows' wrapper)
    const br = bar.getBoundingClientRect(), r = b.getBoundingClientRect();
    if (br.width && (r.left < br.left + 8 || r.right > br.right - 8)) bar.scrollTo({ left: bar.scrollLeft + (r.left + r.width / 2) - (br.left + br.width / 2), behavior: 'instant' });
  }
  tabArrows();
}
function updateCount() {
  const panes = [...document.querySelectorAll('#ledger .tabpane')].filter(p => !p.hidden);
  const n = panes.reduce((s, p) => s + p.querySelectorAll('li.item, li.buy').length, 0);
  $('#count').textContent = state.q ? `${n} found` : state.tab === 'next' ? '' : state.filter === 'missing' ? `${n} left here` : `${n} shown`;
}

function catSection(k) {
  const rows = k.items.filter(matches);
  let body = '';
  if (k.id === 'grubs' && rows.length) {
    // Grubs by area, so you can sweep one place at a time
    const areas = [...new Set(k.items.map(i => i.area || 'Elsewhere'))].sort();
    body = areas.map(a => {
      const r = rows.filter(i => (i.area || 'Elsewhere') === a);
      const all = k.items.filter(i => (i.area || 'Elsewhere') === a), d = all.filter(i => i.status === true).length;
      return r.length ? `<h3 class="sub-h">${esc(a)} <span class="sub-n">${d} / ${all.length}</span></h3><ul class="items">${r.map(itemRow).join('')}</ul>` : '';
    }).join('');
  } else if (rows.length) {
    body = `<ul class="items">${rows.map(itemRow).join('')}</ul>`;
  }
  if (!body) body = `<p class="empty">${k.full ? 'All collected.' : 'Nothing matches the filter.'}</p>`;
  const tally = k.pctMax ? `<b>${k.count}</b> / ${k.max} ${esc(k.unit)} · ${Math.max(0, k.pct)} of ${k.pctMax}%`
    : `<b>${k.count}</b> / ${k.max} ${esc(k.unit)} · helper, 0%`;
  return `<section class="cat" id="${k.id}"><div class="cat-head"><h2>${esc(k.title)}</h2>
    <span class="tally">${tally}</span></div>
    ${k.note ? `<p class="cat-note">${esc(k.note)}</p>` : ''}${body}</section>`;
}

const WIKI_IMG = 'https://cdn.wikimg.net/en/hkwiki/images/';
function journalPic(e) {
  if (!e.img) return '<span class="jpic none" aria-hidden="true"></span>';
  const file = e.img.split('/').pop();
  return `<img class="jpic" src="${WIKI_IMG}thumb/${esc(e.img)}/60px-${esc(file)}" srcset="${WIKI_IMG}${esc(e.img)} 2x" width="52" height="52" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'jpic none'}))">`;
}
function journalPlaces(e) {
  if (!e.places.length) return '';
  return `<div class="place sm jpl">${e.places.map(r => `<a class="pl-r" href="#areas" data-area="${esc(r)}" title="Everything in ${esc(r)}">${esc(r)}</a>`).join('')}${e.more ? `<span class="pl-d">+${e.more} more</span>` : ''}</div>`;
}

/* ---------- the game's own map, drawn from its room outlines ---------- */
// MAPROOMS.rooms: {Room: [centre x, centre y, width, height, region index]} from the pause map (Game_Map_Hornet);
// spots are placed the way the game places Hornet on it (GameMap.GetMapPosition).
const MAPD = typeof MAPROOMS !== 'undefined' ? MAPROOMS : null;
let mapAll = null;
function mapBounds() {
  if (!mapAll) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const r of Object.values(MAPD.rooms)) {
      x0 = Math.min(x0, r[0] - r[2] / 2); x1 = Math.max(x1, r[0] + r[2] / 2); y0 = Math.min(y0, r[1] - r[3] / 2); y1 = Math.max(y1, r[1] + r[3] / 2);
    }
    mapAll = [x0 - 0.5, y0 - 0.5, x1 + 0.5, y1 + 0.5];
  }
  return mapAll;
}
// MAPART: the pause map drawn from the game's own room sprites (tools/make_map_tiles.py): one low-detail image of the
// whole map plus 512 px tiles at two sharper levels, placed in the same map units as the rooms and spots.
const MAPA = typeof MAPART !== 'undefined' ? MAPART : null;
if (MAPA) MAPA.levels.forEach(l => { l.set = new Set(l.have); });
function mapArt(x0, y0, x1, y1, pxw) {
  if (!MAPA) return '';
  const [X0, Y0, X1, Y1] = MAPA.bounds;
  let out = `<image href="${MAPA.low}" x="${X0}" y="${-Y1}" width="${(X1 - X0).toFixed(4)}" height="${(Y1 - Y0).toFixed(4)}" preserveAspectRatio="none"/>`;
  const need = pxw / (x1 - x0) * Math.min(2, devicePixelRatio || 1);   // screen pixels per map unit
  const li = need > 70 ? 1 : need > 30 ? 0 : -1;
  if (li >= 0) {
    const lv = MAPA.levels[li], t = MAPA.tile / lv.s;
    const c0 = Math.max(0, Math.floor((x0 - X0) / t)), c1 = Math.min(lv.cols - 1, Math.floor((x1 - X0) / t));
    const r0 = Math.max(0, Math.floor((Y1 - y1) / t)), r1 = Math.min(lv.rows - 1, Math.floor((Y1 - y0) / t));
    if ((c1 - c0 + 1) * (r1 - r0 + 1) <= 80) {
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (!lv.set.has(c + '_' + r)) continue;
        const tw = Math.min(MAPA.tile, lv.w - c * MAPA.tile) / lv.s, th = Math.min(MAPA.tile, lv.h - r * MAPA.tile) / lv.s;
        out += `<image href="${MAPA.base}${li + 1}/${c}_${r}.webp?v=${MAPA.v}" x="${(X0 + c * t).toFixed(4)}" y="${(-Y1 + r * t).toFixed(4)}" width="${tw.toFixed(4)}" height="${th.toFixed(4)}" preserveAspectRatio="none"/>`;
      }
    }
  }
  return `<g class="art">${out}</g>`;
}
function regionOfRoom(room) {
  const r = MAPD && MAPD.rooms[room];
  return r && r[4] >= 0 ? MAPD.regions[r[4]][0] : '';
}
// A map box is 16:9 on the page; in full screen it takes the window's shape.
function mapAspect(key) {
  return state.mapBig === key ? Math.max(0.5, innerWidth * 0.94 / Math.max(220, innerHeight * 0.94 - 120)) : 16 / 9;
}
function shapeView(cx, cy, w, h, aspect) {
  if (w / h < aspect) w = h * aspect; else h = w / aspect;
  return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
}
function wholeView(aspect) {
  const [x0, y0, x1, y1] = mapBounds();
  return shapeView((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, aspect);
}
// the spots with some of the map around them
function fitView(spots, aspect) {
  if (!spots.length) return wholeView(aspect);
  const xs = spots.map(s => s.x), ys = spots.map(s => s.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pad = Math.max(1.6, 0.18 * Math.max(x1 - x0, y1 - y0));
  return shapeView((x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0 + 2 * pad, 9), Math.max(y1 - y0 + 2 * pad, 9 / aspect), aspect);
}
// keep the view on the map and between a room or two wide and a bit more than the whole map
function clampView(v) {
  const [X0, Y0, X1, Y1] = mapBounds();
  let w = v[2] - v[0], h = v[3] - v[1];
  const aspect = w / h, maxW = Math.max(X1 - X0, (Y1 - Y0) * aspect) * 1.3, minW = 1.2;
  const f = w > maxW ? maxW / w : w < minW ? minW / w : 1;
  w *= f; h *= f;
  const cx = Math.min(X1, Math.max(X0, (v[0] + v[2]) / 2)), cy = Math.min(Y1, Math.max(Y0, (v[1] + v[3]) / 2));
  return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
}
// spots: [{x, y, cls, title}]. Opens on the spots; dragging and zooming change state.mapView for that map.
function miniMap(spots, label, key) {
  if (!MAPD) return '';
  const [x0, y0, x1, y1] = (key && state.mapView.get(key)) || fitView(spots, mapAspect(key));
  const prev = key && document.querySelector(`svg.minimap[data-mapkey="${CSS.escape(key)}"]`);
  const pxw = (prev && prev.getBoundingClientRect().width) || (state.mapBig === key ? innerWidth * 0.94 : Math.min(innerWidth, 1000));
  const w = x1 - x0, h = y1 - y0, u = Math.max(w, h);
  const hot = new Set(spots.map(s => s.room).filter(Boolean));
  const rects = Object.entries(MAPD.rooms).filter(([, r]) => r[0] + r[2] / 2 > x0 && r[0] - r[2] / 2 < x1 && r[1] + r[3] / 2 > y0 && r[1] - r[3] / 2 < y1)
    .map(([n, r]) => `<rect${hot.has(n) ? ' class="hot"' : ''} x="${(r[0] - r[2] / 2).toFixed(3)}" y="${(-r[1] - r[3] / 2).toFixed(3)}" width="${r[2]}" height="${r[3]}"><title>${esc(n)}</title></rect>`).join('');
  const ppu = Math.max(pxw / w, 1);   // screen pixels per map unit: labels and dots keep one size on screen at any zoom
  const fs = (pxw < 500 ? 11.5 : 13.5) / ppu;
  const labels = MAPD.regions.filter(([, x, y]) => x > x0 && x < x1 && y > y0 && y < y1)
    .map(([n, x, y]) => `<text x="${x}" y="${-y}" font-size="${fs.toFixed(3)}">${esc(n)}</text>`).join('');
  const r = (pxw < 500 ? 5 : 6) / ppu;
  const named = ppu > 30;   // close enough in: write names next to the dots that have one
  const dots = spots.map(s => `<g class="sp ${s.cls || ''}"${s.goto ? ` data-goto-row="${esc(s.goto)}"` : ''}><circle class="halo" cx="${s.x}" cy="${-s.y}" r="${(r * 2.1).toFixed(3)}"/><circle cx="${s.x}" cy="${-s.y}" r="${r.toFixed(3)}"/><title>${esc(s.title || '')}</title></g>`).join('')
    + (named ? spots.filter(s => s.label).map(s => `<text class="splabel" x="${(s.x + r * 1.9).toFixed(3)}" y="${(-s.y).toFixed(3)}" font-size="${(12 / ppu).toFixed(4)}">${esc(s.label)}</text>`).join('') : '');
  return `<svg class="minimap${MAPA ? ' has-art' : ''}" data-mapkey="${esc(key || '')}" data-view="${[x0, y0, x1, y1].map(v => v.toFixed(3)).join(',')}" viewBox="${x0.toFixed(3)} ${(-y1).toFixed(3)} ${w.toFixed(3)} ${h.toFixed(3)}" preserveAspectRatio="xMidYMid slice" tabindex="0" role="application" aria-label="${esc(label || 'Map')}. Drag to move, plus and minus or the mouse wheel to zoom, arrow keys to move.">
    ${mapArt(x0, y0, x1, y1, pxw)}<g class="rooms">${rects}</g><g class="rlabels">${labels}</g><g class="spots">${dots}</g></svg>`;
}
const mapStore = new Map();   // what each open map shows, to redraw it in place
function mapPanel(key, spots, opts = {}) {
  mapStore.set(key, { spots, opts });
  const big = state.mapBig === key;
  const byRoom = [];
  spots.forEach(s => { const g = byRoom.find(x => x.room === s.room); if (g) g.n++; else if (s.room) byRoom.push({ room: s.room, n: 1 }); });
  const k = esc(key);
  return `<div class="mapbox${big ? ' big' : ''}" data-mapfor="${k}"${big ? ' role="dialog" aria-modal="true" aria-label="Map, full screen"' : ''}>
    <div class="map-stage">
      ${miniMap(spots, opts.label, key)}
      <div class="map-ctl" role="group" aria-label="Map controls">
        <button type="button" data-mapact="in" data-key="${k}" title="Zoom in" aria-label="Zoom in">+</button>
        <button type="button" data-mapact="out" data-key="${k}" title="Zoom out" aria-label="Zoom out">−</button>
        <button type="button" data-mapact="fit" data-key="${k}" title="Back to the dots" aria-label="Back to the dots"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="7.5" fill="none"/></svg></button>
        <button type="button" data-mapact="whole" data-key="${k}" title="Whole map" aria-label="Whole map"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" fill="none"/></svg></button>
        <button type="button" data-mapact="big" data-key="${k}" title="${big ? 'Close full screen (Esc)' : 'Full screen'}" aria-label="${big ? 'Close full screen' : 'Full screen'}">${big ? '✕' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none"/></svg>'}</button>
      </div>
      <div class="map-hint" aria-hidden="true">Drag to move · ${matchMedia('(pointer: coarse)').matches ? 'pinch' : 'scroll'} to zoom</div>
    </div>
    <div class="map-foot">
      ${opts.legend || ''}
      ${opts.rooms === false ? '' : `<span class="map-rooms">${byRoom.slice(0, 12).map(g => `<span title="${esc(regionOfRoom(g.room))}">${esc(g.room)}${g.n > 1 ? ` ×${g.n}` : ''}</span>`).join('')}${byRoom.length > 12 ? `<span>+${byRoom.length - 12} more rooms</span>` : ''}</span>`}
      ${opts.pd ? `<a class="lk map" href="https://pindrop.gg/hollow-knight-silksong/map?marker=${esc(opts.pd)}" target="_blank" rel="noopener">PinDrop ↗</a>` : ''}
    </div>
    <p class="map-note">${esc(opts.note || 'Dots are where the game places them in each room, on the game’s own map.')}</p></div>`;
}

/* moving the map: drag, pinch, wheel (once the map is clicked, or in full screen), double-click, keys, buttons */
const mapSvg = key => document.querySelector(`svg.minimap[data-mapkey="${CSS.escape(key)}"]`);
const viewOf = svg => svg.dataset.view.split(',').map(Number);
function mapScale(svg, v) {   // screen pixels per map unit and the offsets of the shown area (slice)
  const b = svg.getBoundingClientRect(), w = v[2] - v[0], h = v[3] - v[1], sc = Math.max(b.width / w, b.height / h);
  return { b, sc, ox: (b.width - w * sc) / 2, oy: (b.height - h * sc) / 2 };
}
function setMapView(svg, v, redraw) {
  v = clampView(v);
  svg.setAttribute('viewBox', `${v[0].toFixed(4)} ${(-v[3]).toFixed(4)} ${(v[2] - v[0]).toFixed(4)} ${(v[3] - v[1]).toFixed(4)}`);
  svg.dataset.view = v.map(n => n.toFixed(4)).join(',');
  state.mapView.set(svg.dataset.mapkey, v);
  if (redraw) redrawMapSoon(svg.dataset.mapkey);
}
let mapRedrawT = 0;
const mapDrag = { key: '', pts: new Map(), anchor: [], view: null, moved: false, tap: null };
function redrawMapSoon(key, now) { clearTimeout(mapRedrawT); mapRedrawT = setTimeout(() => redrawMap(key), now ? 0 : 180); }
function redrawMap(key) {   // new tiles, dot and label sizes for the view
  if (mapDrag.pts.size) return redrawMapSoon(key);
  const svg = mapSvg(key), ent = mapStore.get(key);
  if (!svg || !ent) return;
  const focused = document.activeElement === svg;
  svg.outerHTML = miniMap(ent.spots, ent.opts.label, key);
  if (focused) mapSvg(key).focus({ preventScroll: true });
}
function zoomMap(svg, f, cx, cy) {   // f < 1 zooms in, around a screen point or the centre
  const v = viewOf(svg);
  let px = (v[0] + v[2]) / 2, py = (v[1] + v[3]) / 2;
  if (cx != null) { const m = mapScale(svg, v); px = v[0] + (cx - m.b.left - m.ox) / m.sc; py = v[3] - (cy - m.b.top - m.oy) / m.sc; }
  setMapView(svg, [px - (px - v[0]) * f, py - (py - v[1]) * f, px + (v[2] - px) * f, py + (v[3] - py) * f], true);
}
function flashMapHint(svg, text) {
  const h = svg.parentElement.querySelector('.map-hint');
  if (!h) return;
  h.textContent = text; h.classList.add('flash');
  clearTimeout(h._t); h._t = setTimeout(() => h.classList.remove('flash'), 1400);
}
function toggleBigMap(key) {
  const opening = state.mapBig !== key;
  if (state.mapBig && state.mapBig !== key) { const old = state.mapBig; state.mapBig = null; const e = mapStore.get(old), bx = document.querySelector(`.mapbox[data-mapfor="${CSS.escape(old)}"]`); if (e && bx) bx.outerHTML = mapPanel(old, e.spots, e.opts); }
  state.mapBig = opening ? key : null;
  const v = state.mapView.get(key);
  if (v) {   // keep the middle and the width, take the new shape
    const w = v[2] - v[0];
    state.mapView.set(key, shapeView((v[0] + v[2]) / 2, (v[1] + v[3]) / 2, w, w / mapAspect(key), mapAspect(key)));
  }
  document.body.classList.toggle('map-open', opening);
  const ent = mapStore.get(key), box = document.querySelector(`.mapbox[data-mapfor="${CSS.escape(key)}"]`);
  if (ent && box) box.outerHTML = mapPanel(key, ent.spots, ent.opts);
  requestAnimationFrame(() => { const s = mapSvg(key); if (s) { redrawMap(key); const n = mapSvg(key); if (n) n.focus({ preventScroll: true }); } });
}
function setupMaps() {
  document.addEventListener('pointerdown', e => {
    const svg = e.target.closest('svg.minimap[data-mapkey]');
    if (!svg || e.button > 0) return;
    if (mapDrag.key !== svg.dataset.mapkey) mapDrag.pts.clear();
    svg.focus({ preventScroll: true });
    try { svg.setPointerCapture(e.pointerId); } catch (err) {}
    mapDrag.key = svg.dataset.mapkey;
    mapDrag.pts.set(e.pointerId, [e.clientX, e.clientY]);
    mapDrag.anchor = [...mapDrag.pts.values()].map(p => [...p]);
    mapDrag.view = viewOf(svg);
    if (mapDrag.pts.size === 1) { mapDrag.moved = false; mapDrag.tap = e.target.closest('[data-goto-row]'); }
    svg.classList.add('grabbing');
  });
  document.addEventListener('pointermove', e => {
    if (!mapDrag.pts.has(e.pointerId)) return;
    const svg = mapSvg(mapDrag.key);
    if (!svg) return;
    mapDrag.pts.set(e.pointerId, [e.clientX, e.clientY]);
    const P = [...mapDrag.pts.values()], A = mapDrag.anchor, v = mapDrag.view, m = mapScale(svg, v);
    if (P.length === 1 && A.length === 1) {
      const dx = P[0][0] - A[0][0], dy = P[0][1] - A[0][1];
      if (Math.abs(dx) + Math.abs(dy) > 4) mapDrag.moved = true;
      if (mapDrag.moved) setMapView(svg, [v[0] - dx / m.sc, v[1] + dy / m.sc, v[2] - dx / m.sc, v[3] + dy / m.sc]);
    } else if (P.length >= 2 && A.length >= 2) {   // pinch: the map point under the fingers stays under them
      const d0 = Math.hypot(A[0][0] - A[1][0], A[0][1] - A[1][1]) || 1, d1 = Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) || 1;
      const f = d0 / d1, w = (v[2] - v[0]) * f, h = (v[3] - v[1]) * f, nsc = m.sc / f;
      const ax = (A[0][0] + A[1][0]) / 2, ay = (A[0][1] + A[1][1]) / 2, bx = (P[0][0] + P[1][0]) / 2, by = (P[0][1] + P[1][1]) / 2;
      const px = v[0] + (ax - m.b.left - m.ox) / m.sc, py = v[3] - (ay - m.b.top - m.oy) / m.sc;
      const x0 = px - (bx - m.b.left - (m.b.width - w * nsc) / 2) / nsc, y1 = py + (by - m.b.top - (m.b.height - h * nsc) / 2) / nsc;
      mapDrag.moved = true;
      setMapView(svg, [x0, y1 - h, x0 + w, y1]);
    }
  });
  const end = e => {
    if (!mapDrag.pts.has(e.pointerId)) return;
    mapDrag.pts.delete(e.pointerId);
    const svg = mapSvg(mapDrag.key);
    if (mapDrag.pts.size) { mapDrag.anchor = [...mapDrag.pts.values()].map(p => [...p]); if (svg) mapDrag.view = viewOf(svg); return; }
    if (svg) svg.classList.remove('grabbing');
    if (mapDrag.moved) redrawMapSoon(mapDrag.key, true);
    else if (mapDrag.tap) {   // a tap on a dot that has a row: go to it
      const id = mapDrag.tap.dataset.gotoRow;
      mapDrag.tap = null;
      if (state.mapBig) toggleBigMap(state.mapBig);
      // the search's jump: it switches to Everything when the row is hidden by To do, and to the right tab
      const en = searchIndex(state.slots[state.active].model).find(x => x.target === id);
      if (en) goTo(en);
      else { const row = document.getElementById(id); if (row) { revealElement(row); row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 1600); } }
    }
  };
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
  document.addEventListener('wheel', e => {
    const svg = e.target.closest('svg.minimap[data-mapkey]');
    if (!svg) return;
    if (document.activeElement !== svg && state.mapBig !== svg.dataset.mapkey) { flashMapHint(svg, 'Click the map first, then scroll to zoom'); return; }
    e.preventDefault();
    zoomMap(svg, Math.exp((e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY) * 0.0016), e.clientX, e.clientY);
  }, { passive: false });
  document.addEventListener('dblclick', e => {
    const svg = e.target.closest('svg.minimap[data-mapkey]');
    if (svg) { e.preventDefault(); zoomMap(svg, e.shiftKey ? 2 : 0.5, e.clientX, e.clientY); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && state.mapBig) { e.preventDefault(); toggleBigMap(state.mapBig); return; }
    const svg = e.target.closest && e.target.closest('svg.minimap[data-mapkey]');
    if (!svg || e.ctrlKey || e.metaKey || e.altKey) return;
    const v = viewOf(svg), w = v[2] - v[0], h = v[3] - v[1];
    const pan = { ArrowLeft: [-0.15 * w, 0], ArrowRight: [0.15 * w, 0], ArrowUp: [0, 0.15 * h], ArrowDown: [0, -0.15 * h] }[e.key];
    if (pan) { e.preventDefault(); setMapView(svg, [v[0] + pan[0], v[1] + pan[1], v[2] + pan[0], v[3] + pan[1]], true); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomMap(svg, 0.7); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomMap(svg, 1 / 0.7); }
    else if (e.key === '0') { e.preventDefault(); state.mapView.delete(svg.dataset.mapkey); redrawMap(svg.dataset.mapkey); }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-mapact]');
    if (!b) return;
    const key = b.dataset.key, svg = mapSvg(key), act = b.dataset.mapact;
    if (!svg) return;
    if (act === 'in') zoomMap(svg, 0.6);
    else if (act === 'out') zoomMap(svg, 1 / 0.6);
    else if (act === 'fit') { state.mapView.delete(key); redrawMap(key); }
    else if (act === 'whole') setMapView(svg, wholeView(mapAspect(key)), true);
    else if (act === 'big') toggleBigMap(key);
  });
  addEventListener('resize', () => { if (state.mapBig) redrawMapSoon(state.mapBig); });
}
function journalSpots(e) {
  // a 4th value marks a room that is not on the game's map: the dot is its entrance (from PinDrop's pin)
  return e.spots.map(([room, x, y, near]) => ({ room, x, y, cls: near ? 'near' : '', near: !!near,
    title: `${e.name}: ${room}${regionOfRoom(room) ? ', ' + regionOfRoom(room) : ''}${near ? ' (room not on the game’s map: the dot is its entrance)' : ''}` }));
}
function mapToggle(key, label, has) {
  if (!has || !MAPD) return '';
  const open = state.maps.has(key);
  return `<button type="button" class="lk map" data-maptoggle="${esc(key)}" aria-expanded="${open}">${open ? 'Hide map' : label || 'Map'}</button>`;
}


/* ---------- Hunter's Journal ---------- */
function journalRow(e) {
  const st = e.status ? 'done' : 'missing';
  const chips = (e.ghost ? '<span class="chip">Warrior Dream</span>' : '') + (e.grimm ? '<span class="chip">Grimm Troupe</span>' : '');
  const left = Math.max(0, e.need - e.kills);
  const prog = e.need === 0 ? (e.recorded ? 'filled in with the journal' : 'filled in when you get the journal')
    : `<b>${e.kills}</b> / ${e.need} ${e.need === 1 ? 'kill' : 'kills'}${e.status ? ' · notes complete' : e.recorded ? ` · ${left} to go for the notes` : ' · not recorded yet'}`;
  return `<li class="item jrow ${st}" id="${rowId(e)}">
    <span class="mk" aria-label="${st}"></span>
    <div class="jbody">${journalPic(e)}<div>
      <div class="nm">${esc(e.name)}${chips}</div>
      ${journalPlaces(e)}
      <div class="jprog"><span class="bar"><i style="width:${e.need ? Math.min(100, 100 * e.kills / e.need).toFixed(1) : e.recorded ? 100 : 0}%"></i></span><span>${prog}</span></div></div></div>
    <div class="where"><span class="jn">#${e.n}</span>
      <div class="links">${mapToggle(e.key, 'Map', e.spots.length)}</div></div>
    ${state.maps.has(e.key) && e.spots.length ? mapPanel(e.key, journalSpots(e), { label: `Where ${e.name} lives`,
      legend: e.spots.some(x => x[3]) ? '<span class="map-legend"><i class="lg"></i>exact spot<i class="lg near"></i>the way in (room not on the map)</span>' : '',
      note: `Each dot is one ${e.name} where the game places it${e.spotsMore ? ` (the first ${e.spots.length} of ${e.spots.length + e.spotsMore})` : ''}.${e.spots.some(x => x[3]) ? ' Rooms that are not on the game’s map (arenas, dreams, the Colosseum) show the way in.' : ''}` }) : ''}</li>`;
}
function renderJournal(m) {
  const list = m.journal || [];
  if (!list.length) return '';
  const rec = list.filter(e => e.recorded).length, done = list.filter(e => e.status).length;
  const close = list.filter(e => e.recorded && !e.status && e.need > 0).sort((a, b) => (a.need - a.kills) - (b.need - b.kills));
  const rows = list.filter(matches);
  const sorted = state.jsort === 'left' ? [...rows].sort((a, b) => (a.status - b.status) || (b.recorded - a.recorded) || ((a.need - a.kills) - (b.need - b.kills)) || a.n - b.n) : rows;
  return `<section class="cat" id="journal-list"><div class="cat-head"><h2>Hunter’s Journal</h2>
      <span class="tally"><b>${done}</b> / ${list.length} entries complete</span></div>
    <div class="fishhead jhead"><div class="fh-num"><b>${done}</b><span>/ ${list.length} complete</span></div>
      <div class="fh-bar"><div class="bar big"><i style="width:${(100 * done / Math.max(1, list.length)).toFixed(1)}%"></i></div></div>
      <div class="fh-stats"><span class="fstat${m.hunterMark ? ' ok' : ''}">${m.hunterMark ? '✓' : '○'} Hunter’s Mark <i>${m.hunterMark ? 'received from the Hunter' : 'complete every entry’s notes, then see the Hunter in Greenpath'}</i></span>
        <span class="fstat"><i>${rec} recorded · ${done} with notes complete</i></span></div>
      ${close.length ? `<p class="fwait">Closest to complete: ${close.slice(0, 4).map(e => `<a href="#${rowId(e)}" data-goto="${esc(rowId(e))}">${esc(e.name)}</a> (${e.need - e.kills} to go)`).join(', ')}.</p>` : ''}</div>
    <div class="fishlist-head"><p class="cat-note">Every entry in the game’s own order with this save’s kills. The entry fills in at the first kill; its notes open at the kill count.</p>
      <div class="seg" id="jsort" role="group" aria-label="Order">
        <button type="button" data-s="order" aria-pressed="${state.jsort !== 'left'}">Journal order</button>
        <button type="button" data-s="left" aria-pressed="${state.jsort === 'left'}">Closest first</button></div></div>
    ${sorted.length ? `<ul class="items">${sorted.map(journalRow).join('')}</ul>` : '<p class="empty">Every entry complete. Choose Everything to see them.</p>'}</section>`;
}

/* ---------- bosses on the map ---------- */
// A boss's spot is its journal entry's (matched by the save flag that checks it), in the boss's own region when it has several.
// Hornet is one journal entry for two fights, each checked by its own flag and fought in its own room.
const BOSS_ENTRY = { hornet1Defeated: ['killedHornet', 'Fungus1_04'], hornetOutskirtsDefeated: ['killedHornet', 'Deepnest_East_Hornet'] };
function bossSpot(b, m) {
  const flag = b.chk && b.chk[0] === 'flag' ? b.chk[1] : '';
  const [field, room] = BOSS_ENTRY[flag] || [flag, ''];
  const je = field && (m.journal || []).find(e => e.killedField === field);
  if (!je || !je.spots.length) return null;
  const reg = regionsOf(b.area || '')[0];
  const s = (room && je.spots.find(x => x[0] === room)) || je.spots.find(x => regionOfRoom(x[0]) === reg && !x[3]) || je.spots.find(x => !x[3]) || je.spots[0];
  return { room: s[0], x: s[1], y: s[2], near: !!s[3] };
}
function bossMap(m) {
  if (!MAPD) return '';
  const all = m.cats.filter(k => k.id === 'bosses' || k.id === 'warriors').flatMap(k => k.items);
  const spots = all.map(b => {
    const p = bossSpot(b, m);
    if (!p) return null;
    const st = b.status === true ? 'defeated' : b.ready ? 'you can fight it now' : `locked for now${b.missingNeeds && b.missingNeeds.length ? ': needs ' + b.missingNeeds.map(n => NEEDS[n] ? NEEDS[n].label : n).join(', ') : ''}`;
    return { ...p, cls: b.status === true ? 'done' : b.ready ? '' : 'dim', label: b.name, goto: rowId(b),
      title: `${b.name}, ${p.room}${regionOfRoom(p.room) ? ' (' + regionOfRoom(p.room) + ')' : ''}: ${st}${p.near ? '. Its arena is not on the game’s map, so the dot is the way in.' : ''}` };
  }).filter(Boolean);
  const done = all.filter(b => b.status === true).length;
  return `<section class="cat" id="boss-map"><div class="cat-head"><h2>Where the bosses are</h2><span class="tally"><b>${done}</b> / ${all.length} defeated</span></div>
    ${mapPanel('bosses:all', spots, { label: 'Where every boss is fought', rooms: false,
    legend: `<span class="map-legend"><i class="lg done"></i>defeated (${done})<i class="lg"></i>can fight now (${all.filter(b => b.status !== true && b.ready).length})<i class="lg dim"></i>locked for now (${all.filter(b => b.status !== true && !b.ready).length})</span>`,
    note: `Every boss and warrior dream where you fight it (${spots.length} of ${all.length} placed). Zoom in to see their names; tap a dot to go to that boss. Dreams and arenas that are not on the game’s map show the way in.` })}</section>`;
}

function renderLedger(m) {
  const panes = {}, left = {};
  const add = (tab, html, todo) => { panes[tab] = (panes[tab] || '') + html; left[tab] = (left[tab] || 0) + (todo || 0); };
  add('bosses', bossMap(m));
  for (const k of m.cats) if (TAB_OF_CAT[k.id]) add(TAB_OF_CAT[k.id], catSection(k), k.items.filter(i => i.status !== true).length);
  add('journal', renderJournal(m), (m.journal || []).filter(e => !e.status).length);

  const endRows = m.endings.filter(e => (state.filter !== 'missing' || e.status !== true) && (!state.q || matches(e)));
  add('bosses', `<section class="cat" id="endings"><div class="cat-head"><h2>Endings</h2>
    <span class="tally">${m.endings.filter(e => e.status === true).length} / ${m.endings.length} seen on this save</span></div>
    <p class="cat-note">${esc(ENDING_NOTE)}</p>
    ${endRows.length ? `<ul class="items">${endRows.map(itemRow).join('')}</ul>` : '<p class="empty">All seen.</p>'}</section>`);

  // Achievements
  const ach = (m.ach || []).filter(a => {
    if (state.filter === 'missing' && a.got) return false;
    if (!state.q) return true;
    const hay = [a.name, a.desc, a.prog].join(' ').toLowerCase();
    return state.q.toLowerCase().split(/\s+/).every(w => hay.includes(w));
  });
  const rec = state.record;
  const achNote = rec
    ? `Ticks come from the game’s own record of what this account has unlocked (${esc(rec.name)}, read at ${esc(rec.loadedAt)}${rec.handle ? ', watched live' : ''}). New unlocks pop up here once the game saves.`
    : 'Open <b>shared.dat</b> as well (same folder as your saves) to see what your account has really unlocked. Without it, ticks show what this save has done.';
  const achRow = a => {
    const chip = a.status === 'unlocked' ? '<span class="chip unl">Unlocked</span>'
      : a.status === 'earned' ? '<span class="chip yellow">Done on this save</span>' : '';
    const steel = a.id.startsWith('STEELSOUL') ? '<span class="chip req">Steel Soul</span>' : '';
    const st = a.got ? 'done' : a.status === 'unknown' ? 'unknown' : 'missing';
    return `<li class="item ${st}${state.fresh.has(a.id) ? ' fresh' : ''}" id="ach-${a.id.toLowerCase()}">
      <span class="mk" aria-label="${st}"></span>
      <div><div class="nm">${esc(a.name)}${steel}${chip}</div><div class="how">${esc(a.desc)}</div>
        ${a.prog && !a.got ? `<div class="req">${esc(a.prog)}</div>` : ''}
        ${a.status === 'unknown' ? '<div class="req">The save alone can’t show this one. Open shared.dat to see it.</div>' : ''}</div>
      <div class="where"></div></li>`;
  };
  const gotN = (m.ach || []).filter(a => a.got).length;
  add('achievements', `<section class="cat" id="achievements"><div class="cat-head"><h2>Achievements</h2>
    <span class="tally"><b>${gotN}</b> / ${(m.ach || []).length} ${rec ? 'unlocked' : 'done'}</span></div>
    <p class="cat-note">${achNote}</p>
    ${ach.length ? `<ul class="items">${ach.map(achRow).join('')}</ul>` : '<p class="empty">All unlocked.</p>'}</section>`,
    (m.ach || []).length - gotN);

  add('areas', state.q ? '' : renderAreas(m));
  add('shops', state.q ? '' : renderShops(m), shopList(m).todo.length);
  add('next', state.q ? '' : (renderFocus(m) || '<p class="empty">Nothing left on the main route. Check the other tabs for anything still missing.</p>'));

  const ae = document.activeElement;
  let refocus = null;
  if (ae && ae !== document.body && (ae.closest('#ledger') || ae.closest('#tabs'))) {
    const tag = ae.tagName.toLowerCase() + (ae.classList[0] ? '.' + CSS.escape(ae.classList[0]) : '');
    const attr = ['data-area', 'data-tab', 'data-key', 'data-goto'].find(x => ae.hasAttribute(x));
    refocus = ae.id ? '#' + CSS.escape(ae.id) : attr ? `${tag}[${attr}="${CSS.escape(ae.getAttribute(attr))}"]` : null;
  }
  $('#tabs').innerHTML = TABS.map(t => `<button class="tab" type="button" role="tab" data-tab="${t.id}" aria-selected="${t.id === state.tab}">${esc(t.label)}${left[t.id] ? `<span class="tab-n">${left[t.id]}</span>` : ''}</button>`).join('');
  $('#ledger').innerHTML = TABS.map(t => `<div class="tabpane" data-tab="${t.id}" role="tabpanel"${!state.q && t.id !== state.tab ? ' hidden' : ''}>${panes[t.id] || ''}</div>`).join('');
  if (refocus) { const el = document.querySelector(refocus); if (el) el.focus({ preventScroll: true }); }
  $('#tabs').classList.toggle('searching', !!state.q);
  // The same tabs as a list down the left on wide screens, in groups
  let lastGroup = '';
  $('#sidenav').innerHTML = TABS.map(t => {
    const head = t.group && t.group !== lastGroup ? `<span class="side-h">${esc(t.group)}</span>` : '';
    lastGroup = t.group || lastGroup;
    return `${head}<button class="side-tab" type="button" data-tab="${t.id}" aria-current="${t.id === state.tab ? 'page' : 'false'}">
      <span>${esc(t.label)}</span>${left[t.id] ? `<span class="tab-n">${left[t.id]}</span>` : ''}</button>`;
  }).join('');
  $('#sidenav').classList.toggle('searching', !!state.q);
  tabArrows();
  updateCount();
  scrollTabIntoView();
}

/* ---------- loading saves ---------- */
function prettyName(name, perm) {
  const m = /user(\d)/.exec(name);
  return m ? `Slot ${m[1]}` : name;
}

function addSlot(name, save, handle) {
  const model = evaluate(save);
  const slot = { name, label: prettyName(name), model, handle, lastMod: 0, loadedAt: new Date().toLocaleTimeString() };
  const i = state.slots.findIndex(s => s.name === name);
  if (i >= 0) state.slots[i] = slot; else state.slots.push(slot);
  return slot;
}

function pickBest() {
  let best = 0, score = -1;
  state.slots.forEach((s, i) => {
    const v = (s.model.perm === 1 ? 1e6 : s.model.perm === 2 ? 5e5 : 0) + s.model.hours;
    if (v > score) { score = v; best = i; }
  });
  state.active = best;
}

function showError(msg) {
  const b = $('#banner');
  b.hidden = false; b.className = 'banner err'; b.textContent = msg;
}
function showInfo(msg) {
  const b = $('#banner');
  b.hidden = false; b.className = 'banner'; b.textContent = msg;
}
function clearBanner() { $('#banner').hidden = true; }

// shared.dat holds the game's own record of achievements unlocked on this account.
function setRecord(name, obj, handle, lastMod) {
  const keys = new Set((obj.pairs || []).filter(p => String(p.Value) === '1').map(p => p.Key));
  state.record = { name, keys, handle: handle || null, lastMod: lastMod || 0, loadedAt: new Date().toLocaleTimeString() };
}

async function loadFileList(files, handles) {
  const errors = [];
  const fresh = [];
  const saves = [];
  let gotRecord = false;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    if (!/\.(dat|json)$/i.test(f.name)) { errors.push(`${f.name}: pick userN.dat or shared.dat.`); continue; }
    try {
      const obj = SaveReader.read(await f.arrayBuffer());
      if (obj && Array.isArray(obj.pairs)) { setRecord(f.name, obj, handles ? handles[i] : null, f.lastModified); gotRecord = true; continue; }
      saves.push({ f, obj, handle: handles ? handles[i] : null });
    } catch (e) { errors.push(`${f.name}: ${e.message}`); }
  }
  if (saves.length && state.sample) { state.slots = []; state.sample = false; }
  for (const { f, obj, handle } of saves) {
    const s = addSlot(f.name, obj, handle);
    s.lastMod = f.lastModified;
    fresh.push(s);
  }
  const info = gotRecord && !saves.length && state.sample
    ? 'Achievements loaded from shared.dat. Now open your userN.dat too, to track a save.' : '';
  if (!state.slots.length) { loadSample(); }
  else {
    if (fresh.length) state.active = state.slots.indexOf(fresh[0]);
    if (fresh.length > 1) pickBest();
  }
  if (errors.length) showError(errors.join(' ')); else if (info) showInfo(info); else clearBanner();
  render();
  startWatch();
}

const canPickHandles = 'showOpenFilePicker' in window && window.self === window.top;
const isMac = () => /Macintosh|Mac OS X/.test(navigator.userAgent);
async function pickHandles() {
  try {
    const hs = await window.showOpenFilePicker({ multiple: true, id: 'hollow-knight-saves', startIn: 'documents' });
    const files = await Promise.all(hs.map(h => h.getFile()));
    HandleStore.save(hs);
    return loadFileList(files, hs);
  } catch (e) {
    if (e && e.name === 'AbortError') {
      // Chrome's "contains system files" refusal for ~/Library also lands here, looking like a cancel.
      if (isMac()) showInfo('If the browser said the folder “contains system files”: that is its rule for ~/Library on a Mac. Pick from the live copy in ~/HK Steel Heart Saves, or use Read once.');
      return;
    }
  }
  $('#file').click();
}
function openFiles() {
  // On a Mac, Chrome and Edge refuse to hand out files inside ~/Library, where the game saves. Offer the
  // helper's live copy (watchable) or a plain one-off read from the game's folder instead.
  if (canPickHandles && isMac()) {
    const p = $('#macpick');
    p.hidden = false;
    p.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    return;
  }
  if (canPickHandles) return pickHandles();
  $('#file').click();
}

function startWatch() {
  clearInterval(state.timer);
  if (!state.slots.some(s => s.handle) && !(state.record && state.record.handle)) return;
  state.timer = setInterval(async () => {
    let changed = false;
    for (const s of state.slots) {
      if (!s.handle) continue;
      try {
        const f = await s.handle.getFile();
        if (f.lastModified === s.lastMod) continue;
        const n = addSlot(s.name, SaveReader.read(await f.arrayBuffer()), s.handle);
        n.lastMod = f.lastModified; changed = true;
      } catch (e) { /* the game is mid-write; try again next tick */ }
    }
    const r = state.record;
    if (r && r.handle) {
      try {
        const f = await r.handle.getFile();
        if (f.lastModified !== r.lastMod) { setRecord(r.name, SaveReader.read(await f.arrayBuffer()), r.handle, f.lastModified); changed = true; }
      } catch (e) { /* mid-write */ }
    }
    if (changed) render();
  }, 2000);
}

function loadSample() {
  state.sample = true;
  state.slots = [];
  const s = { name: 'sample', label: 'Sample', model: evaluate(SAMPLE), handle: null, loadedAt: '' };
  state.slots.push(s); state.active = 0;
}

function copyText(btn) {
  const text = btn.previousElementSibling.textContent;
  const done = () => { const o = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = o), 1200); };
  try {
    navigator.clipboard.writeText(text).then(done, () => selectText(btn.previousElementSibling));
  } catch (e) { selectText(btn.previousElementSibling); }
}
function selectText(el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }

/* ---------- remember the last picked save (Chrome / Edge) ---------- */
const HandleStore = {
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('hk-steel-heart-tracker', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('handles');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  },
  async save(handles) {
    try {
      const db = await this.open();
      db.transaction('handles', 'readwrite').objectStore('handles').put(handles, 'last');
      if (canPickHandles) setTimeout(reopenLabel, 50);
    } catch (e) { /* storage blocked: nothing to remember */ }
  },
  async load() {
    try {
      const db = await this.open();
      return await new Promise(res => {
        const r = db.transaction('handles').objectStore('handles').get('last');
        r.onsuccess = () => res(r.result || null); r.onerror = () => res(null);
      });
    } catch (e) { return null; }
  },
};

async function reopenLabel() {
  const hs = await HandleStore.load();
  const btn = $('#reopen');
  if (!hs || !hs.length) { btn.hidden = true; return; }
  btn.textContent = `Reopen ${hs.map(h => h.name).join(', ')}`;
  btn.hidden = false;
}
async function setupReopen() {
  if (!canPickHandles) return;
  await reopenLabel();
  $('#reopen').addEventListener('click', async () => {
    const hs = (await HandleStore.load()) || [];
    const ok = [];
    for (const h of hs) {
      try {
        let p = await h.queryPermission({ mode: 'read' });
        if (p !== 'granted') p = await h.requestPermission({ mode: 'read' });
        if (p === 'granted') ok.push(h);
      } catch (e) { /* file moved or permission refused */ }
    }
    if (!ok.length) { showError('Could not reopen the last save. Use Open save file to pick it again.'); return; }
    try {
      await loadFileList(await Promise.all(ok.map(h => h.getFile())), ok);
    } catch (e) { showError('The last save could not be read. Use Open save file to pick it again.'); }
  });
}

/* ---------- install as an app, open .dat files with it ---------- */
function setupApp() {
  const web = /^https?:$/.test(location.protocol);
  if (PWA && web && !document.querySelector('link[rel="manifest"]')) {
    const l = document.createElement('link');
    l.rel = 'manifest'; l.href = 'manifest.webmanifest';
    document.head.appendChild(l);
  }
  if (PWA && web) {
    if ('serviceWorker' in navigator) {
      // A page left open while playing keeps running the old version: say so when a new one takes over.
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) showUpdate(); });
      navigator.serviceWorker.register('sw.js').then(reg => {
        const check = () => reg.update().catch(() => {});
        setInterval(check, 30 * 60 * 1000);
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      }).catch(() => {});
    }
  }
  let deferred = null;
  const btn = $('#install');
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; btn.hidden = false; });
  window.addEventListener('appinstalled', () => { btn.hidden = true; });
  btn.addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch (e) {}
    deferred = null; btn.hidden = true;
  });
  const ua = navigator.userAgent;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const macSafari = /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg\/|OPR|Brave/.test(ua);
  if (PWA && web && macSafari && !standalone) $('#install-hint').hidden = false;
  // Opened from Finder / Explorer with "Open with > HK Steel Heart" (app installed from Chrome or Edge)
  if ('launchQueue' in window) {
    window.launchQueue.setConsumer(async params => {
      if (!params.files || !params.files.length) return;
      HandleStore.save(params.files);
      await loadFileList(await Promise.all(params.files.map(h => h.getFile())), params.files);
    });
  }
  // Show this computer's save folder first
  if (/Macintosh|Mac OS X/.test(ua)) { const m = $('#path-mac'); m.parentNode.prepend(m); }
}

function init() {
  loadSample();
  $('#open').addEventListener('click', openFiles);
  $('#mp-close').addEventListener('click', () => { $('#macpick').hidden = true; });
  $('#mp-live').addEventListener('click', () => { $('#macpick').hidden = true; pickHandles(); });
  $('#mp-once').addEventListener('click', () => { $('#macpick').hidden = true; $('#file').click(); });
  $('#file').addEventListener('change', e => { if (e.target.files.length) loadFileList(e.target.files); e.target.value = ''; });
  $('#slots').addEventListener('click', e => {
    const b = e.target.closest('.slot'); if (!b) return;
    state.active = +b.dataset.i; render();
  });
  document.querySelectorAll('.copy').forEach(b => b.addEventListener('click', () => copyText(b)));
  document.querySelectorAll('#filter button').forEach(b => b.addEventListener('click', () => {
    state.filter = b.dataset.f;
    try { localStorage.setItem('hkshk-filter', state.filter); } catch (e) {}
    document.querySelectorAll('#filter button').forEach(x => x.setAttribute('aria-pressed', x === b));
    renderLedger(state.slots[state.active].model);
  }));
  document.querySelectorAll('#filter button').forEach(x => x.setAttribute('aria-pressed', x.dataset.f === state.filter));
  $('#q').addEventListener('input', e => { state.q = e.target.value.trim(); renderLedger(state.slots[state.active].model); renderSuggest(); });
  $('#q').addEventListener('focus', () => { if ($('#q').value.trim()) renderSuggest(); });
  $('#q').addEventListener('blur', () => setTimeout(closeSuggest, 150));
  $('#qlist').addEventListener('mousedown', e => e.preventDefault());       // keep focus while clicking a suggestion
  $('#qlist').addEventListener('click', e => { const o = e.target.closest('.qopt'); if (o) goTo(sug.list[Number(o.dataset.i)]); });
  $('#qlist').addEventListener('mousemove', e => {
    const o = e.target.closest('.qopt');
    if (o && Number(o.dataset.i) !== sug.active) moveSuggest(Number(o.dataset.i) - sug.active);
  });
  $('#q').addEventListener('keydown', e => {
    const open = !$('#qlist').hidden;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!open && $('#q').value.trim()) renderSuggest(); else moveSuggest(e.key === 'ArrowDown' ? 1 : -1);
      e.preventDefault();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (!$('#q').value.trim()) return;
      if (!sug.list.length) sug.list = suggest($('#q').value.trim());
      if (sug.list.length) goTo(sug.list[Math.max(0, sug.active)]);
    } else if (e.key === 'Escape') {
      if (open) { e.preventDefault(); closeSuggest(); }
      else if ($('#q').value) { e.preventDefault(); $('#q').value = ''; $('#q').dispatchEvent(new Event('input')); closeSuggest(); }
    }
  });
  if (matchMedia('(pointer: fine)').matches) $('#q').placeholder = 'Search, then Enter to jump (press / to start)';
  else if (matchMedia('(max-width: 640px)').matches) $('#q').placeholder = 'Search';
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault(); $('#q').focus(); $('#q').select();
  });
  // Thread scale: show what a piece is worth on hover or keyboard focus; refit labels when the width or the fonts change.
  const showTip = e => { const st = e.target.closest && e.target.closest('.stitch'); const r = $('#readout');
    if (r) { r.textContent = st ? st.dataset.tip : SCALE_HINT; r.classList.toggle('on', !!st); } };
  $('#scale').addEventListener('mouseover', showTip);
  $('#scale').addEventListener('focusin', showTip);
  $('#scale').addEventListener('mouseleave', showTip);
  $('#scale').addEventListener('focusout', e => showTip({ target: e.relatedTarget && $('#scale').contains(e.relatedTarget) ? e.relatedTarget : document.body }));
  const scaleRO = new ResizeObserver(() => fitScale());
  scaleRO.observe($('#scale'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitScale());
  if (matchMedia('(max-width: 640px)').matches) $('#counts').open = false;
  // The example save: a clear bar with the way to open your own
  $('#demo-open').addEventListener('click', openFiles);
  $('#demo-help').addEventListener('click', e => {
    e.preventDefault();
    $('#drop').open = true;
    $('#drop').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  });
  // Back to the top once the header is out of sight.
  const topIO = new IntersectionObserver(([en]) => { $('#totop').hidden = en.isIntersecting; });
  topIO.observe($('.head'));
  $('#totop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach(t => document.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => document.addEventListener(t, e => { e.preventDefault(); if (t === 'drop' || !e.relatedTarget) drop.classList.remove('over'); }));
  document.addEventListener('drop', async e => {
    const dt = e.dataTransfer;
    if (!dt || !dt.files.length) return;
    const files = [...dt.files];
    // Chromium can hand over a file handle for a dropped file, so it can be watched live like a picked one.
    const items = [...(dt.items || [])].filter(i => i.kind === 'file');
    const pending = items.length && typeof items[0].getAsFileSystemHandle === 'function'
      ? items.map(i => { try { return i.getAsFileSystemHandle(); } catch (err) { return null; } }) : [];
    if (pending.length && pending.every(Boolean)) {
      try {
        const hs = (await Promise.all(pending)).filter(h => h && h.kind === 'file');
        if (hs.length === files.length) {
          HandleStore.save(hs);
          return loadFileList(await Promise.all(hs.map(h => h.getFile())), hs);
        }
      } catch (err) { /* not allowed here: read once instead */ }
    }
    loadFileList(files);
  });
  if (canPickHandles) $('#live-note').hidden = false;
  // Remember which guides are open across re-renders (filter, search, live updates)
  $('#ledger').addEventListener('toggle', e => {
    const d = e.target;
    if (!d.tagName || d.tagName !== 'DETAILS' || !d.dataset.key) return;
    if (d.open) { state.open.add(d.dataset.key); state.shut.delete(d.dataset.key); } else { state.open.delete(d.dataset.key); state.shut.add(d.dataset.key); }
  }, true);
  // "What to focus on" links: open that item's guide and scroll to it (the row lands just under the bar)
  $('#ledger').addEventListener('click', e => {
    const a = e.target.closest('a.jump');
    if (!a) return;
    e.preventDefault();
    state.open.add(a.dataset.key);
    renderLedger(state.slots[state.active].model);
    const row = document.getElementById(a.getAttribute('href').slice(1));
    if (row) {
      const pane = row.closest('.tabpane');
      if (pane && pane.hidden) showTab(pane.dataset.tab);
      row.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      row.classList.add('flash');
      setTimeout(() => row.classList.remove('flash'), 1600);
    }
  });
  // Tabs: click, in-page links into another tab (side panel, focus cards), back/forward
  let dragMoved = false;
  $('#tabs').addEventListener('click', e => { if (dragMoved) { dragMoved = false; return; } const b = e.target.closest('.tab'); if (b) showTab(b.dataset.tab); });
  $('#sidenav').addEventListener('click', e => {
    const b = e.target.closest('.side-tab');
    if (!b) return;
    showTab(b.dataset.tab);
    const main = $('.board-main');
    if (main.getBoundingClientRect().top < 0) main.scrollIntoView({ block: 'start' });
  });
  // Slide the tab row: arrows, mouse wheel, and drag with the mouse (touch screens scroll it natively)
  const tabsEl = $('#tabs');
  $('#tabs-prev').addEventListener('click', () => tabsEl.scrollBy({ left: -tabsEl.clientWidth * 0.7, behavior: 'smooth' }));
  $('#tabs-next').addEventListener('click', () => tabsEl.scrollBy({ left: tabsEl.clientWidth * 0.7, behavior: 'smooth' }));
  tabsEl.addEventListener('scroll', tabArrows, { passive: true });
  window.addEventListener('resize', tabArrows);
  tabsEl.addEventListener('wheel', e => {
    if (tabsEl.scrollWidth <= tabsEl.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    tabsEl.scrollBy({ left: e.deltaY, behavior: 'instant' });
  }, { passive: false });
  let drag = null;
  tabsEl.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, left: tabsEl.scrollLeft }; });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) { dragMoved = true; tabsEl.classList.add('dragging'); }
    if (dragMoved) tabsEl.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', () => { if (drag) { drag = null; tabsEl.classList.remove('dragging'); setTimeout(() => { dragMoved = false; }, 0); } });
  // Swipe left or right on the page (touch screens) for the next or previous tab
  let touch = null;
  $('#ledger').addEventListener('touchstart', e => {
    const t = e.touches[0];
    touch = e.touches.length === 1 && !e.target.closest('input, textarea, select, .tabs, .track, pre, .scroll, .minimap') ? { x: t.clientX, y: t.clientY, at: Date.now() } : null;
  }, { passive: true });
  $('#ledger').addEventListener('touchend', e => {
    if (!touch) return;
    const t = e.changedTouches[0], dx = t.clientX - touch.x, dy = t.clientY - touch.y;
    if (Math.abs(dx) > 80 && Math.abs(dx) > 2 * Math.abs(dy) && Date.now() - touch.at < 700) stepTab(dx < 0 ? 1 : -1);
    touch = null;
  }, { passive: true });
  document.addEventListener('click', e => {
    const gt = e.target.closest('[data-goto]');
    if (gt) {
      e.preventDefault();
      const en = searchIndex(state.slots[state.active].model).find(x => x.target === gt.dataset.goto);
      if (en) goTo(en);
      return;
    }
    const ar = e.target.closest('[data-area]');
    if (ar) { e.preventDefault(); openArea(ar.dataset.area, ar.classList.contains('area-chip')); return; }
    if (e.target.closest('#areaall')) { state.areaAll = !state.areaAll; renderLedger(state.slots[state.active].model); return; }
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('jump')) return;
    const id = a.getAttribute('href').slice(1);
    if (TABS.some(t => t.id === id)) { e.preventDefault(); showTab(id, true); return; }
    const el = id && document.getElementById(id);
    if (el && el.closest('.tabpane')) { e.preventDefault(); revealElement(el); }
  });
  window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (TABS.some(t => t.id === id) && id !== state.tab) showTab(id); });
  $('#ledger').addEventListener('click', e => {
    const mt = e.target.closest('[data-maptoggle]');
    if (mt) {
      const key = mt.dataset.maptoggle;
      if (state.maps.has(key)) { state.maps.delete(key); if (state.mapBig === key) { state.mapBig = null; document.body.classList.remove('map-open'); } }
      else state.maps.add(key);
      state.mapView.delete(key);
      const y = mt.getBoundingClientRect().top;
      renderLedger(state.slots[state.active].model);
      const again = document.querySelector(`[data-maptoggle="${CSS.escape(key)}"]`);
      if (again) { window.scrollBy(0, again.getBoundingClientRect().top - y); again.focus({ preventScroll: true }); }
      return;
    }
    const j = e.target.closest('#jsort button');
    if (j) { state.jsort = j.dataset.s; try { localStorage.setItem('hkshk-jsort', state.jsort); } catch (err) {} renderLedger(state.slots[state.active].model); }
  });
  setupApp();
  setupReopen();
  setupMaps();
  render();
}
