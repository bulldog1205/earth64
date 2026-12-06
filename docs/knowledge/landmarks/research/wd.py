import json,urllib.request,urllib.error,urllib.parse,time,sys
UA={'User-Agent':'earth64-landmark-research/0.1 (research script)'}
rows=[l.rstrip('\n').split('\t') for l in open('cand.tsv')]
def get(url):
    for a in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=60))
        except urllib.error.HTTPError as e:
            if e.code==429: time.sleep(20*(a+1)); continue
            raise
qids={}
for i in range(0,len(rows),50):
    chunk=rows[i:i+50]
    q=urllib.parse.urlencode({'action':'query','titles':'|'.join(r[1] for r in chunk),'redirects':1,'prop':'pageprops','ppprop':'wikibase_item','format':'json'})
    d=get('https://en.wikipedia.org/w/api.php?'+q)['query']
    m={}
    for n in d.get('normalized',[]): m[n['from']]=n['to']
    rd={x['from']:x['to'] for x in d.get('redirects',[])}
    pages={p['title']:p for p in d['pages'].values()}
    for r in chunk:
        t=m.get(r[1],r[1]); t=rd.get(t,t)
        p=pages.get(t)
        if not p or 'pageprops' not in p: print('MISS',r,file=sys.stderr); continue
        qids[r[0]]=(t,p['pageprops']['wikibase_item'],int(r[2]))
    time.sleep(1)
out={}
ids=list(qids.items())
for i in range(0,len(ids),50):
    chunk=ids[i:i+50]
    q=urllib.parse.urlencode({'action':'wbgetentities','ids':'|'.join(v[1] for k,v in chunk),'props':'claims|labels|sitelinks','format':'json'})
    d=get('https://www.wikidata.org/w/api.php?'+q)['entities']
    for k,(t,qid,tier) in chunk:
        e=d[qid]
        out[k]={'title':t,'qid':qid,'tier':tier,'claims':e.get('claims',{}),'labels':{a:b['value'] for a,b in e.get('labels',{}).items()},'nsite':len(e.get('sitelinks',{}))}
    time.sleep(1)
json.dump(out,open('wd_raw.json','w'))
print(len(out))
