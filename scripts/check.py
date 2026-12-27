"""Verify every exhibit's founding/closing years and funding quote against saved source text.
Sources: research/wiki.json (Wikipedia extracts pinned by revid) and research/ext/sources.json (verbatim excerpts of fetched pages)."""
import json, re, sys, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT,'scripts'))
import importlib; S=importlib.import_module('exhibits_src')
W=json.load(open(os.path.join(ROOT,'research/wiki.json')))
X=json.load(open(os.path.join(ROOT,'research/ext/sources.json')))
def norm(s):
    s=s.replace('\u2019',"'").replace('\u2018',"'").replace('\u201c','"').replace('\u201d','"').replace('\u2013','-').replace('\u2014','-').replace('\xa0',' ')
    return re.sub(r'\s+',' ',s)
FOUND=r'went online|operated|found|establish|launch|start|creat|incorporat|form|began|spun|spin|open|announc|introduc|debut|release|unveil'
DEAD=r'no longer|operated|purchas|shut|clos|bankrupt|ceas|liquidat|discontinu|dissol|administration|insolv|wound|wind|acquir|defunct|disband|fold|end|terminat|collaps|suspend|stop|receiver|chapter|sold|halt|retir|offline|delist|abandon|last|final|merg|bought|cancel|scrap|kill|dead|died|ended'
def sents(t): return re.split(r'(?<=[.!?])\s+|\n+',t)
def texts(e):
    out=[]
    if e['key'] and e['key'] in W and 'text' in W[e['key']]: out.append(norm(W[e['key']]['text']))
    for title,url in e['extra_sources']:
        if url in X: out.append(norm(X[url]['text']))
    return out
def amount_in_quote(q):
    q=norm(q); m=re.findall(r'(?:US)?[$£€¥]\s?([\d.,]+)\s*(billion|million|bn|b|m)?\b',q,re.I)
    vals=[]
    for n,u in m:
        try: v=float(n.replace(',',''))
        except: continue
        u=(u or '').lower(); v*= 1e9 if u in('billion','bn','b') else 1e6 if u in('million','m') else 1
        vals.append(v)
    return vals
def check(E):
    issues={}
    for e in E:
        p=[]; T=texts(e)
        if not T: p.append('NO SOURCE TEXT'); issues[e['name']]=p; continue
        full=' '.join(T)
        if e['funding']:
            amt,cur,q,note=e['funding']
            if norm(q) not in full: p.append('QUOTE NOT FOUND: '+q)
            vals=amount_in_quote(q)
            if not any(abs(v-amt)/amt<0.01 for v in vals): p.append(f'AMOUNT {amt} not in quote {vals}')
        ss=[s for t in T for s in sents(t)]
        fy=str(e['founded']); dy=str(e['died'])
        if not any(fy in s and re.search(FOUND,s,re.I) for s in ss):
            p.append(f'FOUNDED {fy} not tied to founding wording' + ('' if fy in full else ' (year absent entirely)'))
        pubok=any(X[u].get('published')==dy and re.search(DEAD,X[u]['text'],re.I) for _,u in e['extra_sources'] if u in X)
        if not pubok and not any(dy in s and re.search(DEAD,s,re.I) for s in ss):
            p.append(f'DIED {dy} not tied to closure wording' + ('' if dy in full else ' (year absent entirely)'))
        if e['died']<e['founded']: p.append('died before founded')
        if p: issues[e['name']]=p
    return issues
if __name__=='__main__':
    I=check(S.E)
    for k,v in I.items(): print(k); [print('   ',x) for x in v]
    print(f'{len(S.E)} exhibits, {len(I)} with issues')
