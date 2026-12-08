"""List every item key (category:id) in src/data.js into tools/items.tsv, for the guide and link files.
usage: py tools/list_items.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'src', 'data.js'), encoding='utf-8').read()
rows = []
charms = re.findall(r"\[(\d+), '([^']+)'\]", src.split('const W =')[0])
rows += [(f'charms:c{n}', name, '', f'gotCharm_{n}') for n, name in charms]
body = src.split('const DATA = {')[1].split('\nconst ENDINGS')[0]
for cat, block in re.findall(r"\n  (\w+): \[(.*?)\n  \]", body, re.S):
    if cat == 'charms': continue
    if cat == 'grubs':
        for gid, room in re.findall(r"\['(\w+)', '(\w+)'", block):
            rows.append((f'grubs:{gid}', 'Grub', room, f'scenesGrubRescued has {room}'))
        continue
    for line in block.splitlines():
        m = re.search(r"W\('(\w+)', '([^']+)', '([^']+)'\)", line)
        if m:
            rows.append((f'{cat}:{m[1]}', m[2], m[1], f'world pickup "{m[3]}" in {m[1]}')); continue
        m = re.search(r"id: '(\w+)'.*?name: '([^']+)'(.*)", line)
        if m:
            chk = re.search(r"chk: (\[.*\])", m[3])
            room = re.search(r"room: '(\w+)'", line)
            src_ = re.search(r"source: '(\w+)'", line)
            rows.append((f'{cat}:{m[1]}', m[2], room[1] if room else '', (src_[1] + ' ' if src_ else '') + (chk[1] if chk else '')))
for eid, name in re.findall(r"\{ id: '(\w+)', name: '([^']+)'", src.split('const ENDINGS')[1].split('const ENDING_NOTE')[0]):
    rows.append((f'endings:{eid}', name, '', 'ending'))
out = os.path.join(ROOT, 'tools', 'items.tsv')
with open(out, 'w', encoding='utf-8', newline='\n') as f:
    f.write('key\tname\troom\tsave check\n')
    for r in rows: f.write('\t'.join(r) + '\n')
print(len(rows), 'items ->', out)
