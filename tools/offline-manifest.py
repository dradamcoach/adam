#!/usr/bin/env python3
"""يبني offline-files.json: الملفات اللي البرنامج محتاجها عشان يفتح من غير إنترنت.
يتشغّل من جذر المشروع بعد أي إضافة ملف أو صورة:  python3 tools/offline-manifest.py
code  = كل ملف بيستورده index.html (مباشرة أو لاحقًا) بنفس رقم الإصدار — بيتحفظ لوحده.
media = صور التمارين والأكل — بتتنزّل لما المستخدم يطلب.
"""
import json, os, re, posixpath

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
REF = re.compile(r"""['"]((?:\.{0,2}/)?[A-Za-z0-9_\-./]+\.(?:js|css|json|webmanifest|svg|png|webp|jpg|woff2)(?:\?v=[A-Za-z0-9.]+)?)['"]""")
SRC = re.compile(r"""(?:src|href)=["']([^"'#:]+)["']""")
SKIP = {'push-sw.js', 'offline-files.json'}


def resolve(base, ref):
    path, _, query = ref.partition('?')
    for start in ([posixpath.dirname(base)] if path.startswith('.') else [posixpath.dirname(base), '']):
        full = posixpath.normpath(posixpath.join(start, path.lstrip('/')))
        if not full.startswith('..') and os.path.isfile(full) and full not in SKIP:
            return full, full + ('?' + query if query else '')
    return None, None


def code_files():
    seen, urls = set(), {'index.html'}
    html = open('index.html', encoding='utf-8').read()
    queue = [('index.html', r) for r in SRC.findall(html) + REF.findall(html)]
    while queue:
        base, ref = queue.pop(0)
        path, url = resolve(base, ref)
        if not path or url.endswith('.html'):
            continue
        urls.add(url)
        if path in seen or not path.endswith(('.js', '.css')):
            continue
        seen.add(path)
        text = open(path, encoding='utf-8', errors='replace').read()
        found = REF.findall(text)
        if path.endswith('.css'):
            found += re.findall(r'url\(\s*["\']?([^"\')]+?)["\']?\s*\)', text)
        queue += [(path, r) for r in found]
    return sorted(urls)


def media_files():
    # صور كتير بيتركّب اسمها وقت التشغيل ('media-recipes/' + id + '.jpg')، فبناخد المجلد كله.
    groups = {'exercises': ['media-adam', 'gifs', 'media'], 'food': ['media-recipes', 'media-food'], 'other': ['adam-images', 'assets', 'muscle-map']}
    out = {}
    for group, dirs in groups.items():
        files = []
        for d in dirs:
            for root, _, fs in os.walk(d):
                files += [posixpath.join(root, f) for f in fs if re.search(r'\.(webp|png|jpe?g|gif|svg|json)$', f)]
        files.sort()
        out[group] = {'bytes': sum(os.path.getsize(f) for f in files), 'files': files}
    return out


urls = code_files()
extra = [f for f in ('media-food/index.json', 'library/recipe-images.js', 'muscle-map/regions.json', 'tips.json') if os.path.isfile(f)]
# أيقونات الواجهة وصور شريط التبويب صغيرة: تتحفظ مع البرنامج
for d in ('adam-icons', 'assets/v6/tabs', 'assets/courts', 'assets/acct', 'assets/c'):
    extra += [posixpath.join(root, f) for root, _, fs in os.walk(d) for f in fs if re.search(r'\.(webp|png|svg)$', f)]
data = {'code': sorted(set([u for u in urls if u.split('?')[0].endswith(('.js', '.css', '.json', '.html', '.webmanifest'))] + extra)), 'media': media_files()}
with open('offline-files.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, separators=(',', ':'))
print('code files', len(data['code']), 'size %.1f MB' % (sum(os.path.getsize(u.split('?')[0]) for u in data['code']) / 1e6))
for k, v in data['media'].items():
    print(k, len(v['files']), '%.0f MB' % (v['bytes'] / 1e6))
