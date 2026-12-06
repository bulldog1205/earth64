import json,math,os
d=json.load(open('wd_raw.json'))
pv=json.load(open('pv.json')) if os.path.exists('pv.json') else {}
def vals(c,p):
    out=[]
    for s in c.get(p,[]):
        dv=s['mainsnak'].get('datavalue')
        if not dv: continue
        v=dv['value']
        if isinstance(v,dict) and 'amount' in v:
            a=float(v['amount']); u=v.get('unit','').split('/')[-1]
            if u=='Q3710': a*=0.3048
            elif u=='Q11573' or u=='1': pass
            elif u=='Q828224': a*=1000
            else: continue
            out.append(round(a,2))
        elif isinstance(v,dict) and 'latitude' in v: out.append((v['latitude'],v['longitude']))
        elif isinstance(v,dict) and 'id' in v: out.append(v['id'])
        else: out.append(v)
    return out
def hull(pts):
    pts=sorted(set(pts))
    if len(pts)<3: return pts
    def cr(o,a,b): return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    lo=[];up=[]
    for p in pts:
        while len(lo)>=2 and cr(lo[-2],lo[-1],p)<=0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up)>=2 and cr(up[-2],up[-1],p)<=0: up.pop()
        up.append(p)
    return lo[:-1]+up[:-1]
def mar(pts):
    h=hull(pts); best=None
    for i in range(len(h)):
        a=h[i];b=h[(i+1)%len(h)]
        ang=math.atan2(b[1]-a[1],b[0]-a[0]); c,s=math.cos(ang),math.sin(ang)
        xs=[p[0]*c+p[1]*s for p in h]; ys=[-p[0]*s+p[1]*c for p in h]
        w=max(xs)-min(xs); l=max(ys)-min(ys)
        if best is None or w*l<best[0]: best=(w*l,w,l,ang)
    if not best: return None
    _,w,l,ang=best
    # long axis angle in x(east)/y(north) plane
    if l>w: ang+=math.pi/2; w,l=l,w
    bearing=(90-math.degrees(ang))%180
    return round(w,1),round(l,1),round(bearing,1)
RG={}
import glob as _g
for f in _g.glob('rel/*.json'):
    for x in json.load(open(f))['elements']: RG[x['id']]=x
out={}
for k,e in d.items():
    c=e['claims']; r={'qid':e['qid'],'title':e['title'],'tier0':e['tier'],'sitelinks':e['nsite'],'pv2025':pv.get(k)}
    co=vals(c,'P625'); r['wd_coord']=co[0] if co else None
    r['wd_height']=vals(c,'P2048'); r['wd_width']=vals(c,'P2049'); r['wd_length']=vals(c,'P2043')
    r['commons']=(vals(c,'P373') or [None])[0]; r['country_q']=(vals(c,'P17') or [None])[0]
    r['inception']=[str(x.get('time',''))[1:5] if isinstance(x,dict) else x for x in vals(c,'P571')][:1]
    r['labels']=e['labels']
    fn=f'osm/{k}.json'
    if os.path.exists(fn):
        j=json.load(open(fn)); seen=set(); main=[]
        for x in j['elements']:
            if x['tags'].get('wikidata')==e['qid'] and (x['type'],x['id']) not in seen:
                seen.add((x['type'],x['id'])); main.append(x)
        parts=[x for x in j['elements'] if x['tags'].get('building:part','no')!='no' and x['tags'].get('wikidata')!=e['qid']]
        ms=[]
        for x in main:
            t=x['tags']; pts=[]
            if x['type']=='way' and 'geometry' in x: pts=[(g['lon'],g['lat']) for g in x['geometry']]
            if x['type']=='relation':
                for m in RG.get(x['id'],x).get('members',[]):
                    if m.get('role') in ('outer','','outline') and m.get('type')=='way' and 'geometry' in m: pts+= [(g['lon'],g['lat']) for g in m['geometry'] if g]
            if x['type']=='node': pts=[(x['lon'],x['lat'])]
            info={'type':x['type'],'id':x['id'],'tags':{kk:vv for kk,vv in t.items() if not kk.startswith(('name:','alt_name','old_name','official_name:','source','ref:','addr:','wheelchair','opening','website','contact','phone','fee','check_date','panoramax','image','short_name','int_name','wikimedia','mhs','tourism:visitors','operator','email','payment','description'))}}
            if pts:
                lat0=sum(p[1] for p in pts)/len(pts); lon0=sum(p[0] for p in pts)/len(pts)
                kx=111320*math.cos(math.radians(lat0)); ky=110540
                info['center']=[round(lat0,6),round(lon0,6)]
                if len(pts)>2:
                    m=mar([((p[0]-lon0)*kx,(p[1]-lat0)*ky) for p in pts])
                    if m: info['mar_len_w_bearing']=m
                info['npts']=len(pts)
            ms.append(info)
        r['osm_main']=ms
        hs=[]
        for p in parts:
            try: hs.append(float(p['tags'].get('height','').split()[0]))
            except: pass
        r['parts_250m']={'n':len(parts),'with_height':len(hs),'max_h':max(hs) if hs else None,'colours':sorted({p['tags'].get('building:colour') for p in parts if p['tags'].get('building:colour')})[:8]}
    out[k]=r
json.dump(out,open('auto.json','w'),ensure_ascii=False,indent=1)
print(len(out))
