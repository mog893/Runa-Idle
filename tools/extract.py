import json, lzma, io, os, subprocess, concurrent.futures
from PIL import Image
BASE=os.path.dirname(os.path.abspath(__file__))
SHEETS=sorted(json.load(open(os.path.join(BASE,'sprite-sheets.json'))),key=lambda s:s['firstspriteid'])
CLI="/opt/hatch/bin/hatch_gws_cli"
CELL={0:(32,32,12),1:(32,64,12),2:(64,32,6),3:(64,64,6)}
_sheet_cache={}
def sheet_for(sid):
    lo,hi=0,len(SHEETS)-1
    while lo<=hi:
        mid=(lo+hi)//2; s=SHEETS[mid]
        if sid<s['firstspriteid']: hi=mid-1
        elif sid>s['lastspriteid']: lo=mid+1
        else: return s
    return None
def _dl_one(name):
    dest=os.path.join(BASE,'sheets',name)
    if os.path.exists(dest) and os.path.getsize(dest)>0: return name
    params=json.dumps({"pageSize":5,"q":f"name = '{name}' and trashed=false","fields":"files(id,name)"})
    out=subprocess.run([CLI,"drive","files","list","--params",params],capture_output=True,text=True)
    files=json.loads(out.stdout).get('files',[])
    if not files: print('MISSING SHEET',name); return name
    fid=files[0]['id']
    subprocess.run([CLI,"drive","files","get","--params",json.dumps({"fileId":fid,"alt":"media"}),"--output",dest],capture_output=True,text=True)
    return name
def ensure_sheets(sprite_ids):
    os.makedirs(os.path.join(BASE,'sheets'),exist_ok=True)
    names=sorted({sheet_for(s)['file'] for s in sprite_ids if s>0})
    missing=[n for n in names if not (os.path.exists(os.path.join(BASE,'sheets',n)) and os.path.getsize(os.path.join(BASE,'sheets',n))>0)]
    # also reuse sheets already in BASE root
    for n in list(missing):
        if os.path.exists(os.path.join(BASE,n)):
            os.rename(os.path.join(BASE,n),os.path.join(BASE,'sheets',n)); missing.remove(n)
    if missing:
        print(f'downloading {len(missing)} sheets...')
        with concurrent.futures.ThreadPoolExecutor(8) as ex:
            list(ex.map(_dl_one,missing))
    return names
def load_sheet(name):
    if name not in _sheet_cache:
        data=open(os.path.join(BASE,'sheets',name),'rb').read()
        d=lzma.LZMADecompressor(format=lzma.FORMAT_RAW,filters=[{'id':lzma.FILTER_LZMA1,'dict_size':1<<23,'lc':3,'lp':0,'pb':2}])
        raw=d.decompress(data[45:])
        im=Image.open(io.BytesIO(raw)).convert('RGBA')
        # magenta transparency if alpha is opaque everywhere
        if im.getchannel('A').getextrema()[0]==255:
            px=im.load()
            for y in range(im.height):
                for x in range(im.width):
                    r,g,b,a=px[x,y]
                    if r==255 and g==0 and b==255: px[x,y]=(0,0,0,0)
        _sheet_cache[name]=im
    return _sheet_cache[name]
def get_sprite(sid):
    s=sheet_for(sid); w,h,cols=CELL[s['spritetype']]
    im=load_sheet(s['file'])
    idx=sid-s['firstspriteid']; x=(idx%cols)*w; y=(idx//cols)*h
    return im.crop((x,y,x+w,y+h))
