"""Art sheets: python3 vic_sheet.py  -> /tmp/vic_sheet_{1,2,3}.png (nations x units), /tmp/vic_sheet_arty.png, /tmp/vic_sheet_bld.png"""
import sys, json, math
sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
import vic, r3d, bld_vic
from PIL import Image, ImageDraw, ImageFont
R = json.load(open('/home/claude/work/vic_roster.json'))
F = lambda s, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
BG = (58, 74, 52, 255)
def shot(S, ppm=95, W=7.6, H=4.6, ox=3.8, oy=0.5, yaw=0.7):
    im = Image.fromarray(r3d.render(S, ppm=ppm, ss=2, W=W, H=H, ox=ox, oy=oy, yaw=yaw, shadow=False, team=False)); bb = im.getbbox(); return im.crop(bb) if bb else im
def cell(im, cw, ch):
    c = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); k = min(1.0, (cw - 10) / im.width, (ch - 10) / im.height)
    if k < 1: im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    c.paste(im, ((cw - im.width) // 2, ch - im.height - 8), im); return c
COLS = [('Pikeman', lambda c: vic.pikeman(c)), ('Musketeer', lambda c: vic.musketeer(c)), ('Rifleman', lambda c: vic.musketeer(c, 0, 'rifle')), ('Grenadier', lambda c: vic.musketeer(c, 0, 'gren')),
        ('Hussar', vic.hussar), ('Dragoon', vic.dragoon), ('Cuirassier', vic.cuirassier)]
names = list(R['nations'])
CW, CH, LW, TH = 230, 250, 190, 60
def sheet(group, path):
    ncol = len(COLS) + 2
    W = LW + CW * ncol; Hh = TH + CH * len(group)
    sh = Image.new('RGBA', (W, Hh), BG); d = ImageDraw.Draw(sh)
    for j, (nm, _) in enumerate(COLS): d.text((LW + CW * j + 8, 20), nm, font=F(20), fill=(240, 226, 170))
    d.text((LW + CW * len(COLS) + 8, 20), 'Unique unit 1', font=F(20), fill=(255, 200, 120)); d.text((LW + CW * (len(COLS) + 1) + 8, 20), 'Unique unit 2', font=F(20), fill=(255, 200, 120))
    for i, c in enumerate(group):
        y = TH + CH * i; d.line([(0, y), (W, y)], fill=(40, 52, 36, 255), width=2)
        d.text((12, y + CH // 2 - 22), R['nations'][c]['name'], font=F(26), fill=(255, 245, 210)); 
        vic.tone(c)
        for j, (nm, fn) in enumerate(COLS): sh.paste(cell(shot(fn(c)), CW, CH), (LW + CW * j, y), cell(shot(fn(c)), CW, CH))
        for k, u in enumerate(R['nations'][c]['un']):
            im = cell(shot(vic.unique(c, u['id'], 0)), CW, CH); x = LW + CW * (len(COLS) + k); sh.paste(im, (x, y), im); d.text((x + 8, y + 6), u['name'], font=F(15), fill=(255, 215, 150))
    sh.convert('RGB').save(path); print(path, sh.size)
sheet(names[:8], '/tmp/vic_sheet_1.png'); sheet(names[8:16], '/tmp/vic_sheet_2.png'); sheet(names[16:], '/tmp/vic_sheet_3.png')
# artillery
arts = [('Falconet', vic.falconet), ('Field Cannon', vic.field_gun), ('Mortar', vic.mortar), ('Heavy Cannon', vic.heavy_cannon)]
sh = Image.new('RGBA', (4 * 420, 360), BG); d = ImageDraw.Draw(sh)
for i, (n, fn) in enumerate(arts):
    im = cell(shot(fn(), 80, 8.5, 6.0, 4.25, 0.8), 420, 330); sh.paste(im, (i * 420, 30), im); d.text((i * 420 + 12, 8), n, font=F(20), fill=(240, 226, 170))
sh.convert('RGB').save('/tmp/vic_sheet_arty.png')
# buildings
items = list(bld_vic.BLD.items()); cols = 4; rows = (len(items) + cols - 1) // cols; bw, bh = 520, 470
sh = Image.new('RGBA', (cols * bw, rows * bh), BG); d = ImageDraw.Draw(sh)
NM = dict(house='House', town_center='Town Center', barracks='Barracks', archery='Rifle Range', stable='Cavalry Stable', siege_ws='Artillery Foundry', blacksmith='Armory', market='Market', tower='Blockhouse', monastery='Church', university='Academy', castle='Fort', tavern='Saloon')
for i, (k, (fn, t, sz)) in enumerate(items):
    S = fn(); im = Image.fromarray(r3d.render(S, ppm=44, ss=2, W=14, H=11, ox=7, oy=0.9, yaw=0.0, shadow=False, team=False)); bb = im.getbbox(); im = im.crop(bb)
    c = cell(im, bw, bh - 30); x, y = (i % cols) * bw, (i // cols) * bh; sh.paste(c, (x, y + 30), c); d.text((x + 12, y + 6), NM[k], font=F(20), fill=(240, 226, 170))
sh.convert('RGB').save('/tmp/vic_sheet_bld.png'); print('done')
