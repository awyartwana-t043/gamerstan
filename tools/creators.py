"""Adds the new videos and finished streams of a creator to a game. Part of the daily work, nothing to write by hand.
python3 tools/creators.py          adds what is new -> watch.js and parts-*.js
python3 tools/creators.py --look   only shows what it would add

A video is added only when its title names the game and it is at least 5 minutes long. A stream that is still live waits until it is over.
Follow someone else: add a line to FOLLOW. The creator must already be in WATCH in watch.js for that game."""
import json, os, re, sys, urllib.request
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FOLLOW = [   # creator in watch.js, language, handle on YouTube, game, what the title must say
    ('ranjo', 'ku', 'GhostMan19971', 'fc-27', r'\b(ea )?(sports )?fc ?-?27\b|(فیفا|ئێف سی) ?(27|٢٧|۲۷)'),
    ('ranjo', 'ku', 'GhostMan19971', 'fc-26', r'\b(ea )?(sports )?fc ?-?26\b|(فیفا|ئێف سی) ?(26|٢٦|۲۶)'),
]
EMOJI = re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200d\u2B50]')
path = lambda name: os.path.join(root, name)
read = lambda name: open(path(name), encoding='utf8').read()

def walk(x):
    if isinstance(x, dict):
        yield x
        for v in x.values(): yield from walk(v)
    elif isinstance(x, list):
        for v in x: yield from walk(v)

def seconds(t): return sum(int(n) * 60 ** i for i, n in enumerate(reversed(t.split(':')))) if re.fullmatch(r'\d+(:\d\d)+', t or '') else 0

def newest(handle, tab):
    """[[video, title, seconds], ...] of one tab of the channel, newest first. Live and coming streams have no length, so they get 0."""
    ask = urllib.request.Request(f'https://www.youtube.com/@{handle}/{tab}', headers={'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/131', 'Accept-Language': 'en-US'})
    page = urllib.request.urlopen(ask, timeout=30).read().decode('utf8', 'replace')
    found = re.search(r'var ytInitialData = (\{.*?\});</script>', page, re.S)
    if not found: raise ValueError('YouTube sent a page without videos')
    out = []
    for x in walk(json.loads(found[1])):
        if 'lockupViewModel' in x:
            v = x['lockupViewModel']; length = [y['thumbnailBadgeViewModel'].get('text') for y in walk(v) if 'thumbnailBadgeViewModel' in y]
            title = v.get('metadata', {}).get('lockupMetadataViewModel', {}).get('title', {}).get('content', '')
            out.append([v.get('contentId', ''), title, max([seconds(t) for t in length] or [0])])
        elif 'videoRenderer' in x:
            v = x['videoRenderer']; out.append([v['videoId'], ''.join(r['text'] for r in v['title'].get('runs', [])), seconds(v.get('lengthText', {}).get('simpleText'))])
    return [v for v in out if re.fullmatch(r'[\w-]{11}', v[0])]

def neat(title, game):
    t = re.sub(game, '', EMOJI.sub('', title), flags=re.I); t = re.sub(r'\b(LIVE|UT)\b', '', t)
    return re.sub(r'\s+', ' ', re.sub(r'(\w)- ', r'\1 - ', t)).strip(' -|:#')

added, look = 0, '--look' in sys.argv
watch, tabs = read('watch.js'), {}
for who, lang, handle, game, words in FOLLOW:
    try:
        for tab in ('videos', 'streams'):
            if (handle, tab) not in tabs: tabs[handle, tab] = newest(handle, tab)
    except Exception as e: print(f'{who}: YouTube did not answer ({e}), nothing changed'); continue
    start = watch.index('const WATCH = {'); line = re.search(rf'^  "?{re.escape(game)}"?: (\[\[.*\]\]),?$', watch[start:], re.M)
    creators = json.loads(line[1]); mine = next(c for c in creators if c[0] == who and c[1] == lang); first = mine[2][:11]
    file = f'parts-{lang}-{(ord(first[0]) + ord(first[5])) & 3}.js'; text = read(file)      # the same rule as loadParts in app.js
    row = re.search(rf'^"{re.escape(first)}": (\[\[.*\]\])(?=,?$)', text, re.M); parts = json.loads(row[1]); known = {p[0] for p in parts}
    fresh = [v for tab in ('videos', 'streams') for v in reversed(tabs[handle, tab]) if v[0] not in known and v[2] >= 300 and re.search(words, v[1], re.I)]
    for v in fresh: print(f'{game} | {who} | {v[0]} | {v[2] // 60} min | {neat(v[1], words)}')
    if not fresh: print(f'{game} | {who} | nothing new, {len(parts)} videos'); continue
    added += len(fresh)
    if look: continue
    parts += [[v[0], neat(v[1], words), v[2]] for v in fresh]; mine[3] = len(parts)
    open(path(file), 'w', encoding='utf8').write(text[:row.start(1)] + json.dumps(parts, ensure_ascii=False, separators=(',', ':')) + text[row.end(1):])
    watch = watch[:start + line.start(1)] + json.dumps(creators, ensure_ascii=False) + watch[start + line.end(1):]
if added and not look: open(path('watch.js'), 'w', encoding='utf8').write(watch)
print(added, 'found' if look else 'added')
