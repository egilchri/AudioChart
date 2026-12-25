# The Victoria Memorial's pools (v1332): OpenStreetMap's water, two cells of it in the 0.75" ground, which drew a sea shore
# across the forecourt. Filled to the ground round them, at every overview; buckingham3d.js models the pools. Run after build_dem.py.
import os, numpy as np
from osgeo import gdal
gdal.UseExceptions(); f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../www/data/dem/london/USGS_13_n52w001.tif')
# (Trafalgar Square's fountains the same: v1361, londondocks3d.js)
POOLS = [(-0.1420, 51.50135, -0.1392, 51.50235, 5.8), (-0.1290, 51.5075, -0.1272, 51.5085, 9.7)]
d = gdal.OpenEx(f, gdal.OF_RASTER | gdal.OF_UPDATE, open_options=['IGNORE_COG_LAYOUT_BREAK=YES']);   # (in place: its overviews are build_dem.py's own, not to be remade)
gt = d.GetGeoTransform(); b = d.GetRasterBand(1)
for W, S, E, N, G in POOLS:
  for q in [b] + [b.GetOverview(i) for i in range(b.GetOverviewCount())]:
      kx = gt[1] * b.XSize / q.XSize; ky = gt[5] * b.YSize / q.YSize
      x0, x1, y0, y1 = int((W - gt[0]) / kx), int((E - gt[0]) / kx) + 1, int((N - gt[3]) / ky), int((S - gt[3]) / ky) + 1
      a = q.ReadAsArray(x0, y0, x1 - x0, y1 - y0); n = int((a < 0).sum()); print(q.XSize, a.shape, n, 'water')
      if n and (a >= 0).any(): a[a < 0] = G; q.WriteArray(a.astype(np.float32), x0, y0)
d.FlushCache()
