/* What Hollow Knight counts toward completion, and how each piece shows up in a save.
   Read from the game's own code (PlayerData.CountGameCompletion, version 1.5): 112% at most.
   Text for each item (area, how, steps, tips) lives in guides.js, keyed by `${category}:${id}`. */

const CHARMS = [
  [1, 'Gathering Swarm'], [2, 'Wayward Compass'], [3, 'Grubsong'], [4, 'Stalwart Shell'], [5, 'Baldur Shell'],
  [6, 'Fury of the Fallen'], [7, 'Quick Focus'], [8, 'Lifeblood Heart'], [9, 'Lifeblood Core'], [10, 'Defender’s Crest'],
  [11, 'Flukenest'], [12, 'Thorns of Agony'], [13, 'Mark of Pride'], [14, 'Steady Body'], [15, 'Heavy Blow'],
  [16, 'Sharp Shadow'], [17, 'Spore Shroom'], [18, 'Longnail'], [19, 'Shaman Stone'], [20, 'Soul Catcher'],
  [21, 'Soul Eater'], [22, 'Glowing Womb'], [23, 'Fragile Heart'], [24, 'Fragile Greed'], [25, 'Fragile Strength'],
  [26, 'Nailmaster’s Glory'], [27, 'Joni’s Blessing'], [28, 'Shape of Unn'], [29, 'Hiveblood'], [30, 'Dream Wielder'],
  [31, 'Dashmaster'], [32, 'Quick Slash'], [33, 'Spell Twister'], [34, 'Deep Focus'], [35, 'Grubberfly’s Elegy'],
  [36, 'Kingsoul'], [37, 'Sprintmaster'], [38, 'Dreamshield'], [39, 'Weaversong'], [40, 'Grimmchild'],
];

const W = (room, name, objId) => ({ id: room, room, name, source: 'world', chk: ['scene', room, objId] });

const DATA = {
  charms: CHARMS.map(([n, name]) => ({
    id: 'c' + n, name, charm: n,
    // Kingsoul counts once both halves are joined (royalCharmState 3 = Kingsoul, 4 = Void Heart).
    chk: n === 36 ? ['min', 'royalCharmState', 3] : ['flag', 'gotCharm_' + n],
  })),

  masks: [
    { id: 'sly1', name: 'Mask Shard', source: 'shop', chk: ['flag', 'slyShellFrag1'] },
    { id: 'sly2', name: 'Mask Shard', source: 'shop', chk: ['flag', 'slyShellFrag2'] },
    { id: 'sly3', name: 'Mask Shard', source: 'shop', chk: ['flag', 'slyShellFrag3'] },
    { id: 'sly4', name: 'Mask Shard', source: 'shop', chk: ['flag', 'slyShellFrag4'] },
    { id: 'grubfather', name: 'Mask Shard', source: 'reward', chk: ['min', 'grubRewards', 5] },
    { id: 'seer', name: 'Mask Shard', source: 'reward', chk: ['flag', 'dreamReward7'] },
    { id: 'mourner', name: 'Mask Shard', source: 'reward', chk: ['flag', 'xunRewardGiven'] },
    W('Room_Bretta', 'Mask Shard', 'Heart Piece'),
    W('Crossroads_09', 'Mask Shard', 'Heart Piece'),
    W('Crossroads_13', 'Mask Shard', 'Heart Piece'),
    W('Fungus1_36', 'Mask Shard', 'Heart Piece'),
    W('Fungus2_01', 'Mask Shard', 'Heart Piece'),
    W('Fungus2_25', 'Mask Shard', 'Heart Piece'),
    W('Waterways_04b', 'Mask Shard', 'Heart Piece'),
    W('Mines_32', 'Mask Shard', 'Heart Piece'),
    W('Hive_04', 'Mask Shard', 'Heart Piece'),
  ],

  vessels: [
    { id: 'sly1', name: 'Vessel Fragment', source: 'shop', chk: ['flag', 'slyVesselFrag1'] },
    { id: 'sly2', name: 'Vessel Fragment', source: 'shop', chk: ['flag', 'slyVesselFrag2'] },
    { id: 'seer', name: 'Vessel Fragment', source: 'reward', chk: ['flag', 'dreamReward5'] },
    { id: 'basin', name: 'Vessel Fragment', source: 'reward', chk: ['flag', 'fountainVesselSummoned'] },
    { id: 'stagnest', name: 'Vessel Fragment', source: 'world', chk: ['flag', 'vesselFragStagNest'] },
    W('Fungus1_13', 'Vessel Fragment', 'Vessel Fragment'),
    W('Crossroads_37', 'Vessel Fragment', 'Vessel Fragment'),
    W('Ruins2_09', 'Vessel Fragment', 'Vessel Fragment'),
    W('Deepnest_38', 'Vessel Fragment', 'Vessel Fragment'),
  ],

  nail: [
    { id: 'n1', name: 'Sharpened Nail', seq: 1 },
    { id: 'n2', name: 'Channelled Nail', seq: 2 },
    { id: 'n3', name: 'Coiled Nail', seq: 3 },
    { id: 'n4', name: 'Pure Nail', seq: 4 },
  ],

  ore: [
    { id: 'seer', name: 'Pale Ore', source: 'reward', chk: ['flag', 'dreamReward3'] },
    { id: 'grubfather', name: 'Pale Ore', source: 'reward', chk: ['min', 'grubRewards', 31] },
    { id: 'colosseum', name: 'Pale Ore', source: 'reward', chk: ['flag', 'colosseumSilverCompleted'] },
    { id: 'Abyss_17', room: 'Abyss_17', name: 'Pale Ore', source: 'world', chk: ['scenere', 'Abyss_17', '^Shiny Item'] },
    { id: 'Mines_34', room: 'Mines_34', name: 'Pale Ore', source: 'world', chk: ['scenere', 'Mines_34', '^Shiny Item'] },
    { id: 'Deepnest_32', room: 'Deepnest_32', name: 'Pale Ore', source: 'world', chk: ['scenere', 'Deepnest_32', '^Shiny Item'] },
  ],

  equipment: [
    { id: 'dash', name: 'Mothwing Cloak', w: 2, chk: ['flag', 'hasDash'] },
    { id: 'walljump', name: 'Mantis Claw', w: 2, chk: ['flag', 'hasWalljump'] },
    { id: 'superdash', name: 'Crystal Heart', w: 2, chk: ['flag', 'hasSuperDash'] },
    { id: 'doublejump', name: 'Monarch Wings', w: 2, chk: ['flag', 'hasDoubleJump'] },
    { id: 'acid', name: 'Isma’s Tear', w: 2, chk: ['flag', 'hasAcidArmour'] },
    { id: 'shadowdash', name: 'Shade Cloak', w: 2, chk: ['flag', 'hasShadowDash'] },
    { id: 'kingsbrand', name: 'King’s Brand', w: 2, chk: ['flag', 'hasKingsBrand'] },
  ],

  dream: [
    { id: 'dreamnail', name: 'Dream Nail', chk: ['flag', 'hasDreamNail'] },
    { id: 'awoken', name: 'Awoken Dream Nail', chk: ['flag', 'dreamNailUpgraded'] },
    { id: 'ascension', name: 'The Seer ascends (2400 Essence)', chk: ['flag', 'mothDeparted'] },
  ],

  spells: [
    { id: 'vs', name: 'Vengeful Spirit', chk: ['min', 'fireballLevel', 1] },
    { id: 'ss', name: 'Shade Soul', chk: ['min', 'fireballLevel', 2] },
    { id: 'dive', name: 'Desolate Dive', chk: ['min', 'quakeLevel', 1] },
    { id: 'ddark', name: 'Descending Dark', chk: ['min', 'quakeLevel', 2] },
    { id: 'wraiths', name: 'Howling Wraiths', chk: ['min', 'screamLevel', 1] },
    { id: 'shriek', name: 'Abyss Shriek', chk: ['min', 'screamLevel', 2] },
  ],

  arts: [
    { id: 'cyclone', name: 'Cyclone Slash', chk: ['flag', 'hasCyclone'] },
    { id: 'great', name: 'Great Slash', chk: ['flag', 'hasDashSlash'] },
    { id: 'dashslash', name: 'Dash Slash', chk: ['flag', 'hasUpwardSlash'] },
  ],

  bosses: [
    { id: 'gruz', name: 'Gruz Mother', chk: ['flag', 'killedBigFly'] },
    { id: 'fk', name: 'False Knight', chk: ['flag', 'killedFalseKnight'] },
    { id: 'mawlek', name: 'Brooding Mawlek', chk: ['flag', 'killedMawlek'] },
    { id: 'hornet1', name: 'Hornet Protector', chk: ['flag', 'hornet1Defeated'] },
    { id: 'mantis', name: 'Mantis Lords', chk: ['flag', 'killedMantisLord'] },
    { id: 'soulmaster', name: 'Soul Master', chk: ['flag', 'killedMageLord'] },
    { id: 'dung', name: 'Dung Defender', chk: ['flag', 'killedDungDefender'] },
    { id: 'vessel', name: 'Broken Vessel', chk: ['flag', 'killedInfectedKnight'] },
    { id: 'watchers', name: 'Watcher Knights', chk: ['flag', 'killedBlackKnight'] },
    { id: 'nosk', name: 'Nosk', chk: ['flag', 'killedMimicSpider'] },
    { id: 'uumuu', name: 'Uumuu', chk: ['flag', 'killedMegaJellyfish'] },
    { id: 'hornet2', name: 'Hornet Sentinel', chk: ['flag', 'hornetOutskirtsDefeated'] },
    { id: 'traitor', name: 'Traitor Lord', chk: ['flag', 'killedTraitorLord'] },
    { id: 'collector', name: 'The Collector', chk: ['flag', 'killedJarCollector'] },
    { id: 'hiveknight', name: 'Hive Knight', chk: ['flag', 'killedHiveKnight'] },
  ],

  dreamers: [
    { id: 'monomon', name: 'Monomon the Teacher', chk: ['flag', 'monomonDefeated'] },
    { id: 'lurien', name: 'Lurien the Watcher', chk: ['flag', 'lurienDefeated'] },
    { id: 'herrah', name: 'Herrah the Beast', chk: ['flag', 'hegemolDefeated'] },
  ],

  warriors: [
    { id: 'gorb', name: 'Gorb', chk: ['flag', 'killedGhostAladar'] },
    { id: 'noeyes', name: 'No Eyes', chk: ['flag', 'killedGhostNoEyes'] },
    { id: 'marmu', name: 'Marmu', chk: ['flag', 'killedGhostMarmu'] },
    { id: 'xero', name: 'Xero', chk: ['flag', 'killedGhostXero'] },
    { id: 'elderhu', name: 'Elder Hu', chk: ['flag', 'killedGhostHu'] },
    { id: 'galien', name: 'Galien', chk: ['flag', 'killedGhostGalien'] },
    { id: 'markoth', name: 'Markoth', chk: ['flag', 'killedGhostMarkoth'] },
  ],

  colosseum: [
    { id: 'bronze', name: 'Trial of the Warrior', chk: ['flag', 'colosseumBronzeCompleted'] },
    { id: 'silver', name: 'Trial of the Conqueror', chk: ['flag', 'colosseumSilverCompleted'] },
    { id: 'gold', name: 'Trial of the Fool', chk: ['flag', 'colosseumGoldCompleted'] },
  ],

  grimm: [
    { id: 'grimm', name: 'Troupe Master Grimm', chk: ['flag', 'killedGrimm'] },
    { id: 'nkg', name: 'Nightmare King Grimm or Banishment', chk: ['any', ['flag', 'killedNightmareGrimm'], ['flag', 'destroyedNightmareLantern']] },
  ],

  godhome: [
    { id: 'godtuner', name: 'Godtuner', chk: ['flag', 'hasGodfinder'] },
    { id: 'p1', name: 'Pantheon of the Master', chk: ['door', 'bossDoorStateTier1'] },
    { id: 'p2', name: 'Pantheon of the Artist', chk: ['door', 'bossDoorStateTier2'] },
    { id: 'p3', name: 'Pantheon of the Sage', chk: ['door', 'bossDoorStateTier3'] },
    { id: 'p4', name: 'Pantheon of the Knight', chk: ['door', 'bossDoorStateTier4'] },
  ],

  // 46 grubs. They don't count by themselves, but Grubsong, Grubberfly's Elegy, a mask shard and a pale ore
  // come from the Grubfather. The save lists the room of every grub freed (scenesGrubRescued).
  grubs: [
    ['Crossroads_Acid', 'Crossroads_35'], ['Crossroads_Center', 'Crossroads_05'], ['Crossroads_Stag', 'Crossroads_03'],
    ['Crossroads_Spike', 'Crossroads_31'], ['Crossroads_Guarded', 'Crossroads_48'], ['Greenpath_Cornifer', 'Fungus1_06'],
    ['Greenpath_Journal', 'Fungus1_07'], ['Greenpath_MMC', 'Fungus1_13'], ['Greenpath_Stag', 'Fungus1_21'],
    ['Fog_Canyon', 'Fungus3_47'], ['Fungal_Bouncy', 'Fungus2_18'], ['Fungal_Spore_Shroom', 'Fungus2_20'],
    ['Deepnest_Mimic', 'Deepnest_36'], ['Deepnest_Nosk', 'Deepnest_31'], ['Deepnest_Spike', 'Deepnest_03'],
    ['Dark_Deepnest', 'Deepnest_39'], ['Beasts_Den', 'Deepnest_Spider_Town'], ['Kingdoms_Edge_Oro', 'Deepnest_East_14'],
    ['Kingdoms_Edge_Camp', 'Deepnest_East_11'], ['Hive_External', 'Hive_03'], ['Hive_Internal', 'Hive_04'],
    ['Basin_Requires_Wings', 'Abyss_19'], ['Basin_Requires_Dive', 'Abyss_17'], ['Waterways_Main', 'Waterways_04'],
    ['Ismas_Grove', 'Waterways_13'], ['Waterways_Requires_Tram', 'Waterways_14'], ['City_of_Tears_Left', 'Ruins1_05'],
    ['Soul_Sanctum', 'Ruins1_32'], ['Watchers_Spire', 'Ruins2_03'], ['City_of_Tears_Guarded', 'Ruins_House_01'],
    ['Kings_Station', 'Ruins2_07'], ['Resting_Grounds', 'RestingGrounds_10'], ['Crystal_Peak_Below_Chest', 'Mines_04'],
    ['Crystallized_Mound', 'Mines_35'], ['Crystal_Peak_Spike', 'Mines_03'], ['Crystal_Peak_Mimic', 'Mines_16'],
    ['Crystal_Peak_Crushers', 'Mines_19'], ['Crystal_Heart', 'Mines_31'], ['Hallownest_Crown', 'Mines_24'],
    ['Howling_Cliffs', 'Fungus1_28'], ['Queens_Gardens_Stag', 'Fungus3_10'], ['Queens_Gardens_Marmu', 'Fungus3_48'],
    ['Queens_Gardens_Top', 'Fungus3_22'], ['Collector_1', 'Ruins2_11', 1], ['Collector_2', 'Ruins2_11', 2],
    ['Collector_3', 'Ruins2_11', 3],
  ].map(([id, room, nth]) => ({ id, room, name: 'Grub', source: 'world', chk: ['grub', room, nth || 1] })),
};

const ENDINGS = [
  { id: 'thk', name: 'The Hollow Knight', chk: ['flag', 'killedHollowKnight'] },
  { id: 'siblings', name: 'Sealed Siblings', chk: ['siblings'] },
  { id: 'radiance', name: 'Dream No More', chk: ['flag', 'killedFinalBoss'] },
  { id: 'void', name: 'Embrace the Void', chk: ['door', 'bossDoorStateTier5'] },
  { id: 'flower', name: 'Delicate Flower', chk: ['flower'] },
];
const ENDING_NOTE = 'Any ending finishes the game. Steel Heart pops on the completion screen if this Steel Soul save is at 100% or more when the credits roll, so the quickest way is to reach 100% and then beat the Hollow Knight. The save does not record Sealed Siblings or Delicate Flower on its own, so those show as unknown.';

// The 63 Steam achievements (names and texts from Steam's own list for the game).
const ACHIEVEMENTS = [
  ['STEELSOUL_COMPLETION', 'Steel Heart', 'Achieve 100% game completion and finish the game in Steel Soul mode'],
  ['STEELSOUL', 'Steel Soul', 'Finish the game in Steel Soul mode'],
  ['COMPLETION', 'Completion', 'Achieve 100% game completion and finish the game'],
  ['SPEED_COMPLETION', 'Speed Completion', 'Achieve 100% game completion and finish the game in under 20 hours'],
  ['COMPLETIONGG', 'Pure Completion', 'Achieve 112% game completion and finish the game.'],
  ['SPEEDRUN_1', 'Speedrun 1', 'Complete the game in under 10 hours'],
  ['SPEEDRUN_2', 'Speedrun 2', 'Complete the game in under 5 hours'],
  ['CHARMED', 'Charmed', 'Acquire your first Charm'],
  ['ENCHANTED', 'Enchanted', 'Acquire half of Hallownest’s Charms'],
  ['BLESSED', 'Blessed', 'Acquire all Charms and receive Salubra’s blessing'],
  ['PROTECTED', 'Protected', 'Acquire 4 Mask Shards'],
  ['MASKED', 'Masked', 'Acquire all Mask Shards'],
  ['SOULFUL', 'Soulful', 'Acquire 3 Vessel Fragments'],
  ['WORLDSOUL', 'Worldsoul', 'Acquire all Vessel Fragments'],
  ['FK_DEFEAT', 'Falsehood', 'Defeat the False Knight'],
  ['DREAM_FK', 'Strength', 'Defeat the Failed Champion'],
  ['HORNET_1', 'Test of Resolve', 'Defeat Hornet in Greenpath'],
  ['HORNET_2', 'Proof of Resolve', 'Defeat Hornet in Kingdom’s Edge'],
  ['SOUL_MASTER_DEFEAT', 'Illumination', 'Defeat the Soul Master'],
  ['DREAM_SOUL_MASTER_DEFEAT', 'Mortality', 'Defeat the Soul Tyrant'],
  ['BROKEN_VESSEL', 'Release', 'Defeat the Broken Vessel'],
  ['DREAM_BROKEN_VESSEL', 'Peace', 'Defeat the Lost Kin'],
  ['DUNG_DEFENDER', 'Honour', 'Defeat the Dung Defender'],
  ['WHITE_DEFENDER', 'Memory', 'Defeat White Defender'],
  ['MANTIS_LORDS', 'Respect', 'Defeat the Mantis Lords'],
  ['COLLECTOR', 'Obsession', 'Defeat the Collector'],
  ['TRAITOR_LORD', 'Execution', 'Defeat the Traitor Lord'],
  ['ZOTE', 'Rivalry', 'Defeat Zote in the Colosseum of Fools'],
  ['GREY_PRINCE', 'Dark Romance', 'Defeat Grey Prince Zote'],
  ['NEGLECT', 'Neglect', 'Leave Zote to die'],
  ['ATTUNEMENT', 'Attunement', 'Collect 600 Essence'],
  ['AWAKENING', 'Awakening', 'Collect 1800 Essence and awaken the Dream Nail'],
  ['ASCENSION', 'Ascension', 'Collect 2400 Essence and hear the Seer’s final words'],
  ['GRUBFRIEND', 'Grubfriend', 'Rescue half of the imprisoned grubs'],
  ['METAMORPHOSIS', 'Metamorphosis', 'Rescue all of the imprisoned grubs'],
  ['NAILSMITH_KILL', 'Purity', 'Slay the Nailsmith with the Pure Nail'],
  ['NAILSMITH_SPARE', 'Happy Couple', 'Allow the Nailsmith to find a new calling'],
  ['QUIRREL_EPILOGUE', 'Witness', 'Spend a final moment with Quirrel'],
  ['MOURNER', 'Solace', 'Bring peace to the Grey Mourner'],
  ['MR_MUSHROOM', 'Passing of the Age', 'Aid the Herald in moving on'],
  ['STAG_STATION_HALF', 'Connection', 'Open half of Hallownest’s Stag Stations'],
  ['STAG_STATION_ALL', 'Hope', 'Open all of Hallownest’s Stag Stations and discover the Stag Nest'],
  ['MAP', 'Cartographer', 'Acquire a map of each area'],
  ['HUNTER_1', 'Keen Hunter', 'Record all of Hallownest’s creatures in the Hunter’s Journal'],
  ['HUNTER_2', 'True Hunter', 'Receive the Hunter’s Mark'],
  ['TEACHER', 'Teacher', 'Destroy Monomon the Teacher'],
  ['WATCHER', 'Watcher', 'Destroy Lurien the Watcher'],
  ['BEAST', 'Beast', 'Destroy Herrah the Beast'],
  ['COLOSSEUM_1', 'Warrior', 'Complete the Trial of the Warrior'],
  ['COLOSSEUM_2', 'Conqueror', 'Complete the Trial of the Conqueror'],
  ['COLOSSEUM_3', 'Fool', 'Complete the Trial of the Fool'],
  ['GRIMM', 'Grand Performance', 'Defeat Troupe Leader Grimm'],
  ['NIGHTMARE_GRIMM', 'Ritual', 'Defeat the Nightmare King and complete the Ritual'],
  ['BANISHMENT', 'Banishment', 'Banish the Grimm Troupe from Hallownest'],
  ['VOID', 'Void', 'Remember the past and unite the Abyss'],
  ['ENDING_A', 'The Hollow Knight', 'Defeat the Hollow Knight and become the Vessel'],
  ['ENDING_B', 'Sealed Siblings', 'Defeat the Hollow Knight with Hornet by your side'],
  ['ENDING_C', 'Dream No More', 'Defeat the Radiance and consume the light'],
  ['PANTHEON1', 'Brotherhood', 'Complete the Pantheon of the Master'],
  ['PANTHEON2', 'Inspiration', 'Complete the Pantheon of the Painter'],
  ['PANTHEON3', 'Focus', 'Complete the Pantheon of the Sage'],
  ['PANTHEON4', 'Soul & Shade', 'Complete the Pantheon of the Knight'],
  ['ENDINGD', 'Embrace the Void', 'Ascend the Pantheon of Hallownest and take your place at its peak'],
].map(([id, name, desc]) => ({ id, name, desc }));
