"""Downloads the official pictures of every game and prepares them for the site.
python3 tools/pictures.py            all games
python3 tools/pictures.py id id ...  only these games

img/<id>.webp      wide picture, 1600 px
img/<id>-s.webp    small picture, 640x360
img/<id>-p.webp    cover, 480x720
img/<id>-1.webp    screenshots (-1, -2, -3), 1100 px
pictures.js        how many screenshots each game has, and which wide pictures are small

Steam games: screenshots and cover from Steam. Other games: the pictures Metacritic publishes.
GTA VI: frames of Rockstar's own videos on YouTube (see FILM).
The pictures belong to the companies that made the games.
"""
import html, io, json, os, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
data = open(os.path.join(root, 'data.js'), encoding='utf8').read()

# Which pictures to use: first the wide one, then (Steam only) the three below it
PICK = {
    'fortnite': [0],
    'gta-5': [0, 2, 7, 10], 'rdr-2': [3, 4, 1, 2], 'fc-27': [4, 1, 6, 5], 'battlefield-6': [5, 2, 4, 7],
    'apex': [1, 3, 4, 0], 'it-takes-two': [4, 0, 6, 5], 'cod-mw4': [7, 1, 8, 3], 'ac-black-flag': [5, 9, 6, 2],
    'ac-shadows': [4, 1, 6, 2], 'ac-valhalla': [0, 2, 1, 3], 'r6-siege': [2, 1, 0, 7], 'god-of-war': [10, 1, 8, 4],
    'last-of-us-2': [0, 11, 9, 10], 'spider-man-2': [4, 10, 8, 2], 'tsushima': [1, 6, 5, 3], 'witcher-3': [0, 3, 2, 10],
    'cyberpunk-2077': [9, 2, 4, 11], 'elden-ring': [0, 7, 6, 4], 'sekiro': [0, 1, 3, 4], 're-4': [3, 4, 10, 9],
    're-requiem': [1, 0, 9, 2], 'mh-world': [0, 1, 3, 6], 'sf-6': [0, 2, 4, 7], 'baldurs-gate-3': [2, 0, 7, 5],
    'cs-2': [1, 2, 6, 11], 'dota-2': [0, 4, 3, 9], 'rocket-league': [0, 9, 2, 3], 'skyrim': [1, 0, 4, 7],
    'fallout-4': [0, 1, 4, 6], 'starfield': [2, 7, 4, 5], 'overwatch': [3, 1, 8, 7], 'diablo-4': [0, 4, 8, 7],
    'persona-5': [6, 1, 7, 5], 'yakuza-iw': [7, 3, 0, 9], 'ff7-rebirth': [0, 1, 3, 2], 'ff14': [2, 4, 7, 0],
}
# Rocket League still has a page on Steam; the page of Black Ops 6 shows a newer Call of Duty, so it is left out
APP = {'rocket-league': '252950', 'cod-bo6': ''}

# GTA VI is not on Steam and Metacritic only has a tiny cover, so its pictures are frames of Rockstar's videos.
# Each one: video/frame, and the part of the frame to keep (left, top, right, bottom). Order: wide picture, then the screenshots
FILM = {'gta-6': {'cover': ('INjHGpMRjRA/oar2', (76, 447, 1005, 1473)), 'shots': [
    ('rz1B4B2yBZY/maxres2', (84, 41, 1216, 678)), ('_yl5ELcmugI/oar2', (110, 62, 1810, 1018)),
    ('rz1B4B2yBZY/maxres3', (75, 41, 1206, 677)), ('_yl5ELcmugI/oar1', (110, 62, 1810, 1018))]}}

games = {}
for line in re.findall(r'\{ id: "[^"]+", name: "[^"]+", date:.*', data):
    f = lambda p: (re.search(p, line) or [0, ''])[1]
    gid = f(r'id: "([^"]+)"')
    games[gid] = (APP.get(gid, f(r'req: (\d+)') or f(r'steam: \[(\d+)')), f(r'mc: "([^"]+)"'))

def get(url):
    r = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    for last in (0, 0, 1):
        try: return urllib.request.urlopen(r, timeout=30).read()
        except Exception:
            if last: raise

picture = lambda url: Image.open(io.BytesIO(get(url))).convert('RGB')

def crop(im, w, h):
    """Cuts the picture to w:h, a little above the middle so faces stay in, and never makes it bigger."""
    k = min(im.width / w, im.height / h); cw, ch = round(w * k), round(h * k)
    x, y = (im.width - cw) // 2, (im.height - ch) // 5
    im = im.crop((x, y, x + cw, y + ch))
    return im.resize((w, h), Image.LANCZOS) if cw > w else im

def save(im, name, q):
    im.save(os.path.join(root, 'img', name + '.webp'), quality=q, method=5)

def steam(app):
    page = json.loads(get(f'https://store.steampowered.com/api/appdetails?appids={app}&filters=basic,screenshots'))[str(app)]['data']
    shots = [s['path_full'] for s in page['screenshots']]
    ask = json.dumps({'ids': [{'appid': int(app)}], 'context': {'language': 'english', 'country_code': 'US'}, 'data_request': {'include_assets': True}})
    a = json.loads(get('https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=' + urllib.parse.quote(ask)))['response']['store_items'][0].get('assets', {})
    cover = a.get('library_capsule_2x') or a.get('library_capsule')
    return shots, cover and 'https://shared.akamai.steamstatic.com/store_item_assets/' + a['asset_url_format'].replace('${FILENAME}', cover)

def metacritic(slug, pick):
    page = html.unescape(get(f'https://www.metacritic.com/game/{slug}/').decode('utf8', 'replace')).replace('\\u0026', '&')
    urls = re.findall(r'"@type":"ImageObject","caption":"[^"]*","contentUrl":"([^"]+)', page) + re.findall(r'og:image" content="([^"]+)', page)
    ims = [picture(u) for u in dict.fromkeys(urls)]
    wide = ims[pick[0]] if pick else max(ims, key=lambda i: (min(i.width / i.height, 1.7) > 1.4, i.width))
    return wide, min(ims, key=lambda i: abs(i.width / i.height - 2 / 3))

def film(gid):
    frame = lambda f: picture(f'https://i.ytimg.com/vi/{f[0]}.jpg').crop(f[1])
    art = frame(FILM[gid]['cover']); w, h = art.size; tall = Image.new('RGB', (w, w * 3 // 2), art.getpixel((4, h // 2)))
    tall.paste(art, (0, (tall.height - h) // 2))     # the whole cover, its own frame colour above and below
    wide, *shots = map(frame, FILM[gid]['shots'])
    save(wide, gid, 84); save(crop(wide, 640, 360), gid + '-s', 78); save(tall.resize((640, 960), Image.LANCZOS), gid + '-p', 84)
    for n, im in enumerate(shots, 1): save(crop(im, 1100, 619), f'{gid}-{n}', 78)
    return gid, len(shots), None, False

def one(gid):
    app, slug = games[gid]
    try:
        if gid in FILM: return film(gid)
        n = 0
        if app:
            shots, cover = steam(app); order = PICK.get(gid, [0, 1, 2, 3])
            wide = picture(shots[order[0]]); cover = picture(cover) if cover else wide
            for n, i in enumerate([i for i in order[1:] if i < len(shots)], 1):
                save(crop(picture(shots[i]), 1100, 619), f'{gid}-{n}', 74)
        else: wide, cover = metacritic(slug, PICK.get(gid))
        save(crop(wide, 1600, 900) if wide.width / wide.height > 1.5 else wide, gid, 80)
        save(crop(wide, 640, 360), gid + '-s', 74); small = wide.width < 1000
        save(crop(cover, 480, 720), gid + '-p', 80)
        return gid, 0 if small else n, None, small
    except Exception as e: return gid, 0, e, False

if __name__ == '__main__':
    os.makedirs(os.path.join(root, 'img'), exist_ok=True)
    with ThreadPoolExecutor(6) as pool: done = list(pool.map(one, sys.argv[1:] or games))
    for gid, _, e, _ in done:
        if e: print('failed:', gid, e)
    path = os.path.join(root, 'pictures.js')
    text = open(path, encoding='utf8').read() if os.path.exists(path) else ''
    shots = json.loads((re.search(r'SHOTS = (\{.*?\});', text) or [0, '{}'])[1])
    small = set(json.loads((re.search(r'SMALL = (\[.*?\]);', text) or [0, '[]'])[1]))
    for gid, n, e, is_small in done:
        if not e: shots[gid] = n; small.discard(gid); is_small and small.add(gid)
    open(path, 'w', encoding='utf8').write(f"""/* tools/pictures.py دروستی دەکات */
const SHOTS = {json.dumps({g: shots[g] for g in games if g in shots})};   // هەر یارییەک چەند وێنەی ناو یارییەکەی هەیە
const SMALL = {json.dumps([g for g in games if g in small])};   // ئەو یارییانەی وێنە پانەکەیان بچووکە، بۆیە بەرگەکەیان پیشان دەدەین
""")
    print(sum(not d[2] for d in done), 'of', len(done), 'games')
