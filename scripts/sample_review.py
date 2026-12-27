"""Draw a reproducible random 20% sample and line up each obituary sentence with its closest source sentences for manual fact-checking."""
import json,random,re,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from check import norm
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=json.load(open(os.path.join(ROOT,'data/exhibits.json')))['exhibits']
W=json.load(open(os.path.join(ROOT,'research/wiki.json'))); X=json.load(open(os.path.join(ROOT,'research/ext/sources.json')))
byurl={v['url']:v for v in W.values() if 'url' in v}
random.seed(20261227); S=random.sample(D,k=round(len(D)*0.2))
STOP=set('the a an and of to in it its was were for on by with as that this from at after be had has which or is'.split())
def toks(s): return set(w for w in re.findall(r"[a-z0-9$.,]+",s.lower().replace(',','')) if w not in STOP)
for e in S:
    T=' '.join([byurl[s['url']]['text'] if s['url'] in byurl else X.get(s['url'],{}).get('text','') for s in e['sources']])
    ss=[x.strip() for x in re.split(r'(?<=[.!?])\s+|\n+',norm(T)) if len(x.strip())>20]
    print(f"\n### {e['name']} ({e['born']}-{e['died']}) causes={e['causes']} funding={e['funding']['amount'] if e['funding'] else None}")
    for sent in re.split(r'(?<=[.;])\s+',e['obituary']):
        t=toks(sent); best=sorted(ss,key=lambda x:-len(t&toks(x)))[:2]
        print('  OBIT:',sent); [print('     SRC:',b[:230]) for b in best]
print('\nSAMPLE:',', '.join(e['name'] for e in S))
