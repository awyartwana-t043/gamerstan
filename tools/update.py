"""Fetches numbers from Steam.
python3 tools/update.py       player counts and prices -> live.js  (GitHub runs this every hour)
python3 tools/update.py --pc  PC requirements  -> pc.js    (run by hand after adding a game)
"""
import json, os, re, sys, time, html, urllib.request, datetime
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

def prices():
    """{game: [price now, normal price, discount %]} in US cents, as Steam sells it in Iraq. Free games and games Steam does not sell are left out."""
    apps = sorted({a for _, ids, req in games for a in [req, *ids]}); found = {}
    for i in range(0, len(apps), 60):
        d = get('https://store.steampowered.com/api/appdetails?filters=price_overview&cc=iq&appids=' + ','.join(map(str, apps[i:i + 60])))
        for a, x in d.items():
            p = x.get('data') and x['data'].get('price_overview') if x.get('success') else None
            if p and p['currency'] == 'USD': found[int(a)] = [p['final'], p['initial'], p['discount_percent']]
        time.sleep(1)
    return {g: found[a] for g, ids, req in games for a in [next((a for a in [req, *ids] if a in found), None)] if a}

def clean(s):
    s = re.sub(r'[™®©"]|\(R\)|\bTM\b|\(REBAR ON\)', ' ', s); s = re.sub(r'\b[Cc]ore\s*(?=i\d)', 'Core ', s)
    s = re.sub(r'\s*(available space|GB Memory|or [Ee]quivalent|or higher|or better)', lambda m: ' GB' if 'GB' in m[1] else '', s)
    s = re.sub(r'\b(RAM|DDR4 Dual Channel|Dual Channel|SSD(?= GB))\s*', '', s)
    s = re.sub(r'\s*(\||(?<=\S)/(?=\s|[A-Z]))\s*|\s/(?=[A-Z])', ' / ', s)
    s = re.sub(r'\s+([),])', r'\1', re.sub(r'\(\s*\)', '', s))
    return re.sub(r'\s+', ' ', s).strip(' ,.')

def needs(app):
    d = get(f'https://store.steampowered.com/api/appdetails?appids={app}&cc=us&l=english')[str(app)]
    r = d['data'].get('pc_requirements') if d['success'] else None; out = {}
    for name, key in (('min', 'minimum'), ('rec', 'recommended')):
        t = html.unescape(re.sub(r'<br\s*/?>|</li>', '\n', (r or {}).get(key, ''))); t = re.sub(r'<[^>]+>', '', t)
        row = [clean(m[1]) if (m := re.search(k + r'\s*:\s*(.*)', t)) else '' for k in ('Processor', 'Graphics', 'Memory', 'Storage')]
        if any(row): out[name] = row
    return out

def ask(job, game):
    """Three tries. None when Steam does not answer, so one bad reply never becomes a zero on the site."""
    for wait in (2, 6, 0):
        try: return job(game) or None
        except Exception as e: print(game[0], e); time.sleep(wait)

def fetch(job):
    with ThreadPoolExecutor(6) as pool:
        return dict(zip([g[0] for g in games], pool.map(lambda g: ask(job, g), games)))

def count(game):
    each = [players(app) for app in game[1]]
    return sum(each) if all(each) else 0

def dump(x): return '{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in x.items()) + '\n}'
def save(name, text): open(os.path.join(root, name), 'w', encoding='utf8').write('/* ئەم فایلە بە tools/update.py دروست دەکرێت، بە دەست مەیگۆڕە */\n' + text)

if '--pc' in sys.argv:
    # Some old games list no requirements. What we already have stays when Steam gives nothing this time
    try: last = json.loads(re.search(r'const PC = (.*);', open(os.path.join(root, 'pc.js'), encoding='utf8').read(), re.S)[1])
    except (OSError, TypeError, ValueError): last = {}
    pc = {k: v or last.get(k) for k, v in fetch(lambda g: needs(g[2])).items()}
    without = [k for k, v in pc.items() if not v]; pc = {k: v for k, v in pc.items() if v}
    if len(without) > len(games) / 10: sys.exit(f'only {len(pc)} of {len(games)} answered, pc.js not changed')
    print(len(pc), 'games, without requirements:', *without)
    save('pc.js', f'/* پرۆسێسەر، کارتی گرافیک، RAM، بۆشایی */\nconst PC = {dump(pc)};\n')
else:
    # live.js: at = when we asked, now = players, old = games Steam did not answer for and the time their number is from,
    # price = [now, normal, discount %] in US cents, sold = when we asked for the prices
    try: last = json.loads(re.search(r'const LIVE = (.*);', open(os.path.join(root, 'live.js'), encoding='utf8').read(), re.S)[1])
    except (OSError, TypeError, ValueError): last = {'at': '', 'now': {}, 'old': {}}
    at = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ')
    now, old = {}, {}
    for k, n in fetch(count).items():
        if n: now[k] = n
        elif k in last['now']: now[k] = last['now'][k]; old[k] = last['old'].get(k, last['at'])
    if len(old) > len(games) / 2: sys.exit('Steam is not answering, live.js not changed')
    try:
        price, sold = prices(), at
        if len(price) < len(last.get('price', {})) * .7: raise ValueError(f'only {len(price)} prices')
    except Exception as e: print('prices kept from earlier:', e); price, sold = last.get('price', {}), last.get('sold', '')
    save('live.js', f'const LIVE = {{\n"at": "{at}",\n"now": {dump(now)},\n"old": {json.dumps(old)},\n"sold": "{sold}",\n"price": {dump(price)}\n}};\n')
    print(at, len(now), 'games,', len(old), 'kept from earlier,', len(price), 'prices,', sum(p[2] > 0 for p in price.values()), 'on sale')
