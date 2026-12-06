import json,urllib.request,urllib.parse,urllib.error,time,sys,os
UA={'User-Agent':'earth64-landmark-research/0.1 (research script)'}
d=json.load(open('wd_raw.json'))
os.makedirs('osm',exist_ok=True)
def coord(e):
    for s in e['claims'].get('P625',[]):
        v=s['mainsnak'].get('datavalue',{}).get('value')
        if v: return v['latitude'],v['longitude']
only=sys.argv[1:]
for k,e in d.items():
    if only and k not in only: continue
    fn=f'osm/{k}.json'
    if os.path.exists(fn) and not only: continue
    c=coord(e)
    if not c: print('nocoord',k); continue
    lat,lon=c
    q=f'''[out:json][timeout:120];
nwr({lat-0.03},{lon-0.04},{lat+0.03},{lon+0.04})["wikidata"="{e['qid']}"];
out tags geom;
way["building:part"](around:250,{lat},{lon});
out tags center;'''
    for a in range(5):
        try:
            r=urllib.request.urlopen(urllib.request.Request('https://maps.mail.ru/osm/tools/overpass/api/interpreter',data=urllib.parse.urlencode({'data':q}).encode(),headers=UA),timeout=180)
            open(fn,'wb').write(r.read()); break
        except Exception as ex:
            print(k,'err',ex,file=sys.stderr); time.sleep(15*(a+1))
    j=json.load(open(fn)) if os.path.exists(fn) else {'elements':[]}
    main=[x for x in j['elements'] if x['tags'].get('wikidata')==e['qid']]
    parts=[x for x in j['elements'] if x['tags'].get('building:part','no')!='no']
    print(k,[(x['type'],x['id']) for x in main][:4],'parts',len(parts),flush=True)
    time.sleep(3)
