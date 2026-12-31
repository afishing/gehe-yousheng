"""建立《隔河有声》第二版独立备份。选取可重建的正式源文件与验收证据。"""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from tempfile import TemporaryDirectory
import hashlib, json, os, re, subprocess, shutil

base=Path(__file__).resolve().parents[1]
os.chdir(base)
game='隔河有声_第二版_双击开始.html'
out=Path('隔河有声_2.0_源码与验收.zip')
manifest='SHA256SUMS.txt'
def sha(data):
    return hashlib.sha256(data).hexdigest()
def get(name):
    return json.loads(Path(name).read_text(encoding='utf-8'))
def need(condition,what):
    if not condition: raise ValueError(what)
def run(*args,root=base):
    r=subprocess.run(list(args),cwd=root,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    if r.returncode: raise RuntimeError(r.stdout.decode('utf8',errors='replace')[-1000:])
    return r.stdout.decode('utf8',errors='replace').strip()

def select():
    include=set()
    def take(name):
        p=Path(name)
        need(p.is_file() and p.stat().st_size>0 and not p.is_symlink() and p.resolve().is_relative_to(base),name)
        need(all(c not in p.parts for c in ('..','原声留存','node_modules','.git')) and not p.is_absolute(),name)
        need(p.suffix not in ['.dat','.raw','.wav','.private','.mp4','.zip'],name)
        include.add(p.as_posix())
    take(game)
    for n in ('README.md','验收.md','史料核对.md','主视觉提示词.md','配音与听审.md','试玩观察.md','主题复查.md','package.json','package-lock.json','vendor/LICENSE','vendor/three.min.js'):
        take(n)
    for n in ('index.html','style.css','cinema.js','effects.js','game.js','people.js','sound.js','stage.js','story.js','world.js','lines.json','cover.png'):
        take('src/'+n)
    for key in get('src/lines.json'):
        need(re.fullmatch('[a-z-]+',key),key)
        take('src/audio/'+key+'.mp3')
    for n in ('archive.py','build.cjs','slots.js','probe.js','prepare_sound.py','cues.json','blind.cjs','theme.cjs','mix.cjs','play.cjs','cases.cjs','contact.cjs','scenes.cjs','reel.cjs','reel_audio.py'):
        take('tools/'+n)
    for n in ('遮词审读.md','theme.json','mix-check.json','cases.json','actor-stance.cjs','actor-verify.cjs','finalshots/summary.json','reel/edl.json','reel/media.json'):
        take('checks/'+n)
    for n in ['aim','board','box','cups','food','morning','phone-first','phone','picture','portrait','reach','socks']:
        take('checks/case-'+n+'.jpg')
    stats=get('checks/finalshots/summary.json')
    need(len(stats['report'])==7 and not stats['err'],'scene QA')
    for rec in stats['report']:
        for sheet in range((rec['shots']+23)//24):
            take('checks/finalshots/sheet'+str(rec['ch'])+'-'+str(sheet)+'.jpg')
    for route in ['chrome-1','msedge-2','extra-chrome-1']:
        n='checks/play-'+route+'-result.json'
        take(n)
        j=get(n)
        need(j['result']=='pass' and j['sha256']==sha(Path(game).read_bytes()),n)
        for file in j['shots']:
            need(re.fullmatch(r'checks/play-[0-9a-z-]+\.jpg',file),file)
            take(file)
    for k in sorted(include):
        p=Path(k)
        if p.suffix in ('.md','.json','.html','.js','.cjs','.py','.css'):
            s=p.read_text(encoding='utf-8')
            need(not re.search(r'(?:[?&](?:sig|[a-z_-]*token|X-Amz-Signature)=|https?://[^/]*blob\.core\.windows\.net|[a-z]{3,8}://.*?\.dat\b|[0-9a-f]{24,64}\.wav\b)',s,re.I),k+' private data')
        if p.suffix=='.md':
            for dest in re.findall(r'\]\(([^)]+)\)',s):
                if dest.startswith(('http://','https://','#')):continue
                dest=(p.parent/dest.split('#',1)[0]).resolve().relative_to(base).as_posix()
                need(dest in include, k+' dangling link '+dest)
    return sorted(include)

def entry(z,name,data):
    zi=ZipInfo(name,(2026,12,27,0,0,0))
    zi.create_system=3
    zi.external_attr=0o100644<<16
    z.writestr(zi,data,compress_type=ZIP_DEFLATED,compresslevel=9)

def main():
    run('node','tools/theme.cjs')
    names=select()
    files={n:Path(n).read_bytes() for n in names}
    files[manifest]=''.join(sha(b)+'  '+n+'\n' for n,b in files.items()).encode('utf-8')
    expected=sha(files[game])
    with TemporaryDirectory(prefix='rebuild-',dir=base/'checks') as temp:
        dest=Path(temp)/'isolated'
        packed=Path(temp)/out.name
        with ZipFile(packed,'x') as z:
            for n,data in files.items():entry(z,n,data)
        with ZipFile(packed) as z:
            need(z.testzip() is None and z.namelist()==list(files),'zip entries or CRC')
            for n,b in files.items():
                need(z.read(n)==b,n)
                if n!=game: z.extract(n,dest)
        need(not (dest/game).exists(),'HTML already present')
        run('node','tools/build.cjs',root=dest)
        need(sha((dest/game).read_bytes())==expected,'clean rebuild mismatch')
        run('node','tools/blind.cjs',root=dest)
        run('node','tools/theme.cjs',root=dest)
        for n in ('checks/遮词审读.md','checks/theme.json'):
            need(files[n]==(dest/n).read_bytes(),'regeneration mismatch '+n)
        if out.exists():
            need(out.read_bytes()==packed.read_bytes(),'已有不同内容的同名备份。未覆盖。')
        else:
            with packed.open('rb') as src, out.open('xb') as dst: shutil.copyfileobj(src,dst)
        need(out.read_bytes()==packed.read_bytes(),'write mismatch')
        info={'archive':out.name,'sha256':sha(out.read_bytes()),'bytes':out.stat().st_size,
              'files':len(names),'manifest':manifest,'allCompared':True,'isolatedHtml':expected,
              'regenerated':['遮词审读.md','theme.json'],'privateAudioExcluded':True}
        Path('checks/rebuild.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        print(json.dumps(info,ensure_ascii=False))

if __name__=='__main__':main()
