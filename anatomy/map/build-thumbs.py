# صور مصغّرة ثابتة (أول إطار) لقائمة التمارين في خريطة الجسم: anatomy/map/th/<id>.webp
import json, os, sys
from PIL import Image
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
src = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/thumbs.json'))
out = os.path.join(root, 'anatomy', 'map', 'th')
n = 0
for i, p in src.items():
    dst = os.path.join(out, i + '.webp')
    im = Image.open(os.path.join(root, p)); im.seek(0); im = im.convert('RGB')
    w, h = im.size; s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)).resize((96, 96), Image.LANCZOS)
    im.save(dst, 'WEBP', quality=62, method=6); n += 1
print('thumbs', n)
