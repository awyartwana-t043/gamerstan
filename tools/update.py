"""Fetches numbers from Steam.
python3 tools/update.py       player counts and prices -> live.js  (GitHub runs this every hour)
                              and the latest official patch notes and the news of Xbox and PlayStation -> updates.js
                              and the visits of each game -> views.js
python3 tools/update.py --notes [n]   prints the text of patch notes that patches.js does not explain yet, most played games first
python3 tools/update.py --wire        prints the newest news of Xbox and PlayStation with their text, for writing news.js
python3 tools/update.py --pc  PC requirements  -> pc.js    (run by hand after adding a game)
"""
import email.utils, json, os, re, sys, time, html, urllib.error, urllib.request, datetime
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

# Which announcements on Steam are patch notes: Steam's own mark, or the words in the title
IS_PATCH = re.compile(r'patch|hot ?-?fix|title update|game update|latest update|release notes|change ?log|gameplay update|\bupdate\b.*\d|\bv(er(sion)?)?\.? ?\d|\b\d+\.\d+(\.\d+)*\b|\bupdate (is )?(now|out|live)|(season|operation|act) .*(live|out now|available|begins)|is live$', re.I)
NO_PATCH = re.compile(r'sale\b|award|vote|survey|stream|% off|anti-?cheat|metrics|preview|designer|dev(eloper)? (blog|diary|stream)|roadmap|showcase|postponed|soundtrack|merch|wallpaper|contest|coming soon|known issues|save up|double|triple|rewards|bonus|free weekend|replay|community update|maintenance|tournament|major\b(?! update)|recap', re.I)
VERSION = re.compile(r'\b(?:v(?:er(?:sion)?)?\.? ?)?(\d+(?:\.\d+)+[a-z]?)\b', re.I)

def patches(game, full=False):
    """[[time, title, number on Steam, version], ...] of one game, newest first."""
    d = get(f'https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid={game[1][0]}&count=12&maxlength={0 if full else 1}&feeds=steam_community_announcements')
    out = []
    for x in d['appnews']['newsitems']:
        title = re.sub(r'\s+', ' ', x['title']).strip()
        if 'patchnotes' in (x.get('tags') or []) or IS_PATCH.search(title) and not NO_PATCH.search(title):
            v = VERSION.search(title); out.append([x['date'], title, x['gid'], v[1] if v else ''] + ([x['contents']] if full else []))
    return out[:3]

def text_of(url):
    r = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (site build)', 'Accept-Language': 'en-US'})
    return urllib.request.urlopen(r, timeout=25).read().decode('utf8', 'replace')

stamp = lambda t: int(datetime.datetime.fromisoformat(t.replace('Z', '+00:00')).timestamp())

def riot(site):
    page = text_of(site + '/en-us/news/tags/patch-notes/'); data = json.loads(re.search(r'id="__NEXT_DATA__"[^>]*>(.*?)</script>', page, re.S)[1]); out = []
    def walk(x):
        if isinstance(x, dict):
            url = ((x.get('action') or {}).get('payload') or {}).get('url', '') if isinstance(x.get('action'), dict) else ''
            if x.get('publishedAt') and 'patch' in str(url): out.append([stamp(x['publishedAt']), x['title'], site + url if url.startswith('/') else url, (re.search(r'\d+\.\d+', x['title']) or [''])[0]])
            for v in x.values(): walk(v)
        elif isinstance(x, list):
            for v in x: walk(v)
    walk(data); return sorted({x[2]: x for x in out}.values(), reverse=True)[:3]

def minecraft():
    d = json.loads(text_of('https://feedback.minecraft.net/api/v2/help_center/en-us/articles.json?sort_by=created_at&sort_order=desc&per_page=40'))['articles']
    full = [a for a in d if re.search(r'\d+\.\d+', a['title']) and not re.search(r'Preview|Beta|Snapshot|Candidate|Pre-?Release', a['title'], re.I)]
    return [[stamp(a['created_at']), a['title'], a['html_url'], re.search(r'\d+(\.\d+)+', a['title'])[0]] for a in full][:3]

# Games that are not on Steam but publish their patch notes on a page of their own
OTHER = {'lol': lambda: riot('https://www.leagueoflegends.com'), 'valorant': lambda: riot('https://playvalorant.com'), 'minecraft': minecraft}

def wire():
    """[[time, title, link, who], ...] the ten newest posts of Xbox Wire and PlayStation Blog."""
    out = []
    for who, url in (('xbox', 'https://news.xbox.com/en-us/feed/'), ('ps', 'https://blog.playstation.com/feed/')):
        for item in re.findall(r'<item>(.*?)</item>', text_of(url), re.S)[:10]:
            part = lambda tag: html.unescape(re.sub(r'<!\[CDATA\[|\]\]>', '', (re.search(rf'<{tag}>(.*?)</{tag}>', item, re.S) or ['', ''])[1])).strip()
            out.append([int(email.utils.parsedate_to_datetime(part('pubDate')).timestamp()), part('title'), part('link'), who, part('content:encoded')])
    return sorted(out, reverse=True)

def epic():
    """[[title, free from, free until], ...]: what the Epic Games Store gives away now and next."""
    d = json.loads(text_of('https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=IQ'))['data']['Catalog']['searchStore']['elements']; out = []
    for e in d:
        p = e.get('promotions') or {}
        for x in (p.get('promotionalOffers') or []) + (p.get('upcomingPromotionalOffers') or []):
            for o in x['promotionalOffers']:
                if o['discountSetting']['discountPercentage'] == 0: out.append([e['title'], stamp(o['startDate']), stamp(o['endDate'])])
    return sorted(out, key=lambda x: x[1])

SPACE = re.search(r'SPACE = "(\w+)"', open(os.path.join(root, 'app.js'), encoding='utf8').read())[1]
def visits():
    """{game: visits} from the shared counter that app.js adds to. Games nobody has opened are left out."""
    ids = re.findall(r'\{ id: "([^"]+)", name: "[^"]+", date:', data); out = {}
    def one(i):
        for wait in (3, 8, 0):
            try: return i, get(f'https://abacus.jasoncameron.dev/get/{SPACE}/{i}').get('value', 0)
            except urllib.error.HTTPError as e:
                if e.code == 404: return i, 0
                if not wait: raise
                time.sleep(wait)
    with ThreadPoolExecutor(3) as pool:
        for i, n in pool.map(one, ids):
            if n: out[i] = n
    return out

def explained():
    """Keys of the patch notes that patches.js already explains: the number on Steam, or the last part of the link."""
    try: return set(re.findall(r'^  "([^"]+)": \{', open(os.path.join(root, 'patches.js'), encoding='utf8').read(), re.M))
    except OSError: return set()

key = lambda link: link.rstrip('/').split('/')[-1]
plain = lambda t: re.sub(r'\n\s*\n+', '\n', re.sub(r'[ \t]+', ' ', html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<(script|style|svg|nav|footer)\b.*?</\1>', '', re.sub(r'<li[^>]*>', '\n- ', re.sub(r'</(p|h\d|li|div)>|<br[^>]*>', '\n', t)), flags=re.S))))).strip()

def readable(t):
    t = re.sub(r'\{STEAM_CLAN[^}]*\}\S*|https?://\S+\.(?:png|jpg|gif)|\[/?(?:img|b|i|u|url|p|h\d|list|olist|table|tr|td|th|hr|previewyoutube|carousel|strike|quote|code|spoiler|expand|dynamiclink|video)[^\]]*\]', ' ', t)
    return re.sub(r'\n\s*\n+', '\n', re.sub(r'[ \t]+', ' ', t.replace('[*]', '\n- ').replace('[/*]', ''))).strip()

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

if '--notes' in sys.argv:
    # The whole text, for writing patches.js. Most played games first, only the newest one of each game, not older than 45 days
    n = next((int(a) for a in sys.argv if a.isdigit()), 10)
    live = json.loads(re.search(r'const LIVE = (.*);', open(os.path.join(root, 'live.js'), encoding='utf8').read(), re.S)[1])['now']; have = explained(); shown = 0
    limit = next((int(a[6:]) for a in sys.argv if a.startswith('--max=')), 6000)
    for g, find in OTHER.items():
        got = ask(lambda _: find(), [g])
        if not got or key(got[0][2]) in have or time.time() - got[0][0] > 45 * 86400: continue
        when, title, link, version = got[0]
        try: body = plain(text_of(link)) if g != 'minecraft' else plain(json.loads(text_of('https://feedback.minecraft.net/api/v2/help_center/en-us/articles/' + re.search(r'articles/(\d+)', link)[1] + '.json'))['article']['body'])
        except Exception as e: body = f'(open the link: {e})'
        print(f'\n===== game: {g} | key: {key(link)} | {datetime.date.fromtimestamp(when)} | version: {version or "-"} | {title}\n{link}\n{body[:limit]}')
    for g in sorted(games, key=lambda g: -live.get(g[0], 0)):
        if shown == n: break
        got = ask(lambda x: patches(x, True), g)
        if not got or got[0][2] in have or time.time() - got[0][0] > 45 * 86400: continue
        when, title, gid, version, text = got[0]; shown += 1
        print(f'\n===== game: {g[0]} | key: {gid} | {datetime.date.fromtimestamp(when)} | version: {version or "-"} | {title}\nhttps://store.steampowered.com/news/app/{g[1][0]}/view/{gid}\n{readable(text)[:limit]}')
elif '--wire' in sys.argv:
    for when, title, link, who, body in wire(): print(f'\n===== {who} | {datetime.date.fromtimestamp(when)} | {title}\n{link}\n{plain(body)[:1500]}')
elif '--pc' in sys.argv:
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

    # updates.js: [time, title, number on Steam, version]. A game keeps what it had when Steam does not answer
    try: old = json.loads(re.search(r'const UPDATES = (.*);', open(os.path.join(root, 'updates.js'), encoding='utf8').read(), re.S)[1]); before, gave = old.get('wire', []), old.get('epic', []); old = old['list']
    except (OSError, TypeError, ValueError, KeyError): old, before, gave = {}, [], []
    new = {k: v or old.get(k) for k, v in fetch(patches).items()}; new = {k: v for k, v in new.items() if v}
    for g in ('battlefield-1', 'battlefield-4', 'cod-bo6', 'cod-bo7'): new.pop(g, None)     # they repeat the notes of the newest game of the series
    for g, find in OTHER.items():
        got = ask(lambda _: find(), [g]) or old.get(g)
        if got: new[g] = got
    if len(new) < len(old) * .7: sys.exit('few patch notes, updates.js not changed')
    try: posts = [x[:4] for x in wire()]
    except Exception as e: print('Xbox and PlayStation kept from earlier:', e); posts = before
    try: gifts = epic()
    except Exception as e: print('Epic kept from earlier:', e); gifts = gave
    save('updates.js', f'const UPDATES = {{\n"at": "{at}",\n"list": {dump(new)},\n"epic": {json.dumps(gifts, ensure_ascii=False)},\n"wire": {json.dumps(posts, ensure_ascii=False, indent=1)}\n}};\n')
    print(len(new), 'games with patch notes,', len(posts), 'posts of Xbox and PlayStation')
    try: save('views.js', f'const VIEWS = {{"at": "{at}", "list": {json.dumps(visits())}}};\n')
    except Exception as e: print('visits kept from earlier:', e)
