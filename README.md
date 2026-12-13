<p align="center"><img src="docs/icons/icon-512.png" width="128" height="128" alt="HK Steel Heart Tracker icon"></p>

<h1 align="center">Steel Heart Tracker · Hollow Knight</h1>

Track everything you still need for **completion** and the **Steel Heart** achievement in *Hollow Knight*. It reads your save file and lists every missing charm, mask shard, vessel fragment, pale ore, upgrade, boss, warrior dream and grub, with where to find it and how to get it.

**▶ Open it: https://e-otgonbayar.github.io/hk-steel-heart-tracker/**

![The tracker showing a Steel Soul run at 62%, with the main route, the Steel Soul plan and what you can get now](docs/screenshot.jpg)

## Use it

1. Open the link above in any browser. Nothing to install.
2. Click **Open save file** and pick your save, `user1.dat` to `user4.dat` (one file per slot). Pick **`shared.dat`** from the same folder too (Ctrl- or Cmd-click to select both). It holds the achievements your account has unlocked.
   Your saves are in a hidden folder. Copy its path from the page and paste it into the file dialog:

   | Computer | Save folder | How to paste it in the file dialog |
   |---|---|---|
   | Windows | `%USERPROFILE%\AppData\LocalLow\Team Cherry\Hollow Knight` | Paste into the address bar |
   | Mac | `~/Library/Application Support/unity.Team Cherry.Hollow Knight` | Press **Cmd+Shift+G**, then paste |

   **On a Mac**, Chrome and Edge refuse files in that folder ("contains system files"). The tracker then offers **Open live copy** (set up once with the Mac installer, updates while you play) or **Read once**. See **[Mac help](MAC.md)**.

3. The page has tabs: **Next steps**, **By area**, **Shops**, Abilities & upgrades, Charms, Masks & vessels, Bosses & endings, Trials & Godhome, Grubs (grouped by area), **Journal** and Achievements, each showing how many things are left. On a wide screen they sit in a list down the left side, grouped into Plan, Completion and More; on a narrower screen they form a row you can slide (drag it, use the mouse wheel or the ‹ › arrows), and on a phone you can also swipe left or right across the page to change tab. Start with **Next steps**: it reads your save and shows:
   - **Since last time**: what you collected since you last opened this save here, with play time and completion before and after, and a log of earlier sessions (kept in your browser only).
   - In a Steel Soul save, a **safe-first plan**: safe pickups and dream fights first (masks, vessels and nail upgrades at the top), then real fights, then the hardest fights, which you can also skip since only 100% is needed. Rows are tagged *real fight*, *dangerous* or *dream: safe to die*.
   - **By area**: pick a region and see everything left there, what you can get now first. Tap any place name on the page to open its area.
   - **Shops**: everything with a Geo price (Sly, Iselda, Salubra, the Leg Eater, the Nailsmith with his Pale Ore, Oro, the Little Fool, the Ancient Basin fountain), what you can buy now, and the Geo you carry plus relics Lemm would buy.
   - **Search**: type a name, area or merchant and press **Enter** to jump straight to it (**/** starts a search anywhere).
   - **Journal**: all 164 Hunter’s Journal creatures in the game’s own order, each with its picture, the regions where it lives and your kills against the count its notes need, sortable by closest to complete, with the Hunter’s Mark. **Map** shows the creature on the game’s own map: a dot at every spot the game places it, rooms highlighted.
   - **Bosses & endings** opens with a map of where every boss and warrior dream is fought: gold for defeated, orange for the ones you can fight now, grey for the ones still locked. Zoom in for their names; tap a dot to go to that boss.
   - **The maps** move like a map: drag, pinch or scroll (after clicking) to zoom, double-click to zoom in, and buttons for zoom, back to the dots, the whole map and full screen (Esc closes).
   - the next step on a 25-step main route for a careful Steel Soul run,
   - the ability that would open the most items you're missing,
   - a **Steel Soul plan**: Steel Heart needs 100%, but the game counts up to 112%, so you can leave out 12%. It lists the risky real fights still on your list, hardest first (Trial of the Fool, Troupe Master Grimm, Traitor Lord…), so you can choose what to skip,
   - what you can get **right now** with what you have. Click any of these to jump to its guide.
4. Every item, boss and ending has:
   - **How to get it**: a step-by-step guide with what you need (abilities turn green once your save has them), the steps in order, and a tip. Boss guides include fight tactics. Rows say *You can get this now*, what they're *Locked until*, or what they *come after*.
   - **Real fight** or **dream: safe to die** tags, because in Steel Soul a real death ends the save.
   - **Map ↗**: [pindrop's interactive Hollow Knight map](https://pindrop.gg/hollow-knight/map), zoomed to that exact pin.
   - **Wiki ↗**: the [Hollow Knight Wiki](https://hollowknight.wiki) page or section.
5. **Achievements**: all 63 are listed, with progress (for example *9 / 16 shards*).
   - With `shared.dat` open, each one shows **Unlocked** exactly as the game recorded it.
   - Without it, they show what your save has done.
6. Leave it open while you play. In Chrome and Edge it re-reads both files every time the game saves, so items tick off by themselves and an **"Achievement unlocked"** notice pops up the moment a new one appears, Steel Heart included. It also remembers the files, so next time you just click **Reopen**.

Your files never leave your computer: they are read inside the page and nothing is uploaded.

## Install it as an app

- **Chrome or Edge** (Windows, Mac, Linux): open the link and click **Install app** on the page, or the install icon in the address bar.
- **Safari on Mac** (macOS Sonoma or newer): open the link, then choose **File › Add to Dock**.
- **One-line installers**:
  - **Mac**: paste into Terminal:
    ```
    curl -fsSL https://raw.githubusercontent.com/E-Otgonbayar/hk-steel-heart-tracker/main/install/install-mac.sh | bash
    ```
    It asks before each step: the app in `~/Applications`, then **live updates**. Chrome and Edge never let a web page open files inside `~/Library`, where the game saves, so a small helper keeps a copy in `~/HK Steel Heart Saves` that the tracker can follow. **[Mac help](MAC.md)** explains every macOS and browser permission message and how to remove everything.
  - **Windows**: paste into PowerShell:
    ```
    irm https://raw.githubusercontent.com/E-Otgonbayar/hk-steel-heart-tracker/main/install/install-windows.ps1 | iex
    ```
    This adds Start menu and desktop shortcuts. To remove it, run `Uninstall.cmd` in `%LOCALAPPDATA%\Programs\HK Steel Heart Tracker`.

  Run the same line again to update. Neither installer needs an admin password.

## What it tracks

Every 1% the game counts, exactly as the game adds it up (112% at most):

| Category | % | Notes |
|---|---|---|
| Charms | 40 | Kingsoul counts once both halves are joined; Grimmchild or Carefree Melody |
| Equipment | 14 | Mothwing Cloak, Mantis Claw, Crystal Heart, Monarch Wings, Isma's Tear, Shade Cloak, King's Brand: 2% each |
| Bosses | 15 | Gruz Mother, False Knight, Brooding Mawlek, Hornet ×2, Mantis Lords, Soul Master, Dung Defender, Broken Vessel, Watcher Knights, Nosk, Uumuu, Traitor Lord, The Collector, Hive Knight |
| Warrior Dreams | 7 | Dream fights: safe in Steel Soul |
| Spells, Nail Arts | 6 + 3 | |
| Dreamers | 3 | |
| Dream Nail, Awoken Dream Nail, Seer's ascension | 3 | |
| Nail upgrades | 4 | Plus the 6 Pale Ore they need, each by location |
| Mask Shards | 4 | 16 shards, each by location (world, Sly, Grubfather, Seer, Grey Mourner) |
| Vessel Fragments | 3 | 9 fragments, each by location |
| Colosseum of Fools | 3 | Real fights |
| Grimm Troupe | 2 | Troupe Master Grimm, then Nightmare King Grimm or Banishment |
| Godhome | 5 | Godtuner and Pantheons 1–4 (safe in Steel Soul) |

It also tracks all **46 grubs** by room (the Grubfather gives Grubsong, a mask shard, pale ore and Grubberfly's Elegy), **Essence** toward the Seer's 1800 and 2400, and the five **endings**.

## Getting Steel Heart

Steel Heart is *"Achieve 100% game completion and finish the game in Steel Soul mode."*

- **100% is enough.** The game counts up to 112%, so you can skip 12%: for example the Trial of the Fool, Troupe Master Grimm, the Traitor Lord or the Pantheons.
- **Any ending works.** The simplest is to reach 100% and then beat the Hollow Knight in the Black Egg Temple. After the credits the save goes back to before the fight, so you can go for other endings later.
- **What ends a Steel Soul save:** any real death, including the White Palace, the Radiance and the Lifeblood Core room. Dream bosses, Warrior Dreams, Nightmare King Grimm and Godhome are safe.

## How accurate is it?

- **The percentage** uses the game's own formula (`PlayerData.CountGameCompletion`), read from the game code of version 1.5. It has been tested on saves built in the game's real file format, not yet on a real playthrough.
- **Shards, fragments, ore and grubs**: world pickups are checked against the save's record of the room you collected them in. The room names were checked against the game's own level files. Shop and NPC rewards use the game's own flags (for example the Seer's reward flags, which are taken from the Seer's own script).
- **Guides** are written in our own words from the [Hollow Knight Wiki](https://hollowknight.wiki) and the Hollow Knight randomizer's location data. A few details may be off.
- **"You can get this now"** checks the abilities and keys your save has, plus steps that come in order (trials, pantheons, Sly's stock). Geo, Simple Keys and similar requirements are listed in each guide but not checked.
- **Map links** point to pindrop's pin for each item. A few things with no pin of their own (Godhome pantheons, Colosseum trials, the Seer's rewards, nail upgrades) point to the entrance or the NPC.
- **Dashed diamonds**: the save doesn't record that one on its own (for example which ending you saw). The category total above it is still exact.
- **The journal** comes from the game’s own list (`JournalList` in `resources.assets`): names from the game’s English text, kill counts from `PlayerData.SetupNewPlayerData`, and the save’s `killed…` / `kills…` fields. A few entries added in later updates store placeholder field names, so the tracker reads each creature’s own fields. Pictures load from the [Hollow Knight Wiki](https://hollowknight.wiki) when you are online.
- **The maps** are the game’s own pause map, rendered from its room drawings in each area’s colour (map art © Team Cherry). Every spot is placed the way the game places the Knight on it (`GameMap.PositionCompass`: room position plus the spot’s place in the room’s tilemap). Creature spots come from every room’s enemies; rooms that are not on the map (arenas, dreams, the Colosseum, the White Palace) show the way in, found from the doors that lead there. 154 of 164 creatures are placed; Godhome-only fights, Grimmkin and Lifeseeds are not.

## For developers

The site in `docs/` is built from `src/`:

```
py tools/make_icon.py     # app icons -> docs/icons/
py tools/make_demo.py     # example save shown before you open yours -> src/demo-save.json
py tools/list_items.py    # every item key in src/data.js -> tools/items.tsv
py tools/merge_links.py   # tools/links-wiki.json + tools/links-map.json -> src/links.js
py tools/merge_guides.py  # tools/guides-*.json (guides, needs, main route) -> src/guides.js
py tools/make_journal_data.py <dir>  # journal list, kills, pictures, places and map spots from the game files -> tools/journal-data.json, map-rooms.json
python tools/make_map_tiles.py <png>  # the rendered pause map -> docs/map/ tiles + tools/map-art.json (needs Pillow)
py tools/build.py         # docs/index.html, manifest, service worker
```

Plain HTML, CSS and JavaScript, with no dependencies. `src/engine.js` decrypts the save (AES-256-ECB inside a .NET BinaryFormatter string). `src/data.js` lists what counts and the save field that tracks each item. The guide format is described in `tools/guide-spec.md`.

There is a sister project for Silksong: [steel-heart-tracker](https://github.com/E-Otgonbayar/steel-heart-tracker).

## License

MIT, see [LICENSE](LICENSE). Fan-made and not affiliated with Team Cherry. *Hollow Knight* is a trademark of Team Cherry.
