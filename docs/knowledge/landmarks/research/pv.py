import json,urllib.request,urllib.parse,time
UA={'User-Agent':'earth64-landmark-research/0.1 (research script)'}
d=json.load(open('wd_raw.json'))
pv={}
for k,e in d.items():
    t=urllib.parse.quote(e['title'].replace(' ','_'),safe='')
    u=f'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/{t}/monthly/20250101/20251231'
    for a in range(5):
        try:
            j=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
            pv[k]=sum(x['views'] for x in j['items']); break
        except Exception as ex:
            pv[k]=None; print(k,ex); time.sleep(10*(a+1))
    time.sleep(0.3)
json.dump(pv,open('pv.json','w'))
for k,v in sorted(pv.items(),key=lambda x:-(x[1] or 0)): print(f'{v:>9} {d[k]["nsite"]:>4} {d[k]["tier"]} {k}')
