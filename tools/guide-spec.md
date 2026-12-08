# Guide file spec (Hollow Knight Steel Heart Tracker)

The tracker reads a Hollow Knight (v1.5, all DLC) save and lists everything that counts toward
completion (max 112%). The player is going for **Steel Heart**: reach 100%+ and finish the game
in **Steel Soul** mode (one real death ends the save). Every item key is listed in `tools/items.tsv`
(`category:id`, name, room = the game's scene name for world pickups, and how the save records it).

## Output format

One JSON object per file, keyed by item key, exactly as in items.tsv:

```json
{
  "masks:Crossroads_09": {
    "area": "Forgotten Crossroads",
    "how": "Kill Brooding Mawlek in the far west of the Crossroads; the shard drops in its arena.",
    "steps": ["...", "..."],
    "needs": ["mantis_claw"],
    "other": "Plain-words requirement not covered by a need code, or null",
    "tip": "One useful tip, or null",
    "when": "early",
    "risk": "Why this is dangerous in Steel Soul, or null",
    "safe": false,
    "missable": "How it can be missed for good, or null"
  }
}
```

- **area**: the map area the player goes to (e.g. "Greenpath", "City of Tears", "Kingdom's Edge"). For shop items, the shop's area.
- **how**: one sentence, at most ~25 words. Shown under the item name.
- **steps**: 2 to 5 short, concrete steps (where to go, what to break, which bench is closest, what to do). Imperative, plain English.
- **needs**: only these codes, for abilities/keys that are actually required to reach or get it:
  `mothwing_cloak`, `mantis_claw`, `crystal_heart`, `monarch_wings`, `ismas_tear`, `shade_cloak`,
  `kings_brand`, `dream_nail`, `vengeful_spirit`, `desolate_dive`, `howling_wraiths`, `lumafly_lantern`,
  `shopkeepers_key`, `elegant_key`, `love_key`, `tram_pass`, `city_crest`, `dreamers` (all three Dreamers
  destroyed), `godtuner`. Leave out anything merely helpful. Anything else required (a Simple Key,
  geo cost, essence, grub count, another boss beaten) goes in **other**, with the price when there is one.
- **when**: `early` (reachable before Mantis Claw / City of Tears), `mid` (City of Tears to Monarch Wings),
  `late` (needs Monarch Wings, Isma's Tear, Shade Cloak, King's Brand, Dreamers, Godhome, Grimm Troupe).
- **risk**: Steel Soul ends on any real death. Fill this for real fights and dangerous rooms:
  bosses fought in the waking world, the Colosseum trials, enemy gauntlets/arenas, Troupe Master Grimm,
  hard platforming over spikes is NOT a death risk (spikes only cost a mask) but acid/void pits and
  fights are. Name the threat and give one survival hint. Null if there is nothing dangerous.
- **safe**: true only when a death there does NOT end a Steel Soul save because it happens in a dream
  (Warrior Dreams, dream bosses, Godhome pantheons and Hall of Gods, Nightmare King Grimm's dream).
  NOT safe: the White Palace, the Radiance and the Lifeblood Core room count as real deaths. Verify each one; do not guess.
- **missable**: only if it can be lost permanently in a normal playthrough (e.g. Fragile charms broken
  and not repaired don't count as lost; the Grey Mourner's flower breaking can be retried; killing the
  Nailsmith vs sparing is a choice). Null otherwise.

## Facts already settled from the game's code (do not contradict)

- Completion = charms owned (40, Kingsoul counts once both halves are joined; Grimmchild/Carefree
  Melody count as one) + 15 bosses 1% each (Gruz Mother, False Knight, Brooding Mawlek, Hornet
  Protector, Mantis Lords, Soul Master, Dung Defender, Broken Vessel, Watcher Knights, Nosk, Uumuu,
  Hornet Sentinel, Traitor Lord, The Collector, Hive Knight) + 3 Colosseum trials + 7 Warrior Dreams +
  spell levels (6) + 3 nail arts + 7 equipment x2% (Mothwing Cloak, Mantis Claw, Crystal Heart, Monarch
  Wings, Isma's Tear, Shade Cloak, King's Brand) + 3 Dreamers + Dream Nail + Awoken Dream Nail + Seer
  ascension (2400 Essence) + 4 nail upgrades + 4 extra masks + 3 extra soul vessels + Troupe Master Grimm +
  (Nightmare King Grimm OR Banishment) + Godtuner + Pantheons 1-4.
- Nail arts: `hasCyclone` = Cyclone Slash (Mato), `hasDashSlash` = Great Slash (Sheo), `hasUpwardSlash` = Dash Slash (Oro).
- Seer rewards (essence > threshold): 100 Hallownest Seal, 200 opens the Spirits' Glade, 300 Pale Ore,
  500 Dream Wielder, 700 Vessel Fragment, 900 Dream Gate, 1200 Arcane Egg, 1500 Mask Shard,
  1800 Awoken Dream Nail, 2400 Seer ascends.
- Sly: mask shards 150 / 500 / 800 / 1500 geo (the last two after giving him the Shopkeeper's Key),
  vessel fragments 550 / 900 geo (900 after the key). Grubfather: mask shard at 5 grubs, Pale Ore at 31.
- Pale Ore: Seer, Grubfather, Trial of the Conqueror, Ancient Basin (Abyss_17), Crystal Peak top
  (Mines_34), Nosk's lair (Deepnest_32).
- Nail upgrades at the Nailsmith (City of Tears): 250 geo; 800 + 1 ore; 2000 + 2 ore; 4000 + 3 ore.

## Style

Short sentences, no hype, British or American spelling consistently (use the game's names exactly,
with straight apostrophes: King's Brand, Isma's Tear). Use hollowknight.wiki and hollowknight.fandom.com
as sources; check anything you are unsure of. Do not copy wiki text: write your own words.
Write valid JSON (UTF-8, no comments, no trailing commas). Check it parses before you finish.
