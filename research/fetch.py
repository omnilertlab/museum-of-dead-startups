import json,urllib.request,urllib.parse,time,re,sys
UA={"User-Agent":"MuseumOfDeadStartups/1.0 (omnilertlab@gmail.com)"}
titles=[l.strip() for l in open('titles.txt') if l.strip()]
out={}
for i in range(0,len(titles),1):
    t=titles[i]
    q=urllib.parse.urlencode({"action":"query","prop":"extracts|revisions|info","explaintext":1,"rvprop":"ids","inprop":"url","titles":t,"redirects":1,"format":"json"})
    try:
        d=json.load(urllib.request.urlopen(urllib.request.Request("https://en.wikipedia.org/w/api.php?"+q,headers=UA),timeout=30))
        p=list(d["query"]["pages"].values())[0]
        if "missing" in p: out[t]={"missing":True}; continue
        out[t]={"title":p["title"],"url":p["fullurl"],"revid":p["revisions"][0]["revid"],"text":p.get("extract","")}
    except Exception as e:
        out[t]={"error":str(e)}
    time.sleep(0.15)
json.dump(out,open('wiki.json','w'))
print(sum(1 for v in out.values() if 'text' in v), [k for k,v in out.items() if 'text' not in v])
