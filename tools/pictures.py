"""Downloads the official pictures of every game and prepares them for the site.
python3 tools/pictures.py            all games
python3 tools/pictures.py id id ...  only these games
python3 tools/pictures.py --soon     games that are not out yet and pictures for the news (wide and small only)
python3 tools/pictures.py --soon id id ...

img/<id>.webp      wide picture, 1600 px
img/<id>-s.webp    small picture, 640x360
img/<id>-p.webp    cover, 480x720
img/<id>-1.webp    screenshots (-1, -2, -3), 1000 px
pictures.js        how many screenshots each game has, and which wide pictures are small

Steam games: screenshots and cover from Steam. Other games: the pictures Metacritic publishes and frames
of the official trailers on YouTube (see TRAILER and FILM).
The pictures belong to the companies that made the games.
"""
import hashlib, html, io, json, os, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageFilter

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
data = open(os.path.join(root, 'data.js'), encoding='utf8').read()

# Which pictures to use: first the wide one, then (Steam only) the three below it
PICK = {
    'fortnite': [0],
    'gta-5': [0, 2, 7, 10], 'rdr-2': [3, 4, 1, 2], 'fc-27': [4, 1, 6, 5], 'fc-26': [10, 9, 0, 5], 'battlefield-6': [5, 2, 4, 7],
    'apex': [1, 3, 4, 0], 'it-takes-two': [4, 0, 6, 5], 'cod-mw4': [7, 1, 8, 3], 'ac-black-flag': [5, 9, 6, 2],
    'ac-shadows': [4, 1, 6, 2], 'ac-valhalla': [0, 2, 1, 3], 'r6-siege': [2, 1, 0, 7], 'god-of-war': [10, 1, 8, 4],
    'last-of-us-2': [0, 11, 9, 10], 'spider-man-2': [4, 10, 8, 2], 'tsushima': [1, 6, 5, 3], 'witcher-3': [0, 3, 2, 10],
    'cyberpunk-2077': [9, 2, 4, 11], 'elden-ring': [0, 7, 6, 4], 'sekiro': [0, 1, 3, 4], 're-4': [3, 4, 10, 9],
    're-requiem': [1, 0, 9, 2], 'mh-world': [0, 1, 3, 6], 'sf-6': [0, 2, 4, 7], 'baldurs-gate-3': [2, 0, 7, 5],
    'cs-2': [1, 2, 6, 11], 'dota-2': [0, 4, 3, 9], 'rocket-league': [0, 9, 2, 3], 'skyrim': [1, 0, 4, 7],
    'fallout-4': [0, 1, 4, 6], 'starfield': [2, 7, 4, 5], 'overwatch': [3, 1, 8, 7], 'diablo-4': [0, 4, 8, 7],
    'persona-5': [6, 1, 7, 5], 'yakuza-iw': [7, 3, 0, 9], 'ff7-rebirth': [0, 1, 3, 2], 'ff14': [2, 4, 7, 0],
    'gta-4': [5, 0, 6, 10], 'gta-sa': [0, 1, 3, 4], 'gta-vc': [1, 0, 2, 4], 'gta-3': [1, 0, 3, 4], 'rdr-1': [6, 4, 2, 7],
    'bully': [2, 4, 5, 9], 'max-payne-3': [10, 7, 4, 3], 'la-noire': [0, 3, 2, 9], 'split-fiction': [0, 1, 2, 6],
    'battlefield-1': [0, 2, 3, 7], 'battlefield-4': [3, 1, 2, 4], 'jedi-1': [10, 3, 6, 7], 'jedi-2': [0, 6, 2, 7],
    'zero-company': [0, 4, 1, 9], 'sims-4': [0, 1, 3], 'nfs-heat': [2, 4, 3, 0], 'nfs-unbound': [2, 5, 0, 7], 'mass-effect': [1, 3, 0, 7],
    'dead-space': [9, 2, 8, 1], 'titanfall-2': [2, 1, 3, 0], 'a-way-out': [0, 1, 3, 2], 'cod-bo7': [0, 2, 4, 7], 'warzone': [7, 0, 3, 8],
    'cod-mw3-23': [6, 1, 3, 2], 'cod-mw2-22': [3, 0, 9, 2], 'cod-vanguard': [7, 1, 5, 9], 'cod-cw': [0, 2, 4, 7], 'cod-mw-19': [9, 8, 0, 3],
    'cod-ww2': [6, 5, 10, 7], 'cod-bo3': [2, 1, 11, 6], 'cod-bo2': [3, 4, 5, 6], 'cod-mw3': [2, 1, 3, 8], 'cod-bo1': [2, 6, 9, 10],
    'cod-mw2': [3, 0, 5, 8], 'cod-waw': [7, 6, 1, 9], 'cod-4': [5, 4, 9, 6], 'crash-trilogy': [9, 11, 1, 10], 'crash-4': [0, 3, 9, 6],
    'spyro': [1, 0, 3, 2], 'tony-hawk-1': [4, 1, 2, 3], 'tony-hawk-3': [5, 1, 9, 3], 'prototype': [0, 2, 5, 1], 'ac-2': [4, 7, 0, 6],
    'ac-unity': [0, 2, 4, 3], 'ac-origins': [5, 1, 4, 0], 'ac-odyssey': [1, 0, 4, 2], 'ac-mirage': [1, 3, 6, 4], 'far-cry-3': [2, 0, 4, 5],
    'far-cry-4': [2, 1, 6, 4], 'far-cry-5': [1, 2, 8, 10], 'far-cry-6': [1, 0, 3, 4], 'watch-dogs-2': [3, 1, 0, 2],
    'division-2': [5, 1, 4, 7], 'rayman-legends': [0, 10, 5, 7], 'gow-2018': [1, 0, 4, 7], 'last-of-us-1': [2, 0, 1, 10],
    'spider-man': [6, 1, 0, 8], 'miles-morales': [1, 2, 0, 3], 'uncharted-4': [10, 5, 4, 9], 'horizon-1': [2, 0, 1, 3],
    'horizon-2': [0, 6, 4, 3], 'days-gone': [2, 0, 8, 6], 'ratchet': [4, 3, 2, 7], 'helldivers-2': [7, 3, 1, 11],
    'witcher-2': [6, 0, 11, 2], 'witcher-1': [5, 3, 1, 10], 'dark-souls-1': [0, 1, 3, 4], 'dark-souls-2': [0, 3, 1, 9],
    'dark-souls-3': [0, 1, 8, 5], 'nightreign': [0, 2, 1, 4], 'armored-core-6': [7, 0, 4, 6], 're-2': [0, 9, 1, 8], 're-3': [4, 0, 3, 1],
    're-5': [10, 0, 9, 4], 're-6': [0, 4, 7, 2], 're-7': [0, 2, 1, 4], 're-village': [0, 6, 3, 5], 'pragmata': [8, 1, 6, 2],
    'onimusha': [3, 0, 9, 1], 'mh-wilds': [0, 1, 7, 2], 'dmc-5': [2, 0, 4, 1], 'dragons-dogma-2': [6, 4, 0, 8], 'divinity-2': [1, 4, 3, 7],
    'divinity-1': [2, 3, 5, 0], 'minecraft-dungeons': [0, 3, 4, 1], 'minecraft-legends': [4, 0, 1, 2], 'half-life-1': [2, 5, 3, 7],
    'half-life-2': [3, 0, 7, 2], 'half-life-alyx': [7, 1, 10, 0], 'portal-1': [4, 0, 2, 8], 'portal-2': [2, 1, 6, 4],
    'left-4-dead-2': [6, 0, 5, 9], 'tf-2': [7, 8, 9, 10], 'fallout-nv': [0, 3, 2, 8], 'fallout-3': [4, 1, 6, 8], 'fallout-76': [0, 1, 5, 7],
    'oblivion': [0, 1, 2, 3], 'doom-2016': [7, 5, 8, 2], 'doom-eternal': [0, 3, 6, 2], 'doom-dark-ages': [11, 8, 1, 3],
    'dishonored': [2, 1, 0, 4], 'indiana-jones': [0, 1, 3, 9], 'wolfenstein-2': [3, 0, 1, 4], 'evil-within-1': [5, 2, 6, 0],
    'evil-within-2': [3, 10, 8, 4], 'eso': [5, 3, 2, 4], 'diablo-2': [5, 0, 6, 4], 'persona-3': [0, 4, 8, 2], 'persona-4': [6, 2, 3, 1],
    'metaphor': [4, 7, 1, 2], 'sonic-frontiers': [3, 2, 4, 1], 'sonic-racing': [9, 3, 5, 8], 'yakuza-0': [7, 1, 3, 9],
    'yakuza-7': [0, 8, 2, 9], 'total-war-3': [6, 1, 3, 9], 'alien-isolation': [7, 0, 4, 6], 'ff7-remake': [0, 1, 3, 4],
    'ff16': [0, 1, 7, 9], 'ff15': [6, 8, 3, 4], 'ff10': [0, 5, 2, 4], 'kh-3': [5, 1, 4, 0], 'nier-automata': [6, 2, 1, 7],
    'dq-11': [0, 1, 4, 6], 'dq-3': [0, 1, 2, 3], 'ark': [1, 2, 3, 4], 'first-light': [4, 3, 7, 5], 'plague-tale-1': [5, 7, 3, 9], 'space-marine-2': [1, 4, 6, 3], 'cuphead': [1, 5, 8, 9],
    'life-is-strange': [3, 11, 6, 10], 'mk-x': [6, 2, 11, 1], 'ac-rogue': [1, 3, 4, 2], 'watch-dogs-1': [3, 4, 8, 1], 'alan-wake-1': [2, 4, 6, 5], 'civ-6': [4, 5, 3, 7], 'flight-sim': [2, 4, 8, 11],
    'aoe-2': [11, 4, 7, 5], 'nightmares-1': [8, 2, 3, 0], 'nightmares-2': [9, 4, 11, 5], 'phasmophobia': [5, 7, 6, 1], 'outlast-2': [5, 3, 9, 4], 'granny': [5, 1, 8, 7], 'undertale': [6, 3, 2, 0],
    'geometry-dash': [3, 1, 0, 9], 'arkham-asylum': [7, 6, 1, 3],
}
# Rocket League still has a page on Steam; the page of Black Ops 6 shows a newer Call of Duty, so it is left out
APP = {'rocket-league': '252950', 'cod-bo6': '', 'uncharted-ll': ''}

# Steam has no good cover for these, so a part of the wide picture is used
COVER = {'warzone': '@.8', 'prototype': '@.55', 'ark': '@.5', 'ac-3': 'steam:208480', **{g: 'metacritic' for g in ('ac-revelations', 'pop-sands', 'pop-warrior', 'splinter-cell', 'mk-9', 'watch-dogs-1', 'fnaf-1')}}

# GTA VI is not on Steam and Metacritic only has a tiny cover: Rockstar's own screenshots, and the cover from a frame of its cover video
# (video/frame, and the part of it to keep: left, top, right, bottom). Order: wide picture, then the screenshots
FILM = {'gta-6': {'cover': ('INjHGpMRjRA/oar2', (76, 447, 1005, 1473)), 'shots': ['Jason_and_Lucia_09', 'Jason_and_Lucia_03', 'Vice_City_01', 'Leonida_Keys_01']}}

# Games without a page on Steam: frames of their official trailers. video/0 is the picture of the video, /1 /2 /3 are frames.
# First the wide picture ('' = the one on Metacritic) and the screenshots, then the cover: '' = Metacritic, frame@.5 = which part
# of the frame, @.5 = which part of the wide picture, *.8 = only the upper 80%, to leave out the letters at the bottom,
# frame@ = the whole frame, wiki:name = a picture on Wikipedia. frame#left,top,right,bottom keeps only that part (0 to 1)
TRAILER = {
    'mario-kart-world': (['', '3pE23YTYEZM/1', 'TIfRRKwvuyY/1', 'mq4uCJDwO9U/1'], ''),
    'smash': (['FCe2Il3OOZU/1', 'FCe2Il3OOZU/3', 'hkTzHcHTcME/3', 'WLu7e8RZoYc/1'], ''),
    'pokemon-sv': (['', 'dAQBo9BGRdA/2', 'dAQBo9BGRdA/3', 'yBPdzeF0lC4/2'], ''),
    'splatoon-3': (['GUYDXVDLmns/3', 'GUYDXVDLmns/2', 'cJQRBlnoKHE/3', 'GUYDXVDLmns/1'], ''),
    'mario-wonder': (['', 'JStAYvbeSHc/1', 'JStAYvbeSHc/3', '2rt5XAAeBb4/2'], ''),
    'mario-3d-world': (['5nW9o6M5zFo/3', 'OPAQA_P_RQY/2', 'ppkX8epoD9g/2', 'ppkX8epoD9g/3'], ''),
    'dk-bananza': (['mIddsPkdX9U/3', 'Mjq-2Fwb730/1', 'Mjq-2Fwb730/2', 'mIddsPkdX9U/2'], ''),
    'luigi-3': (['RSGgCfbYrg0/1', 'rgldcSmxY5o/1', 'RSGgCfbYrg0/2'], ''),
    'metroid-prime-4': (['0R_e6GdaOwE/3', '7mBR0H1F5hs/1', '0R_e6GdaOwE/1', 'mMAgmdR8jwU/2'], ''),
    'zelda-oot': (['wuFfiTEr2yc/1', 'T4Eh0M-Sh_g/1', 'T4Eh0M-Sh_g/2', 'wuFfiTEr2yc/2'], ''),
    'pokopia': (['', 'ZE60HMgVACU/2', 'SDh6COB0Nqk/3', 'Ha7NcWOTM_0/3'], '@.5'),
    'fire-emblem': (['', 'kmF38S_0vPs/1', 'j6eNaiftiWE/1', 'j6eNaiftiWE/2'], '@.5*.66'),
    'pokemon-za': (['mdIx8oTemB0/1', 'ZL4jOPorLQM/3', 'mdIx8oTemB0/3', 'OXC8oUnRHkM/1'], '@.5'),
    'gow-3': (['og41UV4ktj4/0', 'qKogMfIAAkY/1', 'qKogMfIAAkY/3', 'WiVk9EKdjq4/2'], ''),
    'wolverine': (['s3pDMUWlA6I/2', 'G62QQ42Ewwg/1', 'G62QQ42Ewwg/3', 's3pDMUWlA6I/1'], '3Z42tBfBLJY/0@.42*.8'),
    'saros': (['rj_1CzKUR4w/2', 'rK4W-hBrSZs/1', '9NM3D9Gtzgs/2', 'rj_1CzKUR4w/3'], ''),
    'yotei': (['', 'sLcksHR30UA/3', '7z7kqwuf0a8/3', 'cEOzBU6Rq1g/2'], ''),
    'astro-bot': (['', 'unYFdcEjV9k/3', 'wHMNQzLG_Jg/2', 'wHMNQzLG_Jg/3'], ''),
    'gran-turismo-7': (['1tBUsXIkG1A/3', '1tBUsXIkG1A/1', 'OyAbx6S_VCA/2', 'oz-O74SmTSQ/1'], '@.5'),
    'bloodborne': (['iTDvYvlyPaE/2', 'iTDvYvlyPaE/1', '2Crk_GpxGQE/1', 'G203e1HhixY/1'], ''),
    'fall-guys': (['NbHXx5wDv7s/2', 'AyADwdiW7rQ/2', 'NbHXx5wDv7s/1', 'NbHXx5wDv7s/3'], ''),
    'alan-wake-2': (['Zv4g044SP7s/3', 'dlQ3FeNu5Yw/1', 'zyJvCq4HvQ4/1', 'dlQ3FeNu5Yw/3'], ''),
    'gears-1': (['wBjS9EpKY4w/0', 'zJ0nxtvYpPo/3', 'wBjS9EpKY4w/2', 'hr1G31fMVRI/2'], 'wBjS9EpKY4w/0@.5'),
    'tft': (['W6YRmDZgQCQ/2', 'scigW08C9tk/2', 't9IgYwbIBiM/2', 't9IgYwbIBiM/3'], '@.5'),
    '2xko': (['xyK3lFtz2H8/2', 'xyK3lFtz2H8/3', 'J9YltcB9LyM/2', 'xyK3lFtz2H8/1'], ''),
    'lor': (['TNhKAJwlj04/3', 'TNhKAJwlj04/1', 'zr6qzJfh148/1', 'TNhKAJwlj04/2'], ''),
    'hearthstone': (['lMhpHgqIQdQ/2', 'YG35phnCKRc/2', '33WJ0eaVfnk/2', 'lMhpHgqIQdQ/3'], '@.5'),
    'starcraft-2': (['mO1JE-34hQI/0', 'mO1JE-34hQI/2', 'mO1JE-34hQI/3', 'C_E83GfWM-A/3'], ''),
    'diablo-3': (['Cb7QJwQ58T0/3', 'Cb7QJwQ58T0/1', 'nlhWqmVeDno/2', 'Cb7QJwQ58T0/2'], ''),
    'warcraft-3': (['8ygfh7Yulag/3', '72UbFQO5-m0/1', '8ygfh7Yulag/2', '72UbFQO5-m0/0'], ''),
    'mario-kart-8': (['', 'ZKB9FEXhJ68/2', 'tKlRN2YpxRE/1', 'CjtQZHZc368/2'], ''),
    'zelda-botw': (['', 'zw47_q9wbBE/1', 'zw47_q9wbBE/2', 'By5xN6k_iqc/1'], ''),
    'zelda-totk': (['uHGShqcAHlQ/2', 'uHGShqcAHlQ/1', 'uHGShqcAHlQ/3'], ''),
    'mario-odyssey': (['', '5kcdRBHM7kM/1', '5kcdRBHM7kM/2', '5kcdRBHM7kM/3'], ''),
    'minecraft': (['', 'YabFtogn8AU/1', 'YabFtogn8AU/2', 'YabFtogn8AU/3'], ''),
    'fortnite': (['', 'm-c_3degE60/1', 'Eln66CJHna8/2', 'm-c_3degE60/2'], ''),
    'lol': (['', 'e3D7Fj1PsWk/2', 'ZHhqwBwmRkI/1', 'I76wvt0aEE4/1'], ''),
    'valorant': (['', 'AnGdzz-XWcE/1', 'AnGdzz-XWcE/2', 'Uzmv6sNKZhs/3'], ''),
    'wow': (['vlVSJ0AvZe0/0', 'vlVSJ0AvZe0/3', 'jSJr3dXZfcg/2', 'BCr7y4SLhck/2'], ''),
    'cod-bo6': (['', 'h0uxvKUjsj4/3', 'h0uxvKUjsj4/2', 'V08UPqchVgQ/3'], ''),
    'gow-1': (['Pa5gKl3PRlw/1', 'EvSTLpkRbs0/2', 'NnM--OgnrzE/2', 'mwz77d6pHJM/1'], ''),
    'gow-2': (['b2nTYSyAuJc/3', 'K9lLGeYuzXE/2', 'K9lLGeYuzXE/1', 'b2nTYSyAuJc/2'], ''),
    'gow-chains': (['1o-tsWL6IAc/0', '1o-tsWL6IAc/1', 'dLbBtbHlFmA/1', 'dLbBtbHlFmA/3'], ''),
    'gow-ghost': (['pq7DQlRF6t4/1', 'tayVD3Jdaf8/3', 'pq7DQlRF6t4/0', 'baE08oulUu8/3'], ''),
    'gow-ascension': (['VJMK8oFY1rA/1', 'zzDt32tu5Eg/3', 'VJMK8oFY1rA/2', 'zzDt32tu5Eg/2'], ''),
    'gow-sons': (['', 'eFhOo6NTt70/2', '5oqO5WuxoVE/1', 'eFhOo6NTt70/1'], ''),
    'kinetica': (['FtSJG2ctjrs/3#.11,.02,.8,.98', 'FtSJG2ctjrs/1#.11,.02,.8,.98', 'rqlimrXUaPI/2', 'rqlimrXUaPI/3'], ''),
    'crash-1': (['d_jV9YULHOc/3', 'hqD6wa4U4lU/1', 'hqD6wa4U4lU/2', 'xK-h4M4Aetg/3'], ''),
    'crash-2': (['is2wj9OIjPI/3', 'is2wj9OIjPI/1', 'is2wj9OIjPI/2', 'bmnq7yedAzI/1'], ''),
    'crash-3': (['eZfCXhSUtEg/3', 'uGMtZ8GvqR8/1', 'uGMtZ8GvqR8/3', 'eZfCXhSUtEg/1'], ''),
    'ctr': (['QQDWEIiKN6E/2', 'e2OpOUtdwPo/0', 'e2OpOUtdwPo/3', 'ck05XRKMsLU/1'], ''),
    'jak-1': (['J9uK74r7C04/2', 'J9uK74r7C04/1', 'J9uK74r7C04/3', '7hxzdniiOg0/1'], ''),
    'jak-2': (['3V2GneLSY14/1', '3V2GneLSY14/3', '3V2GneLSY14/2'], ''),
    'jak-3': (['9033YIaPEmY/3', 'odSTElbAk18/1', 'odSTElbAk18/3', '9033YIaPEmY/1'], ''),
    'jak-x': (['ahzDSpZnsz4/1', '7bw8FNxdpTQ/1', 'ahzDSpZnsz4/2', '7bw8FNxdpTQ/2'], ''),
    'uncharted-1': (['-mH2SVyBMAQ/2', 'tbUBKcfPK_s/1', 'D6lbQkScKmo/2', 'tbUBKcfPK_s/2'], ''),
    'uncharted-2': (['Sy7egE6CcVs/3', 'tlkkceDkT88/3', 'Sy7egE6CcVs/1', 'tlkkceDkT88/2'], ''),
    'uncharted-3': (['vOatbnN-7Ow/3', '2Lse_EyMB-4/1', '8yYQT3KHhMU/3', '8yYQT3KHhMU/0'], ''),
    'uncharted-ll': (['i8qzBkHjk_0/3', 'riqskc3quVg/1', 'riqskc3quVg/3', '-PhhiKPHTWM/3'], ''),
    'tlou-2013': (['mJt-mlLk10k/3', 'OmTnhXu9dqc/3', 'AaOWRvmtEFQ/1', 'AaOWRvmtEFQ/3'], ''),
    'ski-crazed': (['v0aYkEvWErE/0', 'v0aYkEvWErE/1', 'sEp5G811emo/2', 'v0aYkEvWErE/3'], 'v0aYkEvWErE/1@.2'),
    'dream-zone': (['0VGl5Y7Clwk/1', '0VGl5Y7Clwk/2', '0VGl5Y7Clwk/3'], 'xCX5pMzyX8A/0@'),
    'keef': (['pinzMVl4Tx0/2', 'pinzMVl4Tx0/1', '-wl-XqoNys8/2', 'pinzMVl4Tx0/3'], '-wl-XqoNys8/0@'),
    'rings-of-power': (['m_iz2uxxoxY/1', 'm_iz2uxxoxY/0', 'm_iz2uxxoxY/3', '8fjTHAd2wYs/2'], 'wiki:Rings of Power.jpg'),
    'pubg-mobile': (['uCd6tbUAy6o/2', 'uCd6tbUAy6o/1', 'uCd6tbUAy6o/3'], ''),
    'honor-of-kings': (['dF9WPvRtKJw/3', 'dF9WPvRtKJw/1', '3S8vurb7BWM/2'], ''),
    'genshin': (['lMdsrZ1otlA/1', 'HLUY1nICQRY/1', 'HLUY1nICQRY/3', 'lMdsrZ1otlA/2'], ''),
    'star-rail': (['w8vPZrMFiZ4/1', 'w8vPZrMFiZ4/2', 'w8vPZrMFiZ4/3', 'jCxq-jMMsAc/2'], ''),
    'zenless': (['iOousdE3hiE/3', 'C5WS9Ohb-fI/1', 'iOousdE3hiE/2', 'C5WS9Ohb-fI/3'], ''),
    'clash-of-clans': (['wXjS-20nlEg/1', 'wXjS-20nlEg/2', 'XH3Xu1-cvII/2', 'XH3Xu1-cvII/1'], ''),
    'clash-royale': (['Dgh2y5C_Xf0/1', 'HAB6OPF9EhQ/3', 'Dgh2y5C_Xf0/2'], ''),
    'brawl-stars': (['CaryjOdYFa0/2', 'CaryjOdYFa0/3', 'Fik4Rp6S1Bs/1'], ''),
    'roblox': (['eAvXhNlO-rA/3', 'sme76WoJ_-U/0', 'sme76WoJ_-U/2', 'eAvXhNlO-rA/2'], 'sme76WoJ_-U/0@.5'),
    'midnight-club-3': (['FPhyhAM41K8/1', 'FPhyhAM41K8/2', 'FPhyhAM41K8/3', 'eivnVc7yWuY/1'], ''),
    'nfs-most-wanted': (['JdkZaxGD4tY/0', 'f7PizLICibk/1', 'JdkZaxGD4tY/3', 'JdkZaxGD4tY/1'], ''),
    'nfs-underground-2': (['M4hwG0NujpI/0', 'M4hwG0NujpI/2', 'UJ9cbWoLyuI/1'], ''),
    'cod-bo4': (['6kqe2ICmTxc/2', '6kqe2ICmTxc/1', '6kqe2ICmTxc/0'], ''),
    'cod-mobile': (['n4b8FRUDNZo/1', 'n4b8FRUDNZo/2', 'tv7LfFeamsc/2', 'tv7LfFeamsc/0'], ''),
    'smb-1': (['c_b9Yn34pdI/1', 'ia8bhFoqkVE/2', 'ia8bhFoqkVE/3', 'c_b9Yn34pdI/2'], '@.5'),
    'mario-64': (['9QwCjJ_8BQI/1', '9QwCjJ_8BQI/2', '9QwCjJ_8BQI/3', '9QwCjJ_8BQI/0'], ''),
    'demons-souls': (['JiqGi3GMTko/3', '2TMs2E6cms4/2', 'JiqGi3GMTko/2', '2TMs2E6cms4/3'], ''),
    'pes-6': (['YGWpVrfX5xQ/3', 'YGWpVrfX5xQ/1', 'YGWpVrfX5xQ/2'], ''),
    'contra': (['2mWZlNOzdv8/1', '2mWZlNOzdv8/2', '2mWZlNOzdv8/3', 'k7vcUei5u2E/3'], '@.5'),
    'tekken-3': (['VchlTdUNCJU/2', 'VchlTdUNCJU/3', 'PnvKM2Ycdu0/2', 'PnvKM2Ycdu0/1'], ''),
    'tekken-5': (['TuPZBD_78EI/1', 'TuPZBD_78EI/2', 'TuPZBD_78EI/3', 'IpI6eLlfQzc/1'], ''),
    'dbz-bt3': (['55KGua5iW0E/2', '55KGua5iW0E/1', 'sfbMHbFiN08/3', 'sfbMHbFiN08/2'], ''),
    'free-fire': (['S5I_LaOmze4/1', 'oq2Rz2I11l0/2', 'oq2Rz2I11l0/3', 'S5I_LaOmze4/3'], 'oq2Rz2I11l0/0@.5'),
    'mobile-legends': (['eArmNeKL10k/3', 'eArmNeKL10k/1', 'YudbNqq_Lm4/2', 'eArmNeKL10k/2'], ''),
    'subway-surfers': (['fGy-x3H-nxU/2', 'fGy-x3H-nxU/3', 'fGy-x3H-nxU/1', 'fGy-x3H-nxU/0'], ''),
    'igi': (['ZZKkvN6vDUM/3', 'ZZKkvN6vDUM/1', 'ZZKkvN6vDUM/2', '7Bn8KMdShqc/1'], ''),
    'desert-storm': (['iEGapMXgbXo/3', 'iEGapMXgbXo/0', 'xiDu905AAik/3', 'iEGapMXgbXo/2'], ''),
    'way-of-the-warrior': (['JPsnkWqIfaU/0', 'JPsnkWqIfaU/1', '7q_xRzWTI4E/2', 'JPsnkWqIfaU/2'], 'wiki:Way of the Warrior cover.png'),
}

# Not out yet: screenshot number on Steam, or video/frame on YouTube.
# n-<news>: the picture of a news item. It must fit the news and not be a picture that is already on the site. Also possible: an address, or rockstar:<name>
SOON = {'stranger-heaven': (4260840, 7), 'metro-2039': (2590240, 0), 'tomb-raider': (3558670, 3), 'persona-4r': (2963950, 0), 'fable': (2769570, 0),
    'state-of-decay-3': (1340720, 0), 'exodus': (3230960, 5), 'ff7-revelation': (4354570, 4), 'lords-2': (4767480, 2), 're-veronica': (4824610, 0),
    'ac-vigil': (4413800, 7), 'judas': (388860, 0), 'clockwork': (2439280, 3), 'ill': (1757350, 7), 'witcher-4': (5660540, 5), 'bioshock': (4029400, 0),
    'it-takes-2': (4377440, 0), 'metroid-ravenous': 'ku-vSTDNsT8/3', 'kirby': 'tUp_l5taUeY/2', 'injustice-3': 'pmnSKYhV1FI/1', 'gow-laufey': 'wtjGNj3tBtg/3',
    'kh-4': 'FBlKkt0Vj3Y/1', 'duskbloods': 'qZuKlmlkROI/3', 'spyro-realm': '3gd_HdcQMy4/3', 'mega-man': 'AUZSv1OItPs/3', 'simpsons': (4231510, 0), 'zelda-film': 'nij2SeF120M/0#.055,.2,.87,1',
    'n-echoes-of-spencer': 'https://blog.playstation.com/tachyon/2026/12/fd718e7091015c057881ec46f667e4a5716a9f5d.jpg', 'n-ps-store-holiday': 'https://blog.playstation.com/tachyon/2026/12/2904252e693686c4f5ab057f30bdda953868274b-scaled.jpg#0,0,1,.72',
    'n-steam-winter-2026': 'https://shared.akamai.steamstatic.com/store_item_assets/steam/clusters/seasonalsales/abee02b9e86b7bfe8b48db81/c4bc9c971cac6f5daf955d52ff687a3a2bb2a5e5/share_image_english.jpg',
    'n-halo-warcraft-screen': (1240440, 2), 'n-bethesda-game-pass': (2721670, 0), 'n-metroid-direct': 'ku-vSTDNsT8/0', 'n-duskbloods-date': 'qZuKlmlkROI/1', 'n-spyro-open-world': '3gd_HdcQMy4/2',
    'n-simpsons-returns': (4231510, 3), 'n-gpu-prices': (621060, 2), 'n-epic-free-2026': (2356780, 3), 'n-ps-plus-january': (1196590, 6), 'n-witcher-4-2028': (5660540, 4), 'n-gow-laufey-date': 'wtjGNj3tBtg/2',
    'n-bioshock-remake': (4029400, 5), 'n-armored-core-vigil': (4413800, 8), 'n-it-takes-another-two': (4377440, 4), 'n-gta-6-goty': 'ZZ_xCGV4sYg/0', 'n-gta-6-first-day': 'rockstar:Jason_and_Lucia_02',
    'squadron-42': (4045720, 0), 'n-squadron-42-date': (4045720, 1), 'until-dawn-sequel': 'QpVZ9OvRLZI/2', 'n-inazuma-re-delay': 'xx-wKm8E5b8/0', 'n-project-gg-paused': 's6inZzkZmiI/2', 'n-roblox-ftc': 'oNeXwFxNr-s/2',
    'n-stalker-2-ps5-mods': 'https://blog.playstation.com/tachyon/2026/12/78d184699001815b48777c94788215223d777189.jpg', 'n-silksong-steelslayer': 'CEJm5_Rj8VY/0', 'n-first-light-sequel': (3768760, 6), 'n-ea-savvy': (2807960, 8),
    'n-sea-of-stars-free': (1244090, 2), 'n-japan-sales-december': 'HBhfkiULo2o/1', 'n-kotor-remake-cost': (2715540, 1), 'n-monument-valley-3-free': (3132930, 0),
    'n-alien-isolation-free': (214490, 3), 'n-playstation-ai-policy': 'https://blog.playstation.com/tachyon/2025/04/77e0d1b0b7855d25e3981836025b2cbeb905e364.jpg', 'n-diablo-3-tristram': 'HEvThjiE038/1', 'n-fortnite-lotr': '7XP6_0TC_hk/1', 'n-moon-sweepers': (5335510, 1),
    'n-deathloop-free': (1252330, 7), 'n-fortnite-refunds': 'u5qTQbZA2Ck/1', 'n-nintendo-pux': 'https://www.gematsu.com/wp-content/uploads/2026/12/Nintendo-PUX_12-24-26.jpg',
    'n-unbeatable-free': (2240620, 9), 'n-kh-4-gold': 'FBlKkt0Vj3Y/3', 'n-pokopia-new-year': 'iYrGXvFK0Ro/3',
    'dark-heresy': (3710600, 2), 'n-dark-heresy-delay': (3710600, 4), 'n-survivalists-free': (897450, 6), 'n-xbox-lunar-controller': 'rQSttYjVq0U/2',
    'ananta': (4814120, 3), 'wo-long-2': (4507990, 5), 'n-payday-3-free': (1272080, 0), 'n-forza-6-ps5': 'zaju5ZsBAWk/2#0,.17,.83,1', 'n-meccha-22m': (4704690, 0),
    'n-ps-plus-yotei-legends': 'https://blog.playstation.com/tachyon/2026/12/dbd9ad4891f0a91b258ff91ff44c7748bfe25678.jpg',
    'n-what-is-fps': (730, 4), 'n-ssd-or-hdd': (621060, 5)}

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

def trim(im):
    """Takes away the black bars above and below a film picture."""
    small = im.convert('L').resize((64, im.height)); rows = [sum(small.crop((0, y, 64, y + 1)).histogram()[27:]) > 5 for y in range(im.height)]     # small print on a bar is still a bar
    if True not in rows: return im
    top, end = rows.index(True), rows[::-1].index(True)
    bars = min(top, end) > im.height * .02 and abs(top - end) < im.height * .03
    im = im.crop((0, top + 2, im.width, im.height - end - 2)) if bars else im
    small = im.convert('L').resize((im.width, 64)); cols = [sum(small.crop((x, 0, x + 1, 64)).histogram()[27:]) > 5 for x in range(im.width)]      # old 4:3 games have bars at the sides
    if True not in cols: return im
    left, right = cols.index(True), cols[::-1].index(True)
    return im.crop((left + 2, 0, im.width - right - 2, im.height)) if min(left, right) > im.width * .03 and abs(left - right) < im.width * .05 else im

def whole(im):
    """A cover that is nearly square (old CD boxes, PS3): all of it, on its own colours."""
    if im.width / im.height < .78: return im
    w = max(480, im.width); h = w * 3 // 2; back = im.resize((h * im.width // im.height, h)); x = (back.width - w) // 2
    back = back.crop((x, 0, x + w, h)).filter(ImageFilter.GaussianBlur(w // 14)).point(lambda v: v * 6 // 10)
    im = im.resize((w, im.height * w // im.width), Image.LANCZOS); back.paste(im, (0, (h - im.height) // 2)); return back

def crop(im, w, h, at=.5):
    """Cuts the picture to w:h, a little above the middle so faces stay in, and never makes it bigger."""
    k = min(im.width / w, im.height / h); cw, ch = round(w * k), round(h * k)
    x, y = round((im.width - cw) * at), (im.height - ch) // 5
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
    ims = [picture(re.sub(r'/resize/[0-9a-f]+', '', u).split('?')[0]) for u in dict.fromkeys(urls)]     # the full size
    wide = ims[pick[0]] if pick else max(ims, key=lambda i: (min(i.width / i.height, 1.7) > 1.4, i.width))
    return wide, min(ims, key=lambda i: abs(i.width / i.height - 2 / 3))

def rockstar(name):
    global page6
    if not page6: page6 = get('https://www.rockstargames.com/VI/media/screenshots').decode('utf8', 'replace')
    return picture('https://www.rockstargames.com' + re.search(rf'/VI/_next/static/media/{name}\.[^" )(\\\\]+\.jpg', page6)[0])
page6 = ''

def film(gid):
    frame = lambda f: picture(f'https://i.ytimg.com/vi/{f[0]}.jpg').crop(f[1])
    art = frame(FILM[gid]['cover']); w, h = art.size; tall = Image.new('RGB', (w, w * 3 // 2), art.getpixel((4, h // 2)))
    tall.paste(art, (0, (tall.height - h) // 2))     # the whole cover, its own frame colour above and below
    wide, *shots = map(rockstar, FILM[gid]['shots'])
    save(crop(wide, 1600, 900), gid, 82); save(crop(wide, 640, 360), gid + '-s', 78); save(tall.resize((640, 960), Image.LANCZOS), gid + '-p', 84)
    for n, im in enumerate(shots, 1): save(crop(im, 1100, 619), f'{gid}-{n}', 78)
    return gid, len(shots), None, False

def part(im, spec):
    at, _, upper = spec.split('@')[1].partition('*')
    return crop(im.crop((0, 0, im.width, round(im.height * float(upper or 1)))), 480, 720, float(at))

def frame(f):
    f, _, box = f.split('@')[0].partition('#'); video, n = f.split('/')
    for size in ('maxres', 'sd', 'hq'):
        try: im = picture(f"https://i.ytimg.com/vi/{video}/{size}{'default' if n == '0' else n}.jpg"); break
        except Exception as e: last = e
    else: raise last
    if box: l, t, r, b = map(float, box.split(',')); im = im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))
    return trim(im)

def part_of(url):
    url, _, box = url.partition('#'); im = picture(url); l, t, r, b = map(float, (box or '0,0,1,1').split(','))
    return im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))

def soon(gid):
    at = SOON[gid]; im = part_of(at) if str(at)[:6] == 'https:' else rockstar(at[9:]) if str(at)[:9] == 'rockstar:' else frame(at) if isinstance(at, str) else trim(picture(steam(at[0])[0][at[1]]))
    save(crop(im, 1600, 900), gid, 74); save(crop(im, 640, 360), gid + '-s', 72); return gid, im.size

def trailer(gid):
    def wiki(name):
        name = name.replace(' ', '_'); md5 = hashlib.md5(name.encode()).hexdigest()
        return picture(f'https://upload.wikimedia.org/wikipedia/en/{md5[0]}/{md5[:2]}/{name}')
    (wide, *shots), cover = TRAILER[gid]; art = metacritic(games[gid][1], PICK.get(gid)) if not (wide and cover) else (0, 0)
    wide = trim(frame(wide) if wide else art[0])
    cover = whole(art[1]) if not cover else wiki(cover[5:]) if cover[:5] == 'wiki:' else whole(frame(cover)) if cover[-1] == '@' else part(frame(cover) if cover[0] != '@' else wide, cover)
    return wide, cover, [frame(f) for f in shots]

def one(gid):
    app, slug = games[gid]
    try:
        if gid in FILM: return film(gid)
        n = 0
        if app:
            shots, cover = steam(app); order = PICK.get(gid, [0, 1, 2, 3])
            wide = trim(picture(shots[order[0]])); at = COVER.get(gid, '')
            cover = whole(metacritic(slug, None)[1]) if at == 'metacritic' else picture(f'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{at[6:]}/library_600x900_2x.jpg') if at[:6] == 'steam:' else part(wide, COVER[gid]) if gid in COVER else picture(cover) if cover else wide
            shots = [trim(picture(shots[i])) for i in order[1:] if i < len(shots)]
        elif gid in TRAILER: wide, cover, shots = trailer(gid)
        else: (wide, cover), shots = metacritic(slug, PICK.get(gid)), []
        for n, im in enumerate(shots, 1): save(crop(im, 1000, 563), f'{gid}-{n}', 68)
        save(crop(wide, 1600, 900) if wide.width / wide.height > 1.5 else wide, gid, 76)
        save(crop(wide, 640, 360), gid + '-s', 72); small = wide.width < 1000
        save(crop(cover, 480, 720), gid + '-p', 76)
        return gid, n, None, small
    except Exception as e: return gid, 0, e, False

if __name__ == '__main__':
    os.makedirs(os.path.join(root, 'img'), exist_ok=True)
    if '--soon' in sys.argv:
        with ThreadPoolExecutor(5) as pool: print(*pool.map(soon, [a for a in sys.argv[2:]] or SOON))
        sys.exit()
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
