"""按实机录音单剪接声音，和画面合并。只对每个录音切口作短淡入淡出。"""
import subprocess, wave, json, os, hashlib
from pathlib import Path
import numpy as np
import av, imageio_ffmpeg

root=Path(__file__).resolve().parents[1]
os.chdir(root)
folder=Path('checks/reel')
edl=json.loads((folder/'edl.json').read_text(encoding='utf-8'))
fps,rate=edl['FPS'],48000
name=Path('隔河有声_第二版_实机片段.mp4')
exe=imageio_ffmpeg.get_ffmpeg_exe()
samples=np.fromfile(edl['raw'],dtype='<i2')
frames=0
assert rate%fps==0
assert edl['sha']==hashlib.sha256(Path('隔河有声_第二版_双击开始.html').read_bytes()).hexdigest()
with wave.open(str(folder/'edit.wav'),'wb') as wav:
    wav.setparams((1,2,rate,0,'NONE','not compressed'))
    for i,clip in enumerate(edl['filmset']):
        fr=clip['frames']
        first=round(clip['start']*rate)
        count=fr*(rate//fps)
        piece=samples[first:first+count].astype('float64')
        assert len(piece)==count and first>=0
        lead=int(rate*(.45 if clip['id'] in ['visit','bank','night'] else .044))
        tail=int(rate*({'title':1.4,'m-hand':.25,'t-read':.418}.get(clip['id'],.047)))
        piece[:lead]*=np.sin(np.linspace(0,np.pi/2,lead))
        piece[-tail:]*=np.cos(np.linspace(0,np.pi/2,tail))
        print('%6.2f -%6.2f   %s'%(frames/fps,(frames+fr)/fps,clip['id']))
        frames+=fr
        wav.writeframes(np.rint(piece).astype('<i2').tobytes())
subprocess.run([exe,'-loglevel','error','-y','-i',str(folder/'shots.mp4'),'-i',str(folder/'edit.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',str(name)],check=True)
subprocess.run([exe,'-loglevel','error','-xerror','-i',str(name),'-f','null','-'],check=True)
with av.open(str(name)) as video:
    v,a=video.streams.video[0],video.streams.audio[0]
    assert (v.codec_context.name,a.codec_context.name)==('h264','aac')
    assert v.frames==frames and v.average_rate==fps
    assert (v.width,v.height)==(1280,720)
    assert a.rate==rate and abs(float(a.duration*a.time_base)-frames/fps)<.043
    attestation=dict(html=edl['sha'],name=str(name),width=v.width,height=v.height,fps=fps,frames=v.frames,
        seconds=frames/fps,sampleRate=rate,bytes=name.stat().st_size,sha256=hashlib.sha256(name.read_bytes()).hexdigest())
    (folder/'media.json').write_text(json.dumps(attestation,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(attestation)
