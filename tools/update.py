"""Fetches player counts and PC requirements from Steam: python3 tools/update.py  ->  live.js, pc.js"""
import json, os, re, html, urllib.request, datetime
from concurrent.futures import ThreadPoolExecutor

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
data = open(os.path.join(root, 'data.js'), encoding='utf8').read()
games = []
for line in re.findall(r'\{ id: "[^"]+", name: "[^"]+", date:.*', data):
    ids = re.search(r'steam: \[([\d, ]+)\]', line)
    if ids:
        ids = [int(x) for x in ids[1].split(',')]; req = re.search(r'req: (\d+)', line)
        games.append((re.search(r'id: "([^"]+)"', line)[1], ids, int(req[1]) if req else ids[0]))

def get(url):
    r = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (site build)'})
    return json.load(urllib.request.urlopen(r, timeout=20))

def players(app):
    return get(f'https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid={app}')['response'].get('player_count', 0)

def clean(s):
    s = re.sub(r'[™®©"]|\(R\)|\bTM\b|\(REBAR ON\)', ' ', s); s = re.sub(r'\b[Cc]ore\s*(?=i\d)', 'Core ', s)
    s = re.sub(r'\s*(available space|GB Memory|or [Ee]quivalent|or higher|or better)', lambda m: ' GB' if 'GB' in m[1] else '', s)
    s = re.sub(r'\b(RAM|DDR4 Dual Channel|Dual Channel|SSD(?= GB))\s*', '', s)
    s = re.sub(r'\s*(\||(?<=\S)/(?=\s|[A-Z]))\s*|\s/(?=[A-Z])', ' / ', s)
    return re.sub(r'\s+', ' ', s).strip(' ,.')

def needs(app):
    d = get(f'https://store.steampowered.com/api/appdetails?appids={app}&cc=us&l=english')[str(app)]
    r = d['data'].get('pc_requirements') if d['success'] else None; out = {}
    for name, key in (('min', 'minimum'), ('rec', 'recommended')):
        t = html.unescape(re.sub(r'<br\s*/?>|</li>', '\n', (r or {}).get(key, ''))); t = re.sub(r'<[^>]+>', '', t)
        row = [clean(m[1]) if (m := re.search(k + r'\s*:\s*(.*)', t)) else '' for k in ('Processor', 'Graphics', 'Memory', 'Storage')]
        if any(row): out[name] = row
    return out

with ThreadPoolExecutor(8) as pool:
    now = dict(zip([g[0] for g in games], pool.map(lambda g: sum(players(a) for a in g[1]), games)))
    pc = dict(zip([g[0] for g in games], pool.map(lambda g: needs(g[2]), games)))
at = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ')
note = '/* ئەم فایلە بە tools/update.py دروست دەکرێت، بە دەست مەیگۆڕە */\n'
dump = lambda x: '{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in x.items()) + '\n}'
open(os.path.join(root, 'live.js'), 'w', encoding='utf8').write(f'{note}const LIVE = {{ at: "{at}", now: {dump(now)} }};\n')
open(os.path.join(root, 'pc.js'), 'w', encoding='utf8').write(f'{note}/* کارتی پرۆسێسەر، کارتی گرافیک، RAM، بۆشایی */\nconst PC = {dump(pc)};\n')
print(at, len(now), 'games')
