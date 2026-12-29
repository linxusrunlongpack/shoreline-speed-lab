"""Rebuild the static site with Python 3 and Pillow. No build step is needed to deploy docs."""
from pathlib import Path
from io import BytesIO
import hashlib
import json
from urllib.request import urlopen
from PIL import Image, ImageOps

ROOT = Path(__file__).parent
SITE = ROOT / 'docs'
ASSETS = SITE / 'images'
PAGES = {'index.html': '普通版', 'globalping-light.html': '纯文本',
         'globalping-story.html': '图文版', 'globalping-gallery.html': '高清画册'}
PHOTOS = [
    ('1505142468610-359e7d316be0', '潮汐在沙滩上画出的曲线', '从高处看，浪花在沙岸上留下一条不断变化的白线。'),
    ('1510414842594-a61c69b5ae57', '松林下的海湾', '树影落在岩石上。沿着山路再走几步，海水从深蓝渐渐变成浅绿。'),
    ('1500375592092-40eb2168fd21', '浪尖的光', '清晨的阳光从侧面照过来，浪花在石头上短暂停留，又退回海里。'),
    ('1518837695005-2083093ee35b', '与海平齐', '把镜头放低，远处的海面变成一排起伏的山脊。'),
    ('1498623116890-37e912163d5d', '一张白帆', '帆面接住午后的风，船头划开了平静的水面。'),
    ('1507525428034-b723cf961d3e', '日出之前', '退潮后，细沙像镜子一样映出天边的暖色。'),
    ('1519046904884-53103b34b206', '树荫里的午休', '椰树的影子慢慢缩短，海滩上的小船还停在原处。'),
    ('1473496169904-658ba7c44d8a', '沙滩上的倒影', '一副墨镜把海面和天光收进两片小小的镜片。'),
    ('1475924156734-496f6cac6ec1', '暮色落下', '最后一束橙色的光从云下透出来，倒映在浅浅的潮池里。'),
    ('1519681393784-d120267933ba', '入夜后的山脊', '离开海边，沿山路向上走。星光慢慢显露出山峰的轮廓。'),
]
LAYOUTS = {
    'index.html': ('small', [210, 165, 55, 55], 1440),
    'globalping-story.html': ('story', [460, 680, 190, 180, 230, 240], 2400),
    'globalping-gallery.html': ('large', [680, 1080, 350, 440, 570, 425, 495, 385, 385, 175], 2560),
}


def load_photo(i):
    source = 'https://images.unsplash.com/photo-' + PHOTOS[i][0] + '?w=2560&q=90'
    with urlopen(source, timeout=30) as response:
        return Image.open(BytesIO(response.read())).convert('RGB')


def encode(photo, width, target):
    # Size each real photo by adjusting WebP quality, with no padding bytes.
    scaled = ImageOps.fit(photo, (width, round(width * .6)), method=Image.Resampling.LANCZOS)
    low, high = 40, 98
    best = None
    while low <= high:
        q = (low + high) // 2
        buf = BytesIO()
        scaled.save(buf, 'WEBP', quality=q, method=4)
        data = buf.getvalue()
        if best is None or abs(len(data) - target) < abs(len(best) - target):
            best = data
        if len(data) < target:
            low = q + 1
        else:
            high = q - 1
    return best


def page(name, assets):
    nav = ''.join(f'<a href="{url}"' + (' aria-current="page"' if url == name else '') +
                  f'>{label}</a>' for url, label in PAGES.items())
    head = '''<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><link rel="icon" href="data:,">
<title>海岸图志 · ''' + PAGES[name] + '</title>'
    if not assets:
        text = ''.join(f'<h2>{title}</h2><p>{desc}</p>' for _, title, desc in PHOTOS[1:])
        return head + f'</head><body><nav>{nav}</nav><main><h1>海岸图志</h1>{text}</main></body></html>\n'
    cards = []
    for i, asset in enumerate(assets[1:], 1):
        _, title, desc = PHOTOS[i]
        cards.append(f'<article><img src="{asset}" alt="{title}" width="1000" height="600"><h3>{title}</h3><p>{desc}</p></article>')
    return head + f'''
<link rel="stylesheet" href="coast.css"><script defer src="coast.js"></script></head>
<body>
<header><a class="brand" href="index.html"><span class="mark"></span>海岸图志</a><nav>{nav}</nav></header>
<main>
  <section class="cover">
    <img src="{assets[0]}" alt="{PHOTOS[0][1]}" fetchpriority="high" width="1500" height="900">
    <div class="intro"><div class="label">Coastal Journal &nbsp; / &nbsp; 夏日特辑</div>
    <h1>沿着潮水走</h1><p>从清晨的礁石到傍晚的海湾，循着浪花的轨迹，记录海岸线一天里的光与颜色。</p>
    <a href="#notes">翻阅影记 &nbsp; ↓</a></div>
  </section>
  <div class="heading" id="notes"><h2>沿岸影记</h2><button id="reverse" hidden>倒序浏览</button></div>
  <section class="grid">{''.join(cards)}</section>
</main>
<footer><span>海岸图志 · 个人摄影学习与网络测试</span><a href="https://unsplash.com/license">图片来源 Unsplash</a></footer>
</body></html>'''


def build():
    ASSETS.mkdir(exist_ok=True)
    manifest = {}
    originals = {}
    for name in PAGES:
        assets = []
        if name in LAYOUTS:
            variant, targets, width = LAYOUTS[name]
            for i, size in enumerate(targets):
                asset = f'images/{variant}-{i}.webp'
                if not (SITE / asset).exists():
                    if i not in originals:
                        originals[i] = load_photo(i)
                    (SITE / asset).write_bytes(encode(originals[i], width, size * 1000))
                assets.append(asset)
        (SITE / name).write_text(page(name, assets), encoding='utf-8')
        resources = [name, 'coast.css', 'coast.js', *assets] if assets else [name]
        manifest[name] = {file: {'bytes': (SITE / file).stat().st_size,
                                 'sha256': hashlib.sha256((SITE / file).read_bytes()).hexdigest()}
                          for file in resources}
        print(name, sum(item['bytes'] for item in manifest[name].values()))
    (SITE / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')


if __name__ == '__main__':
    build()
