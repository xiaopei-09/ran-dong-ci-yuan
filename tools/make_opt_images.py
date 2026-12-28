# -*- coding: utf-8 -*-
"""生成轻量优化图与应用图标（不修改任何原始素材）。
用法: python tools/make_opt_images.py
输出:
  assets/opt/<id>.webp       960w 立绘   （标题页 / 角色页 / 训练台 / 剧情）
  assets/opt/av_<id>.webp    128px 头像  （列表 / 联机 / 气泡）
  assets/opt/q_<id>.webp     560px Q 版  （Q 版模式展示）
  assets/icons/*             站点与 PWA 图标
"""
import os, glob
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OPT = os.path.join(ROOT, 'assets', 'opt')
ICONS = os.path.join(ROOT, 'assets', 'icons')
os.makedirs(OPT, exist_ok=True)
os.makedirs(ICONS, exist_ok=True)

IDS = ['harune','rin','satsuki','yuto','ritsu','shuya','mia','shenyan','louis','lilith',
       'misa','yura','elicia','freya','cecil','aris','seraphina','kuroha','kaede','yukina']


def gen_char_images():
    rows = []
    for cid in IDS:
        # 960w 立绘
        src = os.path.join(ROOT, 'assets', cid + '.png')
        im = Image.open(src).convert('RGB')
        w = 960
        h = round(im.height * w / im.width)
        im2 = im.resize((w, h), Image.LANCZOS)
        p = os.path.join(OPT, cid + '.webp')
        im2.save(p, 'WEBP', quality=82, method=6)
        rows.append((cid, os.path.getsize(p)))

        # 128px 头像（源：320px Q 版小图）
        src = os.path.join(ROOT, 'assets', 'chibi', cid + '_s.png')
        im = Image.open(src).convert('RGB').resize((128, 128), Image.LANCZOS)
        p = os.path.join(OPT, 'av_' + cid + '.webp')
        im.save(p, 'WEBP', quality=82, method=6)
        rows.append(('av_' + cid, os.path.getsize(p)))

        # 560px Q 版（源：2048px Q 版大图）
        src = os.path.join(ROOT, 'assets', 'chibi', 'chibi_' + cid + '.png')
        im = Image.open(src).convert('RGB').resize((560, 560), Image.LANCZOS)
        p = os.path.join(OPT, 'q_' + cid + '.webp')
        im.save(p, 'WEBP', quality=84, method=6)
        rows.append(('q_' + cid, os.path.getsize(p)))
    return rows


def rounded_mask(size, radius):
    m = Image.new('L', (size, size), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return m


def gen_icons():
    src = Image.open(os.path.join(ROOT, 'assets', 'chibi', 'chibi_harune.png')).convert('RGB')
    base = src.resize((512, 512), Image.LANCZOS)

    # any 用途：圆角方形
    rounded = base.convert('RGBA')
    rounded.putalpha(rounded_mask(512, 112))
    rounded.save(os.path.join(ICONS, 'icon-512.png'), 'PNG', optimize=True)
    rounded.resize((192, 192), Image.LANCZOS).save(os.path.join(ICONS, 'icon-192.png'), 'PNG', optimize=True)

    # maskable：满幅不透明（系统按圆形/方形裁剪，主体居中）
    base.save(os.path.join(ICONS, 'icon-maskable-512.png'), 'PNG', optimize=True)

    # apple-touch-icon：180 不透明（iOS 自动圆角）
    base.resize((180, 180), Image.LANCZOS).save(os.path.join(ICONS, 'apple-touch-icon.png'), 'PNG', optimize=True)

    # favicon：32px png + ico(16/32)
    fav = rounded.resize((64, 64), Image.LANCZOS)
    fav.resize((32, 32), Image.LANCZOS).save(os.path.join(ICONS, 'favicon-32.png'), 'PNG', optimize=True)
    fav.resize((16, 16), Image.LANCZOS).save(os.path.join(ICONS, 'favicon-16.png'), 'PNG', optimize=True)
    fav.save(os.path.join(ICONS, 'favicon.ico'), format='ICO', sizes=[(16, 16), (32, 32), (48, 48)])


if __name__ == '__main__':
    rows = gen_char_images()
    gen_icons()
    md = sum(s for n, s in rows if not n.startswith(('av_', 'q_')))
    av = sum(s for n, s in rows if n.startswith('av_'))
    q = sum(s for n, s in rows if n.startswith('q_'))
    print('opt images:', len(rows), '| md(960) %.2f MB | avatars %.0f KB | q(560) %.2f MB' % (md/1048576, av/1024, q/1048576))
    print('sample md:', ', '.join('%s %.0fKB' % (n, s/1024) for n, s in rows[:3]))
    ic = sum(os.path.getsize(p) for p in glob.glob(os.path.join(ICONS, '*')) )
    print('icons:', sorted(os.path.basename(p) for p in glob.glob(os.path.join(ICONS, '*'))), '| total %.0f KB' % (ic/1024))
