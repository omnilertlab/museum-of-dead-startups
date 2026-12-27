"""Flag numbers, years, money and proper nouns in obituaries that do not appear in the exhibit's source text."""
import json,re,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from check import texts, norm
import exhibits_src as S
STOP=set('A An The It Its In On At By For Of And But After Before Despite When While Once Reports Backed Founded Users Investors Customers Its'.split())
def tokens(o):
    o=norm(o)
    nums=re.findall(r'\$?\d[\d,.]*\s*(?:billion|million|%|percent)?',o)
    props=re.findall(r"\b[A-Z][a-zA-Z0-9&'\-\.]+(?:\s+[A-Z][a-zA-Z0-9&'\-\.]+)*",o)
    return [n.strip().rstrip('.,') for n in nums if n.strip().rstrip('.,')], [p for p in props if p.split()[0] not in STOP]
def scan(E):
    out={}
    for e in E:
        T=' '.join(texts(e)); 
        if not T: continue
        nums,props=tokens(e['obituary'])
        miss=[n for n in nums if n.replace('$','') not in T]
        missp=[p for p in props if p not in T and p.rstrip('.') not in T and p!=e['name']]
        if miss or missp: out[e['name']]=(miss,missp)
    return out
if __name__=='__main__':
    for k,(a,b) in scan(S.E).items(): print(k,'| nums:',a,'| names:',b)
