# Exeter's aerial photos, kept with the site (asked 2027-01-01: no plain green round the campus, and the photo service can take 45 s or fail): the
# overview's and the two ground tiles' of regions3d.js 'exeter', as bay3d.js asks for them (terrain3d.js photo, photoKept). USDA NAIP, public domain;
# where it is solid black (Maine, December 2026), the USGS's own imagery.       python exeter_photos.py <work folder>
import os, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'data', 'photos', 'exeter'); os.makedirs(OUT, exist_ok=True); H = 'https://%s/arcgis/rest/services/%s?'
SRC = {'naip': H % ('imagery.nationalmap.gov', 'USGSNAIPImagery/ImageServer/exportImage'), 'usgs': H % ('basemap.nationalmap.gov', 'USGSImageryOnly/MapServer/export')}
def get(a):
    (w, s, e, n, keep), k = a; f = os.path.join(sys.argv[1], f'{k}_{w}_{s}.jpg'); r = max(e - w, n - s) / 4000
    if not os.path.exists(f):
        q = urllib.parse.urlencode({'bbox': f'{w},{s},{e},{n}', 'bboxSR': 4326, 'imageSR': 4326, 'size': f'{round((e - w) / r)},{round((n - s) / r)}', 'format': 'jpg', 'compressionQuality': 88, 'f': 'image'})
        b = urllib.request.urlopen(urllib.request.Request(SRC[k] + q, headers={'User-Agent': 'photo-build/1.0'}), timeout=100).read(); assert b[:2] == b'\xff\xd8', b[:80]; open(f, 'wb').write(b)
    return Image.open(f).convert('RGB')
JOBS = [(-71.2, 42.82, -70.7, 43.14, 3200), (-70.98, 42.93, -70.91, 42.975, 4000), (-70.98, 42.975, -70.91, 43.02, 4000)]
with ThreadPoolExecutor(3) as ex: im = list(ex.map(get, [(j, k) for j in JOBS for k in SRC]))
for i, j in enumerate(JOBS):
    a, b = im[2 * i], im[2 * i + 1].resize(im[2 * i].size); small = a.resize((a.width // 16, a.height // 16), Image.BOX); dark = Image.fromarray(((np.asarray(small).astype(int).sum(2) < 9) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).resize(a.size)
    a = Image.composite(b, a, dark); a = a.resize((j[4], round(a.height * j[4] / a.width)), Image.LANCZOS) if j[4] < a.width else a
    f = os.path.join(OUT, '_'.join(f'{v:.3f}' for v in j[:4]) + '.jpg'); a.save(f, quality=78, optimize=True, progressive=False); print(f.split('/')[-1], a.size, os.path.getsize(f) // 1024, 'KB', 'black', round(float(np.mean(np.asarray(dark) > 0)), 3))
