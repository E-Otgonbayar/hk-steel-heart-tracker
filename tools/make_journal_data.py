"""Hollow Knight's Hunter's Journal with kills, pictures, places and exact map spots, plus the map's rooms.

usage: py -I tools/make_journal_data.py <scratch dir>
  hk_journal_list.json   JournalList.list in resources.assets: the 170 JournalEntryStats in the game's order
  hk_pd_..._kills.json   PlayerData.SetupNewPlayerData: each kills<Name> starting value (kills needed for the notes)
  hklang/EN_Journal.xml  the game's English journal text (resources.assets, AES like the saves)
  hk_wiki_hj.json        the wiki's journal pictures [[title, path], ...]
  hk_pos.json            every scene: tk2dTileMap size and world positions of objects whose death effects name an entry
  hk_scene_strings.json  scenes whose data names an entry with no placed object (bosses run by FSMs and the like)
  hk_doors.json          every scene's TransitionPoints [target scene, x, y]
  hkmap/hk_map_rooms.json  Game_Map rooms: [centre x, centre y, width, height, area] (area + room localPosition,
                         sprite rect / 100, as GameMap.PositionCompass uses)
Spots use the game's own formula: map = room centre - size / 2 + position / tilemap size * size.
"""
import sys, os, json, re, html, collections, unicodedata
S = sys.argv[1]
J = lambda n: json.load(open(os.path.join(S, n), encoding='utf-8'))
jl, kills, wiki, pos, strings, doors, rooms_raw = (J('hk_journal_list.json'), J('hk_pd_PlayerData__SetupNewPlayerData_kills.json'), J('hk_wiki_hj.json'),
    J('hk_pos.json'), J('hk_scene_strings.json'), J('hk_doors.json'), J('hkmap/hk_map_rooms.json'))
text = open(os.path.join(S, 'hklang', 'EN_Journal.xml'), encoding='utf-8').read()
lang = {m.group(1): html.unescape(m.group(2)).strip() for m in re.finditer(r'<entry name="([^"]+)">(.*?)</entry>', text, re.S)}
AREA = {'Crossroads': 'Forgotten Crossroads', 'City of Tears': 'City of Tears', 'Green_Path': 'Greenpath', 'Fungal Wastes': 'Fungal Wastes',
        'Kingdoms_Edge': 'Kingdom’s Edge', 'Deepnest': 'Deepnest', 'Crystal Peak': 'Crystal Peak', 'Queens_Gardens': 'Queen’s Gardens',
        'Waterways': 'Royal Waterways', 'Ancient Basin': 'Ancient Basin', 'Resting_Grounds': 'Resting Grounds', 'Fog_Canyon': 'Fog Canyon',
        'Cliffs': 'Howling Cliffs', 'Town_Tutorial': 'Dirtmouth'}
PREFIX = [('Hive_', 'The Hive'), ('Tutorial_01', 'King’s Pass'), ('White_Palace', 'White Palace'), ('Room_Colosseum', 'Colosseum of Fools'), ('Abyss_05', 'Ancient Basin'),
          ('Abyss_08', 'The Abyss'), ('Abyss_09', 'The Abyss'), ('Abyss_10', 'The Abyss'), ('Abyss_12', 'The Abyss'), ('Abyss_15', 'The Abyss'), ('Abyss_16', 'The Abyss'),
          ('Town', 'Dirtmouth'), ('Grimm_', 'Dirtmouth'), ('Crossroads_', 'Forgotten Crossroads'), ('Fungus1_', 'Greenpath'), ('Fungus2_', 'Fungal Wastes'),
          ('Ruins', 'City of Tears'), ('Waterways', 'Royal Waterways'), ('Mines', 'Crystal Peak'), ('RestingGrounds', 'Resting Grounds'), ('Cliffs', 'Howling Cliffs'),
          ('Deepnest_East', 'Kingdom’s Edge'), ('Deepnest', 'Deepnest'), ('Abyss_', 'Ancient Basin')]
rooms = {k.lower(): (k, v) for k, v in rooms_raw.items()}
def base(sc): return re.sub(r'_(boss|boss_defeated|preload)$', '', sc)
def mapped(sc):
    for k in (sc, base(sc)):
        if k.lower() in rooms: return rooms[k.lower()]
    return None
def size_of(sc):
    for k in (sc, base(sc)):
        if k in pos and pos[k]['size']: return pos[k]['size']
def to_map(sc, x, y):
    m = mapped(sc); s = size_of(sc)
    if not m or not s: return None
    r = m[1]
    return (round(r[0] - r[2] / 2 + x / s[0] * r[2], 3), round(r[1] - r[3] / 2 + y / s[1] * r[3], 3), m[0])
def region_of(sc):
    if sc.startswith('GG_') and not mapped(sc): return 'Godhome'   # GG_ rooms on the map (Pale Lurker's) take their area
    for p, r in PREFIX[:6]:
        if sc.startswith(p): return r
    m = mapped(sc)
    if m: return AREA.get(m[1][4], '')
    for p, r in PREFIX:
        if sc.startswith(p): return r
    return ''
# the way into a room that is not on the map: a door into it from a mapped room, else one more step out
into = collections.defaultdict(list)
for sc, ds in doors.items():
    for tgt, x, y, *_ in ds: into[tgt].append((sc, x, y))
def entrance(sc, depth=0, seen=None):
    seen = seen or set()
    if sc in seen or depth > 3: return None
    seen.add(sc)
    for src, x, y in into.get(sc, []):
        if mapped(src) and not src.startswith('GG_'):
            m = to_map(src, x, y)
            if m: return m
    for src, x, y in into.get(sc, []):
        if not src.startswith('GG_'):
            e = entrance(src, depth + 1, seen)
            if e: return e
    return None
def exit_of(sc, depth=0):
    # rooms you only enter some other way (dreams, Colosseum trials, boss versions): where their doors lead back to
    for tgt, x, y, *_ in doors.get(sc, []):
        back = [d for d in doors.get(tgt, []) if d[0] == sc]
        if mapped(tgt) and back:
            m = to_map(tgt, back[0][1], back[0][2])
            if m: return m
        if mapped(tgt): return centre(tgt)
    for tgt, *_ in doors.get(sc, []):
        e = entrance(tgt) if depth < 2 else None
        if e: return e
    return None
# rooms entered by dream nail or a cutscene, not a door: the room you enter them from
HOST = {'Dream_Mighty_Zote': 'Room_Bretta', 'Dream_Final_Boss': 'Room_temple', 'Room_Final_Boss_Core': 'Room_temple', 'Room_Final_Boss_Atrium': 'Room_temple',
        'Grimm_Nightmare': 'Grimm_Main_Tent', 'Dream_04_White_Defender': 'Waterways_15', 'White_Palace': 'Abyss_05'}
def host_of(sc):
    return next((h for k, h in HOST.items() if sc == k or (k == 'White_Palace' and sc.startswith(k))), None)
def way_in(sc):
    h = host_of(sc)
    if h: return centre(h) or entrance(h) or exit_of(h)
    return entrance(sc) or (entrance(base(sc)) if base(sc) != sc else None) or exit_of(sc) or (exit_of(base(sc)) if base(sc) != sc else None)
def centre(sc):
    m = mapped(sc)
    return (m[1][0], m[1][1], m[0]) if m else None
# enemies that are only spawned during a fight: the arena they fight in
SPAWNED = {**{k: ['Room_Colosseum_Bronze'] for k in ('ColRoller', 'ColMosquito', 'Blobble', 'ColShield', 'ColFlyingSentry', 'ColWorm', 'ColHopper')},
           **{k: ['Dream_Mighty_Zote'] for k in ('ZotelingBuzzer', 'ZotelingHopper', 'ZotelingBalloon')}}
GODHOME_ITEMS = {'VoidIdol_1', 'VoidIdol_2', 'VoidIdol_3', 'GodseekerMask'}
fold = lambda s: unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower().replace('(hollow knight)', '').replace('&', 'and')
wiki_by = {re.sub(r'[^a-z0-9]', '', fold(t)): p for t, p in wiki}
wiki_by.update({re.sub(r'[^a-z0-9]', '', fold(p.split('/')[-1][3:-4].replace('_', ' ').replace('%26', '&'))): p for t, p in wiki})
out = []
for i, e in enumerate(jl):
    pdn = e['playerDataName']; key = e['convoName']
    name = (lang.get('NAME_' + e['convoName']) or lang.get(e['nameConvo'], pdn)).replace('<br>', ' ')
    if pdn.startswith('VoidIdol'): name = 'Void Idol (' + ['Attuned', 'Ascended', 'Radiant'][int(pdn[-1]) - 1] + ')'
    if pdn == 'GodseekerMask': name = 'Weathered Mask'
    nk = re.sub(r'[^a-z0-9]', '', fold(name))
    img = wiki_by.get(nk) or (wiki_by.get('voididol') if pdn.startswith('VoidIdol') else None) or (wiki_by.get('weatheredmask') if pdn == 'GodseekerMask' else None)
    # entries added in later updates keep placeholder field names (killedSpitter, killedHollowKnight); their kills are
    # recorded under the creature's own name, so use killed<Name> / kills<Name> wherever PlayerData has them
    kf, bf = e['playerDataKillsName'], e['playerDataBoolName']
    if 'kills' + pdn in kills and kf != 'kills' + pdn: kf, bf = 'kills' + pdn, 'killed' + pdn
    r = {'key': key, 'pd': pdn, 'name': name, 'kills': kills.get(kf, 0), 'killsField': kf, 'killedField': bf, 'img': img or ''}
    if pdn in GODHOME_ITEMS or pdn == 'HunterMark': r['item'] = 1
    if e['warriorGhost']: r['ghost'] = 1
    if e['grimmEntry']: r['grimm'] = 1
    spots = []; where = []   # where: the region of the room it is really in, for its places
    if not r.get('item') and key != 'HOLLOW_SHADE':
        # Godhome's arenas are not places in the world; GG_ rooms on the map (Pale Lurker's, the Pipeway) are
        usable = lambda sc: not sc.startswith('GG_') or mapped(sc)
        for sc in sorted(pos):
            if not usable(sc): continue
            for x, y, *_ in pos[sc]['refs'].get(pdn, []):
                m = to_map(sc, x, y); near = 0
                if not m:
                    m = way_in(sc); near = 1
                if not m: continue
                if any(abs(m[0] - s[1]) < 0.1 and abs(m[1] - s[2]) < 0.1 for s in spots): continue
                spots.append([m[2], m[0], m[1]] + ([near] if near else [])); where.append(region_of(sc) or region_of(m[2]))
        if not spots:   # no placed object: the room whose data names it, or the arena a spawned enemy fights in
            for sc in strings.get(pdn, []) + SPAWNED.get(pdn, []):
                if not usable(sc) or sc.startswith(('Menu_', 'Room_mapper', 'Room_Ouiji', 'Room_Queen')): continue
                m = centre(sc); near = 2
                if not m: m = way_in(sc); near = 1
                if m and not any(s[0] == m[2] for s in spots): spots.append([m[2], m[0], m[1], near]); where.append(region_of(sc) or region_of(m[2]))
    regs = collections.Counter(w for w in where if w)
    r['places'] = [g for g, _ in regs.most_common(4)]
    if len(regs) > 4: r['more'] = len(regs) - 4
    r['spots'] = spots[:40]
    if len(spots) > 40: r['spotsMore'] = len(spots) - 40
    out.append(r)
json.dump(out, open('tools/journal-data.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
# map rooms with region labels
names = []
mr = {}
for n, v in rooms_raw.items():
    reg = region_of(n)
    if reg and reg not in names: names.append(reg)
    mr[n] = [v[0], v[1], v[2], v[3], names.index(reg) if reg else -1]
labels = []
for i, g in enumerate(names):
    pts = [(v[0], v[1]) for v in mr.values() if v[4] == i]
    labels.append([g, round(sum(p[0] for p in pts) / len(pts), 2), round(sum(p[1] for p in pts) / len(pts), 2)])
json.dump({'rooms': mr, 'regions': labels}, open('tools/map-rooms.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
creatures = [r for r in out if not r.get('item')]
print('entries', len(out), 'creatures', len(creatures), 'with spots', sum(1 for r in creatures if r['spots']), 'no picture', [r['name'] for r in out if not r['img']])
print('no spot', [r['name'] for r in creatures if not r['spots']])
print('regions', labels)
