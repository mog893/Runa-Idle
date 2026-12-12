import appearances_pb2 as pb, os, json
from extract import ensure_sheets, get_sprite, sheet_for, BASE
from PIL import Image
app=pb.Appearances(); app.ParseFromString(open(os.path.join(BASE,'appearances.dat'),'rb').read())
OUTFITS={o.id:o for o in app.outfit}
OBJECTS={o.id:o for o in app.object}
EFFECTS={o.id:o for o in app.effect}
names=json.load(open(os.path.join(BASE,'item-names.json')))
def nid(name):
    v=names.get(name); return v[0] if v else None

sprites={}  # key -> PIL image
missing=[]
def sheet_exists(sid):
    s=sheet_for(sid)
    return s and os.path.exists(os.path.join(BASE,'sheets',s['file']))
def collect_ids():
    ids=[]
    def add_outfit(oid):
        o=OUTFITS.get(oid)
        if o:
            for fg in o.frame_group: ids.extend(list(fg.sprite_info.sprite_id))
    # HEROES/CREATURES sao definidos abaixo; collect_ids so e chamado em main()
    for oid,_palette in HEROES.values():
        add_outfit(oid)
    for cands in CREATURES.values():
        for oid,_rot in cands:
            add_outfit(oid)
    for oid in ITEM_IDS.values():
        o=OBJECTS.get(oid)
        if o: ids.extend(list(o.frame_group[0].sprite_info.sprite_id))
    for oid in GROUND_IDS.values():
        for v in oid:
            o=OBJECTS.get(v)
            if o: ids.extend(list(o.frame_group[0].sprite_info.sprite_id))
    for eid in FX:
        e=EFFECTS.get(eid)
        if e: ids.extend(list(e.frame_group[0].sprite_info.sprite_id))
    return ids

ITEM_IDS={
 'gold_coin':3031,'platinum_coin':3035,'crystal_coin':3043,'rune_uh':3160,'rune_sd':3155,
 'sword':3264,'fire_sword':3280,'magic_sword':3288,'war_hammer':3279,'fire_axe':3320,'dagger':7404,
 'bow':3350,'arbalest':5803,'royal_crossbow':8023,'wand_vortex':3074,'wand_inferno':3071,'rod':8082,'spellbook':3059,
 'leather_armor':3361,'plate_armor':3357,'golden_armor':3360,'dragon_scale_mail':3386,'magic_plate_armor':3366,
 'steel_helmet':3351,'crown_helmet':3385,'demon_helmet':3387,'leather_boots':3552,'boots_of_haste':3079,
 'amulet_crystal':3008,'amulet_ruby':3016,'amulet_sapphire':3021,'amulet_demonbone':3019,'amulet_terra':814,
 'ring_life':3052,'ring_energy':3051,'ring_stealth':3049,'ring_might':3048,'ring_sword':3091,
 'wolf_paw':5897,'spider_silk':5879,'demon_horn':5954,'bone':3115,'backpack':2854,'red_backpack':2867,
 'meat':3577,'ham':3582,'health_potion':266,'mana_potion':268,'great_health_potion':239,'scarf':3572,'wooden_shield':3412,
 'gem_green':3038,'gem_red':3039,'gem_blue':3041,'gem_violet':3036,'gem_yellow':3037,'diamond':3028,
 # v2: materiais das hunts 7-10 + itens uteis
 'mat_seda':5879,'mat_escama':5882,'mat_po_vampiro':5905,'mat_chifre':5954,
 'dragon_scale_helmet':3400,'dragon_scale_legs':3363,'vampire_shield':3434,
 'obsidian_lance':3313,'dragon_hammer':3322,
}
for k,n in [('mat_couro','minotaur leather'),('mat_presa','wolf paw'),('mat_glandula','poison gland'),
            ('mat_minerio','iron ore'),('mat_osso','bone'),('mat_cristal','blue crystal shard')]:
    v=nid(n)
    if v: ITEM_IDS[k]=v
    print('material',k,n,v)
GROUND_IDS={
 'grass':[106,4515,293],'dirt':[103,194],'swamp':[4680],'cave':[416],'stone':[436,499],
 'snow':[799,6695],'ice':[800,6595],'wood':[408],
 # v2 (nota: 104 e areia cinzenta, 231 e a areia bege)
 'sand':[104,231],'lava':[727],'marble':[409],'blackmarble':[410],
}
# 1 sangue/impacto, 3 puff, 11 crescente azul, 12 redemoinho ciano, 17 cura verde,
# 37 fogo, 47 veneno verde; v2: 8 holy (aneis amarelos), 54 gelo (nuvem azul-clara),
# 55 terra (vinhas/raizes verdes e marrons), 5 energia (X magenta + anel)
FX=[1,3,11,12,17,37,47,8,54,55,5]

def outfit_sprite(oid,group,dirx,phase,y=0,z=0,layer=0):
    o=OUTFITS[oid]; si=o.frame_group[group].sprite_info
    phases=max(1,len(si.sprite_id)//(si.pattern_width*si.pattern_height*si.pattern_depth*si.layers))
    phase=min(phase,phases-1)
    idx=((phase*si.pattern_depth+z)*si.pattern_height+y)*si.pattern_width+dirx
    idx=idx*si.layers+layer
    sid=list(si.sprite_id)[idx]
    if sid==0 or not sheet_exists(sid): return None
    return get_sprite(sid)

def finish(im,rotate):
    if im is None: return None
    if rotate:
        im=im.rotate(-45,expand=True,resample=Image.BICUBIC)
    bbox=im.getchannel('A').getbbox()
    if bbox: im=im.crop(bbox)
    return im

def colorize(base,mask,palette):
    # palette: dict channel->(r,g,b)  r=head g=primary b=secondary y=detail
    if mask is None: return base
    b=base.convert('RGBA'); m=mask.convert('RGBA')
    bp=b.load(); mp=m.load()
    for yy in range(b.height):
        for xx in range(b.width):
            mr,mg,mb,ma=mp[xx,yy]
            if ma<128: continue
            key=None
            if mr>150 and mg>150 and mb<100: key='y'
            elif mr>150 and mg<100 and mb<100: key='r'
            elif mg>150 and mr<100 and mb<100: key='g'
            elif mb>150 and mr<100 and mg<100: key='b'
            if key and key in palette:
                cr,cg,cb=palette[key]
                r,g,bl,a=bp[xx,yy]
                lum=(r+g+bl)/3
                bp[xx,yy]=(min(255,int(lum*cr/160)),min(255,int(lum*cg/160)),min(255,int(lum*cb/160)),a)
    return b

HEROES={
 'guardiao':(131,{'r':(200,180,160),'g':(70,110,200),'b':(180,190,210),'y':(230,190,60)}),
 'cacador':(129,{'r':(160,110,70),'g':(60,140,70),'b':(120,90,50),'y':(220,200,120)}),
 'arcanista':(130,{'r':(90,60,140),'g':(130,60,200),'b':(200,60,80),'y':(240,210,90)}),
 'xama':(154,{'r':(210,120,50),'g':(40,160,150),'b':(150,100,60),'y':(240,220,160)}),
 # v2: vocacoes do Tibia (chaves novas; as antigas acima ficam por compatibilidade)
 'knight':(131,{'r':(190,200,215),'g':(55,85,155),'b':(145,155,170),'y':(215,50,45)}),
 'paladin':(129,{'r':(215,185,105),'g':(45,140,80),'b':(205,170,70),'y':(250,225,135)}),
 'sorcerer':(130,{'r':(90,40,130),'g':(110,30,140),'b':(220,45,45),'y':(255,95,95)}),
 'druid':(136,{'r':(125,90,55),'g':(30,145,130),'b':(115,85,50),'y':(175,225,185)}),
}
# creature key -> (outfit id, rotate)
CREATURES={
 'mob_javali':[(60,False),(31,False),(21,False),(16,False)],
 'mob_lobo':[(27,False)],
 'mob_sapo':[(222,False)],
 'mob_golem':[(67,True)],
 'mob_esqueleto':[(33,True)],
 'mob_yeti':[(110,False)],
 'boss_1':[(2,True)],
 'boss_2':[(38,False)],
 'boss_3':[(121,False)],
 'boss_4':[(55,False)],
 'boss_5':[(99,True)],
 'boss_6':[(561,False),(261,True),(199,False)],
 'daily_1':[(39,False)],
 'daily_2':[(35,False)],
 'daily_3':[(68,True)],
 # v2: hunts 7-10. Notas de folhas faltantes no Drive do dono:
 # - outfit 34 (dragon): folha do idle + walk 0-1 nao existe no Drive; as fases
 #   faltantes sao preenchidas com a fase de walk disponivel mais proxima (ver main).
 # - outfit 248 (frost dragon): NENHUMA folha no Drive; cai pro dragon 34 com
 #   tint de gelo (TINTS abaixo). Se a folha do 248 aparecer, ele e usado direto.
 'mob_aranha_cristal':[(263,False)],
 'mob_dragao':[(34,False)],
 'mob_vampiro':[(68,True)],
 'mob_demonio':[(35,False)],
 'boss_7':[(199,False)],
 'boss_8':[(39,False)],
 'boss_9':[(99,True)],
 'boss_10':[(248,False),(34,False)],
}
# tint por luminancia (sombra azul -> branco gelo), aplicado apos o finish
TINTS={'boss_10':((35,70,140),(235,248,255))}

def tint(im,shadow,highlight):
    im=im.convert('RGBA'); px=im.load()
    for yy in range(im.height):
        for xx in range(im.width):
            r,g,b,a=px[xx,yy]
            if a==0: continue
            lum=(r+g+b)/765.0
            px[xx,yy]=tuple(int(shadow[i]+(highlight[i]-shadow[i])*lum) for i in range(3))+(a,)
    return im
DIRS={'e':1,'s':2,'w':3}

def main():
    ensure_sheets(collect_ids())
    # heroes
    for voc,(oid,palette) in HEROES.items():
        for dname,dx in DIRS.items():
            for phase in range(9):  # 0 idle, 1-8 walk
                group=0 if phase==0 else 1
                ph=0 if phase==0 else phase-1
                base=outfit_sprite(oid,group,dx,ph)
                mask=outfit_sprite(oid,group,dx,ph,layer=1)
                if base is None: missing.append(f'hero_{voc}_{dname}_{phase}'); continue
                im=finish(colorize(base,mask,palette),True)
                if im: sprites[f'hero_{voc}_{dname}_{phase}']=im
            for addon in (1,2):
                base=outfit_sprite(oid,0,dx,0,y=addon)
                mask=outfit_sprite(oid,0,dx,0,y=addon,layer=1)
                if base is None: continue
                im=finish(colorize(base,mask,palette),True)
                if im and im.width>4: sprites[f'hero_{voc}_addon{addon}_{dname}']=im
    # creatures
    def creature_sprite(oid,dx,phase):
        # fase 0 = idle (grupo 0), 1-8 = walk (grupo 1). Se a folha da fase nao
        # existir no Drive, usa a fase de walk disponivel mais proxima na mesma
        # direcao (ex.: dragon 34 sem idle/walk 0-1) em vez de deixar buraco.
        order=[phase]+sorted((p for p in range(9) if p!=phase),key=lambda p:(abs(p-phase),p))
        for p in order:
            group=0 if p==0 else 1
            ph=0 if p==0 else p-1
            im=outfit_sprite(oid,group,dx,ph)
            if im is not None:
                return im,p
        return None,None
    for key,cands in CREATURES.items():
        chosen=None
        for oid,rot in cands:
            if any(creature_sprite(oid,dx,0)[0] is not None for dx in DIRS.values()):
                chosen=(oid,rot); break
        if not chosen:
            missing.append(key+' (nenhum candidato)'); continue
        oid,rot=chosen
        print(key,'outfit',oid,'rotate',rot)
        filled=[]
        for dname,dx in DIRS.items():
            for phase in range(9):
                raw,used=creature_sprite(oid,dx,phase)
                im=finish(raw,rot)
                if im:
                    if key in TINTS: im=tint(im,*TINTS[key])
                    sprites[f'{key}_{dname}_{phase}']=im
                    if used!=phase: filled.append(f'{dname}_{phase}<-{used}')
                else: missing.append(f'{key}_{dname}_{phase}')
        if filled: print(' ',key,'fases preenchidas:',filled)
    # items
    for key,oid in ITEM_IDS.items():
        o=OBJECTS.get(oid)
        if not o: missing.append('item_'+key); continue
        sid=list(o.frame_group[0].sprite_info.sprite_id)[0]
        if sid and sheet_exists(sid):
            sprites['item_'+key]=finish(get_sprite(sid),False)
        else: missing.append('item_'+key)
    # grounds (keep full 32x32 tile, no trim)
    for key,variants in GROUND_IDS.items():
        for vi,oid in enumerate(variants):
            o=OBJECTS.get(oid)
            if not o: continue
            sid=list(o.frame_group[0].sprite_info.sprite_id)[0]
            if sid and sheet_exists(sid):
                sprites[f'ground_{key}_{vi}']=get_sprite(sid)
    # effects
    for eid in FX:
        e=EFFECTS.get(eid)
        if not e: continue
        si=e.frame_group[0].sprite_info
        for ph,sid in enumerate(si.sprite_id):
            if sid and sheet_exists(sid):
                im=finish(get_sprite(sid),False)
                if im: sprites[f'fx_{eid}_{ph}']=im
    # pack atlas (shelf)
    items=sorted(sprites.items(),key=lambda kv:-kv[1].height)
    W=1024; x=y=0; shelf_h=0; manifest={}
    placements=[]
    for key,im in items:
        if x+im.width>W:
            x=0; y+=shelf_h+1; shelf_h=0
        placements.append((key,im,x,y))
        manifest[key]=[x,y,im.width,im.height]
        x+=im.width+1; shelf_h=max(shelf_h,im.height)
    H=y+shelf_h+1
    atlas=Image.new('RGBA',(W,H),(0,0,0,0))
    for key,im,px,py in placements:
        atlas.alpha_composite(im,(px,py))
    outdir=os.path.join(BASE,'..','game','public','assets')
    os.makedirs(outdir,exist_ok=True)
    # quantiza (paleta + transparencia) mirando <= ~480 KB; reduz cores se passar
    import io
    chosen=None
    for colors in (256,192,128):
        q=atlas.quantize(colors=colors,method=Image.FASTOCTREE,dither=Image.NONE)
        buf=io.BytesIO(); q.save(buf,format='PNG',optimize=True)
        print(f'quantize {colors} cores: {buf.tell()} bytes')
        chosen=buf.getvalue()
        if buf.tell()<=480_000: break
    open(os.path.join(outdir,'atlas.png'),'wb').write(chosen)
    json.dump(manifest,open(os.path.join(outdir,'atlas.json'),'w'))
    print(f'atlas {W}x{H}, {len(manifest)} sprites, atlas.png {len(chosen)} bytes, missing={missing}')
    # contact sheet: heroes south idle, creatures/bosses west idle, grounds, fx v2, itens v2
    from PIL import ImageDraw
    keys=([f'hero_{v}_s_0' for v in HEROES]+[f'{k}_w_0' for k in CREATURES]
          +[f'ground_{g}_{i}' for g in ('sand','lava','marble','blackmarble') for i in range(2)]
          +[f'fx_{e}_{p}' for e in (8,54,55,5) for p in (2,4)]
          +['item_mat_seda','item_mat_escama','item_mat_po_vampiro','item_mat_chifre',
            'item_dragon_scale_helmet','item_dragon_scale_legs','item_vampire_shield',
            'item_obsidian_lance','item_dragon_hammer'])
    cols=8; cell=96; rows=(len(keys)+cols-1)//cols
    cs=Image.new('RGBA',(cols*cell,rows*cell),(35,35,45,255)); d=ImageDraw.Draw(cs)
    for n,k in enumerate(keys):
        im=sprites.get(k)
        x,y=(n%cols)*cell,(n//cols)*cell
        d.rectangle([x,y,x+cell-1,y+cell-1],outline=(90,90,110,255))
        d.text((x+3,y+2),k,fill=(255,255,120,255))
        if im:
            cs.alpha_composite(im,(x+(cell-im.width)//2,y+14+(cell-14-im.height)//2))
        else:
            d.text((x+10,y+45),'MISS',fill=(255,80,80,255))
        print(n,k,im.size if im else None)
    cs.resize((cols*cell*2,rows*cell*2),Image.NEAREST).save('/tmp/atlas-contact.png')
if __name__=='__main__':
    main()
