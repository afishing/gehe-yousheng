"""从本地保留的 Sound 录音复制、切片和淡化。游戏只需要 src/audio 与 lines.json。"""
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy import signal
import json, os, subprocess, imageio_ffmpeg
BASE=Path(__file__).resolve().parents[1]
os.chdir(BASE)
takes=json.loads(Path('tools/cues.json').read_text('utf8'))
# 只选实际听过，发音、语气与同一人物相符的片段。
accepted={'tang':'t-seat t-read t-chalk t-flag t-end t-smoke t-bye',
          'shen':'s-close s-look s-tired s-leave s-ask',
          'zhen':'z-wait z-word z-edge z-down z-morning z-china z-late',
          'zhenr':'z-picture z-stranger',
          'manfu':'m-line m-ma m-shake m-welcome',
          'manfur':'m-hand'}
out=BASE/'src'/'audio'
out.mkdir(exist_ok=True,parents=True)
ff=imageio_ffmpeg.get_ffmpeg_exe()
def read(take):
    f=next((BASE/'原声留存'/take).glob('*.wav'))
    rate,x=wavfile.read(f)
    if not np.issubdtype(x.dtype,np.floating): x=x.astype(np.float32)/(2**(x.itemsize*8-1))
    if x.ndim==2:x=x.mean(axis=1)
    return rate,x.astype('float32')
def window(x,sr):
    n=round(sr*.01)
    return np.sqrt(np.mean(x[:(x.size//n)*n].reshape(-1,n)**2,axis=1)+1e-14)
def cut(x,sr,begin,end,slug,scene=False):
    a=max(0,begin-(0 if scene else .39));b=end+(0 if scene else .405)
    z=x[round(sr*a):round(sr*b)].astype(np.float64)
    z=signal.sosfilt(signal.butter(2,70 if not scene else 98,'highpass',fs=sr,output='sos'),z)
    loud=window(z,sr)
    if not scene:
        hit=np.flatnonzero(loud>max(.00018,np.max(loud)*.009))
        l=max(0,hit[0]*.01-.075);r=hit[-1]*.01+.155
        if l<.005 or r>len(z)/sr+.11: print('review edge',slug,l,r,len(z)/sr)
        z=z[round(l*sr):round(r*sr)];a+=l
    # Match the active formants, retain quieter breaths and protect peaks.
    rms=np.percentile(window(z,sr),81);gain=min((.078 if scene else .119)/rms,.804/np.max(np.abs(z)))
    z=z*gain
    n=int(sr*(.32 if scene else .013));z[:n]*=np.linspace(0,1,n);n=int(sr*(.65 if scene else .037));z[-n:]*=np.linspace(1,0,n)
    f=out/(slug+'.mp3')
    subprocess.run([ff,'-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','pipe:0','-ar','32000','-c:a','libmp3lame','-b:a','96k','-map_metadata','-1',str(f)],check=True,input=z.astype('<f4').tobytes())
    return a,len(z)/sr
index={}
for take,picks in accepted.items():
    sr,x=read(take)
    for cue in takes[take]:
        slug=cue['id']
        if slug not in picks.split(): continue
        if slug=='s-leave':cue={**cue,'start':24.25,'line':'站到天快亮。怕一上楼就走不了。'}
        a,d=cut(x,sr,cue['start'],cue['end'],slug)
        index[slug]={'line':cue['line'],'take':take,'start':round(a,3),'duration':round(d,3)}
sr,x=read('quay')
a,d=cut(x,sr,.68,10.38,'quay',True)
index['quay']={'line':'','take':'quay','start':a,'duration':d}
Path('src/lines.json').write_text(json.dumps(index,ensure_ascii=False,indent=1)+'\n','utf8')
print(f"Voices {len(index)-1}, seconds {sum(c['duration'] for c in index.values())-d:.2f} + crowd {d:.2f}s")
