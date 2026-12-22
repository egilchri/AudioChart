# London's ground for Bird's-eye: OS Terrain 50 -> EPSG:4326 at 0.75", OSM water burnt in, cropped, overviews where a
# coarse cell is water only if >= 35% of it is
import sys, subprocess, numpy as np
from osgeo import gdal
gdal.UseExceptions()
RES = 0.75 / 3600
for c, lo in (('n52w001', -1), ('n52w000', 0)):
    subprocess.run(['gdalwarp', '-q', '-overwrite', '-s_srs', 'EPSG:27700', '-t_srs', 'EPSG:4326', '-te', str(lo), '51', str(lo + 1), '52', '-tr', str(RES), str(RES), '-r', 'bilinear', '-dstnodata', '-9999', '-ot', 'Float32', 'os50/os50.vrt', f'r_{c}.tif'], check=True)
    subprocess.run(['gdal_translate', '-q', '-ot', 'Byte', '-scale', '0', '1', '0', '0', f'r_{c}.tif', f'm_{c}.tif'], check=True)
    subprocess.run(['gdal_rasterize', '-q', '-burn', '1', 'water.geojson', f'm_{c}.tif'], check=True)
    r = gdal.Open(f'r_{c}.tif'); a = r.ReadAsArray(); gt = r.GetGeoTransform(); m = gdal.Open(f'm_{c}.tif').ReadAsArray()
    H, W = a.shape; lon = gt[0] + (np.arange(W) + 0.5) * gt[1]; lat = gt[3] + (np.arange(H) + 0.5) * gt[5]
    inb = ((lat >= 51.15) & (lat <= 51.85))[:, None] & ((lon >= -0.9) & (lon <= 0.7))[None, :]
    water = (m > 0) | (a <= 0.0) | (a < -9000) | ~inb
    out = np.where(water, -3.0, np.round(np.maximum(a, 0.8) * 4) / 4).astype(np.float32)
    print(c, 'water %', round(water[inb].mean() * 100, 1))
    d = gdal.GetDriverByName('GTiff').Create(f'h_{c}.tif', W, H, 1, gdal.GDT_Float32, ['TILED=YES']); d.SetGeoTransform(gt); d.SetProjection(r.GetProjection()); d.GetRasterBand(1).WriteArray(out); d = None
    subprocess.run(['gdaladdo', '-q', '-r', 'nearest', f'h_{c}.tif', '2', '4', '8', '16', '32'], check=True)
    d = gdal.Open(f'h_{c}.tif', gdal.GA_Update); b = d.GetRasterBand(1)
    for i in range(b.GetOverviewCount()):
        f = 2 ** (i + 1); A = out[:H // f * f, :W // f * f].reshape(H // f, f, W // f, f)
        wf = (A <= -3).mean(axis=(1, 3)); s = np.where(A > -3, A, 0).sum(axis=(1, 3)); n = (A > -3).sum(axis=(1, 3))
        o = np.where(wf >= 0.35, -3, np.maximum(np.where(n > 0, s / np.maximum(n, 1), -3), 0.8)).astype(np.float32); ov = b.GetOverview(i); ov.WriteArray(o[:ov.YSize, :ov.XSize])
    d = None
    subprocess.run(['gdal_translate', '-q', '-of', 'COG', '-co', 'COMPRESS=DEFLATE', '-co', 'LEVEL=9', '-co', 'PREDICTOR=FLOATING_POINT', '-co', 'BLOCKSIZE=256', '-co', 'OVERVIEWS=FORCE_USE_EXISTING', f'h_{c}.tif', f'out/USGS_13_{c}.tif'], check=True)
