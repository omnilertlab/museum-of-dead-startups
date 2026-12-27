"""Flag obituary clauses whose content words are poorly covered by the exhibit's sources (for manual review)."""
import json,re,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from check import norm
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=json.load(open(os.path.join(ROOT,'data/exhibits.json')))['exhibits']
W=json.load(open(os.path.join(ROOT,'research/wiki.json'))); X=json.load(open(os.path.join(ROOT,'research/ext/sources.json')))
byurl={v['url']:v for v in W.values() if 'url' in v}
STOP=set('the a an and of to in it its was were for on by with as that this from at after be had has which or is but into than then their them they when while until later itself one first more most over under about also who whose what can could would only all any some such so not no other others before during where there these those out up down off via made make became been being have per each across'.split())
def toks(s): return [w for w in re.findall(r"[a-z0-9$€£%]+",s.lower()) if w not in STOP and len(w)>2]
thr=float(sys.argv[1]) if len(sys.argv)>1 else 0.6
skip=set(sys.argv[2].split(',')) if len(sys.argv)>2 else set()
n=0
for e in D:
    if e['name'] in skip: continue
    T=norm(' '.join([byurl[s['url']]['text'] if s['url'] in byurl else X.get(s['url'],{}).get('text','') for s in e['sources']])).lower()
    TT=set(toks(T))
    for cl in re.split(r'(?<=[.;])\s+',e['obituary']):
        t=toks(cl)
        if not t: continue
        miss=[w for w in t if w not in TT and w.rstrip('s') not in TT and w+'s' not in TT]
        cov=1-len(miss)/len(t)
        if cov<thr or len(miss)>=3:
            n+=1; print(f"{e['name']} | {cov:.2f} | {cl} | MISSING: {' '.join(miss)}")
print('flagged',n)
