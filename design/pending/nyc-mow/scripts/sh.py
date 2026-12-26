import numpy as np
C=np.load('design/parks/work/canopy.npz');H=C['top']-C['gnd'];print(np.isfinite(C['top']).mean(),np.isfinite(C['gnd']).mean(),C['top'][:3,:3],C['gnd'][:3,:3]);h=H[np.isfinite(H)&(C['n']>0)];print(np.histogram(h,[-99,-1,0,.3,.6,1,1.5,2,2.5,3,4,5,8,40]))
