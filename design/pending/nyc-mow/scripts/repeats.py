# which flight pictures repeat the one before (the camera hadn't moved: that stop wasn't seen). python3 repeats.py <folder> → repeats.json
import subprocess,sys,glob,json,collections,numpy as np
D=sys.argv[1];out=collections.OrderedDict();tot=0
fs=sorted(glob.glob(D+'/*.jpg'));by=collections.defaultdict(list)
for f in fs: by[f.rsplit('/',1)[1].rsplit('_',1)[0]].append(f)
for d,L in by.items():
    raw=subprocess.run(['ffmpeg','-loglevel','error','-pattern_type','glob','-i',f'{D}/{d}_*.jpg','-vf','scale=96:56,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    A=np.frombuffer(raw,np.uint8).reshape(-1,56,96).astype(int);assert len(A)==len(L),(d,len(A),len(L))
    diff=np.abs(A[1:]-A[:-1]).mean((1,2));out[d]=[int(L[i+1].rsplit('_',1)[1][:-4]) for i in range(len(diff)) if diff[i]<4]
    print(d,len(L),'repeats',len(out[d]),'| least different',np.sort(diff)[:3].round(1),'middle',np.median(diff).round(1),'| near the line (2.5-7):',int(((diff>2.5)&(diff<7)).sum()));tot+=len(out[d])
json.dump(out,open(D+'/../repeats.json','w'));print('all',len(fs),'repeats',tot)
