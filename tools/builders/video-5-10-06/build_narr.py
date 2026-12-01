import json, subprocess, sys
def dur(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
N=sys.argv[1] if len(sys.argv)>1 else '07'
CS=float(sys.argv[2]) if len(sys.argv)>2 else 8.4
parts=[(0.8,'vespasian-%s-vopen.mp3'%N),(CS,'claire-%s-learn.mp3'%N)]
vclose='vespasian-%s-vclose.mp3'%N
OUT=max(st+dur(f) for st,f in parts)+1.0
parts.append((OUT,vclose))
end=max(st+dur(f) for st,f in parts); T=round(end+0.6,2)
inp=[]; flt=[]
for i,(st,f) in enumerate(parts):
    inp+=['-i',f]
    flt.append('[%d:a]aresample=44100,aformat=channel_layouts=mono,adelay=%d[a%d]'%(i,int(st*1000),i))
mix=';'.join(flt)+';'+''.join('[a%d]'%i for i in range(len(parts)))+'amix=inputs=%d:normalize=0,apad=whole_dur=%.2f,dynaudnorm[o]'%(len(parts),T)
subprocess.run(['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',mix,'-map','[o]','-ar','44100','narr.wav'],check=True)
json.dump({'T':T,'OUTRO':round(OUT,2),'CS':CS,'POSTER':float(sys.argv[3]) if len(sys.argv)>3 else 47.0},open('tl.json','w'))
print('T=',T,'OUTRO_START=',round(OUT,2))
