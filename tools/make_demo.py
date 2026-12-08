"""Write src/demo-save.json: a made-up mid-game Steel Soul save that the page shows
before you open your own. Only the fields the tracker reads are included.
usage: py tools/make_demo.py"""
import json, os

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

charms = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 26, 30, 31, 32, 33, 37]
flags = ['hasDash', 'hasWalljump', 'hasSuperDash', 'hasAcidArmour', 'hasDreamNail', 'hasLantern', 'hasTramPass',
         'hasCityKey', 'hasSlykey', 'hasCyclone', 'hasDashSlash', 'hasCharm',
         'killedBigFly', 'killedFalseKnight', 'killedMawlek', 'hornet1Defeated', 'killedMantisLord', 'killedMageLord',
         'killedDungDefender', 'killedInfectedKnight', 'killedMegaJellyfish', 'monomonDefeated',
         'killedGhostAladar', 'killedGhostNoEyes', 'killedGhostMarmu', 'killedGhostXero', 'falseKnightDreamDefeated',
         'colosseumBronzeCompleted', 'slyShellFrag1', 'slyShellFrag2', 'slyShellFrag3', 'slyVesselFrag1',
         'dreamReward1', 'dreamReward2', 'dreamReward3', 'dreamReward4', 'dreamReward5',
         'mapCrossroads', 'mapGreenpath', 'mapFungalWastes', 'mapCity', 'mapWaterways', 'mapFogCanyon', 'mapMines']
shard_rooms = ['Room_Bretta', 'Crossroads_09', 'Crossroads_13', 'Fungus1_36', 'Fungus2_01', 'Waterways_04b']
vessel_rooms = ['Fungus1_13', 'Crossroads_37', 'Ruins2_09']
grub_rooms = ['Crossroads_35', 'Crossroads_05', 'Crossroads_03', 'Crossroads_31', 'Crossroads_48', 'Fungus1_06',
              'Fungus1_07', 'Fungus1_13', 'Fungus1_21', 'Fungus2_18', 'Fungus2_20', 'Ruins1_05', 'Ruins1_32',
              'Waterways_04', 'Mines_04', 'Mines_03', 'Mines_31', 'Fungus3_47']

pd = {
    'version': '1.5.78.11833', 'profileID': 1, 'permadeathMode': 1, 'playTime': 31.6 * 3600,
    'maxHealthBase': 7, 'heartPieces': 1,            # 9 shards: 6 world + 3 from Sly
    'MPReserveMax': 33, 'vesselFragments': 2,        # 5 fragments: 3 world + Sly + Seer
    'fireballLevel': 1, 'quakeLevel': 1, 'screamLevel': 1,
    'nailSmithUpgrades': 2, 'ore': 1,                # 2 ore found (Seer, Crystal Peak), one spent
    'dreamOrbs': 742, 'grubsCollected': len(grub_rooms), 'grubRewards': 16, 'stationsOpened': 6,
    'royalCharmState': 1, 'charmsOwned': len(charms), 'geo': 1830,
    'scenesGrubRescued': grub_rooms,
    'bossDoorStateTier1': {'completed': False}, 'bossDoorStateTier5': {'completed': False},
    'journalEntriesCompleted': 96, 'journalEntriesTotal': 146,
}
pd.update({f: True for f in flags})
pd.update({f'gotCharm_{n}': True for n in charms})
bools = [{'sceneName': r, 'id': 'Heart Piece', 'activated': True, 'semiPersistent': False} for r in shard_rooms] + \
        [{'sceneName': r, 'id': 'Vessel Fragment', 'activated': True, 'semiPersistent': False} for r in vessel_rooms] + \
        [{'sceneName': 'Mines_34', 'id': 'Shiny Item Stand', 'activated': True, 'semiPersistent': False}]
save = {'playerData': pd, 'sceneData': {'geoRocks': [], 'persistentBoolItems': bools, 'persistentIntItems': []}}
out = os.path.join(root, 'src', 'demo-save.json')
json.dump(save, open(out, 'w', encoding='utf-8'), indent=1)
print(out)
