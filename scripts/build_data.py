"""Apply source-checked corrections to the draft exhibits and write data/exhibits.json."""
import json, re, os, sys, datetime
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT,'scripts'))
import exhibits_src as S
from check import check, texts, norm
W=json.load(open(os.path.join(ROOT,'research/wiki.json')))
X=json.load(open(os.path.join(ROOT,'research/ext/sources.json')))

DROP={'Pseudo.com','Quirky'}  # closure year / cause of death not supported by the saved source  # closure year not supported by the saved source
SECTOR_MAP={'Food & Agriculture':'Food & Agriculture','Food & Delivery':'Food & Agriculture','Logistics':'Marketplaces & Logistics','Marketplaces & Gig':'Marketplaces & Logistics','Real Estate & Construction':'Marketplaces & Logistics'}
# Corrections. born_basis: 'founded' (source gives founding year) or 'launched' (source only gives launch/first-public year)
THERANOS="A blood-testing company that claimed its compact devices could run many tests from a few drops of blood; those claims were false. The company dissolved in September 2018, and founder Elizabeth Holmes was found guilty on four counts of fraud in January 2022."
O={
 'Fyre (Fyre Media)':dict(name='Fyre Festival',founded=None),
 'Rockmelt':dict(founded=None),
 'Flooz':dict(founded=1999,born_basis='launched'),
 'Brandless':dict(founded=2017,born_basis='launched'),
 'StumbleUpon':dict(founded=2001),
 'Color':dict(founded=2011,born_basis='launched',obituary="A photo-sharing app that grouped pictures by proximity, famous for raising $41 million before it launched in March 2011. Users found it confusing, and it stopped selling the app at the end of 2012."),
 'Mailbox':dict(founded=2013,born_basis='launched',obituary="A swipe-based email app whose February 2013 launch drew a waiting list of over 380,000. Dropbox acquired its maker, Orchestra, in March 2013 and discontinued Mailbox on February 26, 2016."),
 'Jawbone':dict(obituary="Maker of Jambox speakers, Bluetooth headsets and UP fitness trackers. The company was liquidated in July 2017."),
 'Convoy':dict(obituary="A Seattle digital freight brokerage. Its CEO blamed a freight recession and a contraction in the capital markets, which also derailed talks with a likely acquirer; it shut down in late 2023, laying off 533 employees, and Flexport acquired its assets.",extra_sources=[("Trucking Dive: Convoy closes, unable to find buyer (19 Oct 2023)","https://www.truckingdive.com/news/digital-brokerage-convoy-shuttering-operations/697246")]),
 'Katerra':dict(obituary="A construction-technology company that designed buildings with its own software and made components in its own factories. Despite more than $2 billion from SoftBank's Vision Fund, including a bailout in December 2020, it filed for bankruptcy in 2021."),
 'Zymergen':dict(obituary="An Emeryville biotech company that used machine learning to modify microbes that produce chemicals for manufacturing. It could not show that its process was safer and cheaper, as it claimed; shortly after going public in 2021 it was reported to be struggling with manufacturing and revenue, and in July 2022 Ginkgo Bioworks agreed to acquire it for $300 million."),
 'Klout':dict(obituary="A service that scored people's social media influence from 1 to 100. Lithium Technologies acquired it in 2014 and closed it on May 25, 2018, the same day Europe's General Data Protection Regulation came into force."),
 'FTX':dict(obituary="A crypto exchange founded by Sam Bankman-Fried and Gary Wang that was valued at $32 billion and collapsed in November 2022. Bankman-Fried was charged with fraud in December 2022; he was found guilty after a one-month trial and, in March 2024, sentenced to 25 years in prison.",
            extra_sources=[("U.S. Department of Justice: Samuel Bankman-Fried Sentenced to 25 Years (28 Mar 2024)","https://www.justice.gov/archives/opa/pr/samuel-bankman-fried-sentenced-25-years-his-orchestration-multiple-fraudulent-schemes")]),
 'Nikola':dict(obituary="A hydrogen and battery-electric truck maker named after Nikola Tesla. It went public in June 2020, when its market value briefly exceeded Ford's. A federal grand jury indicted founder Trevor Milton on fraud counts in July 2021, and the company filed for Chapter 11 bankruptcy in February 2025. Milton was pardoned in March 2025."),
 'Arrival':dict(obituary="A British electric-van and bus maker that planned low-cost 'microfactories' and listed on Nasdaq in 2021 through a SPAC merger. Production delays mounted; it was delisted in January 2024 and its UK business went into administration in February 2024."),
 'Cruise':dict(obituary="A San Francisco robotaxi company acquired by General Motors in 2016. After an October 2023 incident in which a Cruise car struck and dragged a pedestrian, California suspended its driverless permits; in December 2024 GM stopped funding Cruise."),
 'Humane':dict(obituary="A company founded by two former Apple employees that built the AI Pin, a wearable voice assistant. The device started shipping in April 2024 to poor reviews; in February 2025 HP bought most of the company and the AI Pin was discontinued."),
 'Theranos':dict(obituary=THERANOS),
 'Lily':dict(obituary="An autonomous flying camera that followed users via a wearable tracker. It collected about 60,000 pre-orders and over $34 million in pre-sale revenue, then told customers in January 2017 that the camera could not be produced; it filed for bankruptcy and asked the court to approve refunds of pre-order payments."),
 'Yik Yak':dict(obituary="A location-based anonymous message board for college students that reached a valuation of over $350 million less than a year after launch. In 2015 it tried to curb cyber-bullying, including by making user handles mandatory (later made optional again). In April 2017 it announced it was shutting down due to declining popularity (the brand was relaunched in 2021)."),
 'Bench':dict(obituary="A Vancouver bookkeeping service combining software with in-house bookkeepers for small businesses. In December 2024 it shut down abruptly without advance notice to employees, telling customers the platform would be immediately inaccessible; it was later acquired and resumed operations."),
 'Gowalla':dict(obituary="A location-based check-in app. Facebook acquired it in December 2011 and the service closed in 2012 (it was relaunched in 2023)."),
 'Wonga':dict(obituary="A British payday lender offering short-term, high-cost loans online. Scrutiny from the Financial Conduct Authority, losses from 2015 and a surge of customer compensation claims ended in administration on 30 August 2018."),
 'VanMoof':dict(obituary="A Dutch e-bike maker with flagship stores from Amsterdam to Tokyo. Users reported problems including electrical malfunctions and difficulty getting timely repairs or replacement parts. Its Dutch entities were declared bankrupt in July 2023, and the company was acquired by Lavoie in August 2023."),
 'Doppler Labs':dict(obituary="An audio-tech company that made the Here One wireless smart earbuds. It shut down in 2017, citing problems raising Series C funding, after Apple had removed the headphone jack and launched AirPods."),
 'Boo.com':dict(obituary="A London fashion e-commerce site that launched in autumn 1999 after several publicised delays, with technology for viewing products on 3D models. It spent $135 million of venture capital in 18 months and was placed into receivership in May 2000."),
 'Excite@Home':dict(obituary="A high-speed cable-internet provider that acquired the web portal Excite in 1999 in a $6.7 billion merger. It served 4.1 million subscribers at its peak but filed for bankruptcy in 2001."),
 'Ello':dict(obituary="An ad-free social network that launched in March 2014 with a manifesto setting it apart from Facebook, and drew attention that September when LGBTQ users left Facebook over its real-name policy. It later refocused on art and creative work and was shut down in July 2023."),
 'Essential':dict(obituary="A smartphone company founded by Android co-founder Andy Rubin. Its Essential Phone was sold only in the United States and Canada. The company closed on February 12, 2020, saying there was 'no clear path' to deliver its next handset to customers."),
 'Friendster':dict(causes=['competition','pivot-gone-wrong'],obituary="One of the first mass social networks, founded in 2002. It turned down a $30 million buyout offer from Google in 2003 and was the top social network until around April 2004, when MySpace overtook it in page views. After traffic in America declined, it repositioned as a social gaming site in 2011, with most traffic from Asia, and suspended services in 2015.",lesson="Early leadership in a network business is temporary unless users keep a reason to come back."),
 'A123 Systems':dict(obituary="A maker of lithium iron phosphate batteries that raised US$380 million when it went public on the NASDAQ in 2009. Demand for its batteries fell short of forecasts and it had to replace defective battery packs; it filed for bankruptcy in October 2012 and became part of China's Wanxiang Group."),
 'AppHarvest':dict(founded=2017,obituary="An Appalachian hydroponics and vertical-farming company that went public through a SPAC merger in 2020. It filed for Chapter 11 bankruptcy on July 24, 2023, and its greenhouses were sold off."),
 'Babylon Health':dict(causes=['ran-out-of-cash','product-failure'],obituary="A UK health-service provider that used artificial intelligence and virtual clinical operations and expanded to 17 countries. It went public on the NYSE through a SPAC merger in October 2021 at a $4.2 billion valuation. Its American branch filed for bankruptcy in August 2023 and the British branch called in administrators weeks later, after criticism over unfulfilled promises, governance and a lack of clinically verified outcomes.",lesson="In healthcare, claims about AI need clinical evidence before they need marketing."),
 'Beenz':dict(founded=None,causes=['market-crash','ran-out-of-cash'],obituary="An online currency that users earned for activities such as visiting websites and could spend with participating online merchants. After the dot-com bubble burst it could not go public, further funding did not materialise, and it was sold to Carlson Marketing Group in 2001."),
 'Bowery Farming':dict(causes=['ran-out-of-cash','market-crash'],obituary="The largest vertical-farming operation in the United States, supplying retailers including Whole Foods and Walmart. After layoffs and delayed openings to slow its cash burn, it failed to secure financing or a buyer, and it ceased operations in November 2024.",
   extra_sources=[("PitchBook: Bowery, once valued at $2.3B, shuts down (1 Nov 2024)","https://pitchbook.com/news/articles/bowery-indoor-farming-agtech-company-ceases-operations")]),
 'Builder.ai':dict(obituary="An app-development company that claimed to use AI to massively speed up building apps. After years of allegations that it exaggerated its AI and relied on outsourced human contractors, and that it misreported its financials, it entered insolvency proceedings in 2025 after creditors seized $50 million."),
 'Bulb':dict(obituary="A UK energy supplier that claimed renewable or offset sources and grew to about 5–6% of the UK market while running at a loss. Rising natural gas prices in 2021 caused financial problems; Ofgem placed it into special administration in November 2021, and Octopus Energy acquired it in 2022."),
 'Canoo':dict(obituary="An EV maker whose first prototype, later called the Canoo Lifestyle Vehicle, was shown in 2019 and which went public through a SPAC merger. In 2023 it reported $886,000 in revenue after delivering 22 vehicles, and it filed for Chapter 7 bankruptcy on January 17, 2025."),
 'Coda Automotive':dict(obituary="A Los Angeles electric-car and battery company whose only car was the Coda sedan. After low initial sales it cut 15% of its workforce, and by May 2013 it was seeking bankruptcy protection."),
 'Cuil':dict(obituary="A search engine built largely by former Google employees that launched in July 2008 with an index it said was larger than any other. Press coverage was widely critical of slow responses and irrelevant results, and its servers were shut down on September 17, 2010."),
 'Fab.com':dict(causes=['premature-scaling'],obituary="A design-focused flash-sale site that grew from 175,000 members in June 2011 to over 10 million by December 2012 and was once estimated to be worth over $1 billion. It bought the German flash-sale site Casacanda in 2012, laid off staff in 2013, and its assets were sold to PCH International in March 2015.",lesson="Member growth is not a business. Prove repeat purchases before buying growth abroad."),
 'Google Wave':dict(obituary="A real-time collaboration platform designed to merge email, instant messaging, wikis and social networking. Google announced in August 2010 that it was suspending stand-alone development and handed the project to the Apache Software Foundation."),
 'Google+':dict(obituary="Google's fourth attempt at a social network, launched in June 2011 and tied into Gmail, YouTube and other Google products. Low user engagement and a software flaw that could expose users' personal data led Google to shut the consumer service in 2019."),
 'Greensill Capital':dict(obituary="A supply-chain finance firm founded by Lex Greensill, in which SoftBank's Vision Fund invested $800 million in 2019. Defaults by the GFG Alliance, a large borrower, contributed to its collapse, and it filed for insolvency protection on 8 March 2021."),
 'Hyperloop One':dict(obituary="A company that tried to commercialise the hyperloop concept of pods in low-pressure tubes, carrying its first passengers in a test in November 2020. In February 2022 it laid off about half its staff and shifted from passengers to freight, and it ceased operations on December 31, 2023."),
 'Lilium':dict(obituary="A Munich developer of the Lilium Jet, an electric air taxi whose prototype used 36 electrically powered propellers that tilted for vertical take-off. It forecast large uncovered capital needs before certification, ceased operations in December 2024 after failing to agree a €50 million loan with the Bavarian government, and, after an investor group agreed to buy parts of the business, filed for insolvency again in February 2025."),
 'LivingSocial':dict(obituary="A daily-deals marketplace that had launched deals in 25 cities by July 2010 and grew to nearly 70 million members by 2013. Groupon acquired it in 2016."),
 'Lytro':dict(obituary="Developer of some of the first commercially available light-field cameras. In 2015 it pivoted to Immerge, a high-end camera for capturing virtual-reality environments, and it ceased operations in late March 2018, with many former employees moving to Google."),
 'MoviePass':dict(obituary="A subscription service that, after Helios and Matheson bought it in 2017, cut its price to $9.95 a month for up to one film a day; for each film, the ticket's cost was loaded onto a prepaid debit card for the member to pay the cinema. Its parent company filed for Chapter 7 bankruptcy in January 2020 and ceased operations (co-founder Stacy Spikes later relaunched the brand)."),
 'Orkut':dict(obituary="A Google-run social network named after its creator, one of the most visited websites in India and Brazil in 2008. It competed with Myspace and Facebook, and Google closed it on September 30, 2014."),
 'Pebble':dict(obituary="A pioneering e-paper smartwatch first funded by what was then the most-funded Kickstarter campaign. Later models were described as simple but lacking features of competitors like the Apple Watch; Pebble filed for insolvency in December 2016 and sold most of its assets to Fitbit."),
 'Secret':dict(obituary="An anonymous sharing app for friends, friends-of-friends and the public, launched in 2014. A Brazilian prosecutor sought an injunction against it after user complaints of bullying, a co-founder left in January 2015 over its design direction, and the app and company were shut down on April 29, 2015."),
 'Sidecar':dict(obituary="A San Francisco ridesharing service founded in 2011 that, with Lyft and UberX, was covered by California's new 'transportation network company' rules in 2013. It closed on December 31, 2015, and General Motors acquired its assets in January 2016."),
 'Skully':dict(founded=None,obituary="A motorcycle helmet with a heads-up display and rear-facing camera, backed by the fastest fully funded Indiegogo campaign to date and $11 million of venture capital. Production was badly delayed; insiders estimated only 20 to 100 units had shipped when the company shut down in July 2016."),
 'Synapse':dict(obituary="A banking-as-a-service company backed by Andreessen Horowitz that sat between banks and fintech apps serving about 10 million customers. It filed for bankruptcy in April 2024; the trustee found a shortfall of at least $65 million between its records and the banks', and many end customers lost access to deposits."),
 'Turntable.fm':dict(causes=['regulation'],obituary="A social music site where users took turns as DJs in virtual rooms. Its music licensing limited it to users in the United States, and it shut down in December 2013.",lesson="If licences decide where you can operate, they decide how big you can get."),
 'Vine':dict(obituary="A six-second looping video app bought by Twitter four months after it was founded, for $30 million. It competed with Instagram and Snapchat; Twitter disabled uploads in October 2016 and shut Vine down in January 2017."),
 'Voyager Digital':dict(obituary="A crypto brokerage that collapsed in 2022 after Three Arrows Capital failed to repay loans totalling $666 million. FTX won an auction for the company with a bid of nearly $50 million, but FTX itself filed for bankruptcy that November."),
 'Webvan':dict(obituary="An online grocer that delivered within a 30-minute window of the customer's choosing and served ten US areas at its peak, after placing a $1 billion order with Bechtel to build its warehouses. It filed for bankruptcy in 2001 after three years of operation."),
 'uBiome':dict(obituary="A microbiome-sequencing company that sold gut-health tests. It filed for bankruptcy in 2019 after an FBI raid in an investigation over possible insurance fraud involving Medicare; in 2021 the SEC charged two co-founders with defrauding investors."),
 'Zume':dict(obituary="Founded in 2015 as Zume Pizza, an automated pizza business. In 2020 it shifted to food packaging and delivery logistics, and it shut down in June 2023."),
 'Argo AI':dict(obituary="A Pittsburgh self-driving company backed mostly by Ford and Volkswagen and valued at $7 billion at its peak. After failing to secure further investment, Ford announced in October 2022 that it would be disbanded."),
 'Olive AI':dict(key=None,founded=2013,lesson="Selling a broad automation promise instead of one clearly measured outcome makes renewals hard.",obituary="A Columbus, Ohio healthcare-automation company. In 2021 it raised $400 million at a $4 billion valuation and said its AI was in place at more than 900 hospitals. It sold its last business units to Waystar and Humata Health and shut down in October 2023.",
   extra_sources=[("Becker's Hospital Review: Olive AI to shut down (31 Oct 2023)","https://www.beckershospitalreview.com/capital/healthcare-rcm-unicorn-to-shut-down/"),("Fierce Healthcare: Olive AI sells two key businesses, winds down (31 Oct 2023)","https://www.fiercehealthcare.com/health-tech/once-high-flying-unicorn-olive-ai-sells-two-key-businesses-winds-down-operations")]),
 'Pear Therapeutics':dict(key=None,obituary="A Boston pioneer of prescription digital therapeutics, apps cleared by the FDA for substance use disorder, opioid use disorder and insomnia. Prescriptions grew, but it had less success convincing insurers to cover the products. Its December 2021 SPAC merger raised $175 million, less than half the $400 million expected; it filed for Chapter 11 in April 2023 and its assets were auctioned for $6.05 million.",
   extra_sources=[("Pear Therapeutics Chapter 11 filing: Motion to Approve Bid Procedures (Apr 2023)","https://cases.stretto.com/public/X237/12136/PLEADINGS/1213604072380000000152.pdf"),("MobiHealthNews: Pear Therapeutics assets sold for $6M at auction (19 May 2023)","https://www.mobihealthnews.com/news/pear-therapeutics-assets-sold-6m-auction-after-bankruptcy"),("MedCity News: Pear Therapeutics files for bankruptcy (10 Apr 2023)","https://medcitynews.com/2023/04/pear-therapeutics-files-for-bankruptcy-and-plans-for-asset-auction-in-may/")]),
 'Fast':dict(key=None,obituary="A San Francisco one-click checkout startup founded by Domm Holland and Allison Barr Allen and backed by Stripe. It grew to nearly 400 employees, but reports said 2021 revenue was about $600,000 while it burned about $10 million a month; it shut down in April 2022.",
   extra_sources=[("PR Newswire: Fast announces $102M Series B (26 Jan 2021)","https://www.prnewswire.com/news-releases/fast-announces-102-million-in-series-b-funding-fueling-rapid-adoption-of-one-click-checkout-across-the-internet-301215036.html"),("Payments Dive: Checkout startup Fast seeks buyer (5 Apr 2022)","https://www.paymentsdive.com/news/checkout-startup-fast-seeks-buyer-report/621450/"),("NPR: Fast, the checkout startup, shuts down (5 Apr 2022)","https://www.npr.org/2022/04/05/1091077398/checkout-startup-fast-is-shutting-down-after-burning-through-investors-money")]),
 'IRL':dict(key=None,funding=(170000000,'USD','raised about $170 million from investors','Series C (2021)'),
   obituary="A group-messaging and events app that raised a SoftBank-led $170 million round at a $1.17 billion valuation in 2021. A board investigation found 95% of its users were 'automated or from bots', and it shut down in June 2023. In July 2024 the SEC charged its founder with fraud; those are allegations, not a conviction.",
   extra_sources=[("TechCrunch: IRL to shut down after admitting 95% of its users were fake (26 Jun 2023)","https://techcrunch.com/2023/06/26/irl-shut-down-fake-users/"),("SEC press release 2024-92 (31 Jul 2024)","https://www.sec.gov/newsroom/press-releases/2024-92"),("Delaware Court of Chancery opinion, Shafi v. Get Together (2025)","https://courts.delaware.gov/Opinions/Download.aspx?id=376110")]),
}
CAUSES={
 'ran-out-of-cash':'Ran out of cash','unit-economics':'Broken unit economics','competition':'Outcompeted','no-market-need':'No market need',
 'acquired-and-shut':'Acquired, then shut down','product-failure':'Product failure','premature-scaling':'Premature scaling','fraud':'Fraud & misconduct',
 'market-crash':'Market crash','regulation':'Regulation & legal','pivot-gone-wrong':'Pivot gone wrong','founder-conflict':'Founder conflict'}
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower().replace('+',' plus')).strip('-')
def main():
    E=[]
    for e in S.E:
        if e['name'] in DROP: continue
        e=dict(e); e.setdefault('born_basis','founded')
        e.update(O.get(e['name'],{}))
        e['category']=SECTOR_MAP.get(e['category'],e['category'])
        E.append(e)
    # founded=None entries: check only closure; temporarily mark
    issues=check([dict(x,founded=x['founded'] or x['died']) for x in E])
    for n,p in list(issues.items()):
        e=next(x for x in E if x['name']==n)
        p=[i for i in p if not (e['founded'] is None and i.startswith('FOUNDED'))]
        if p: issues[n]=p
        else: del issues[n]
    return E,issues
FX={'USD':1.0,'GBP':1.27,'EUR':1.08}  # used only to rank 'most money burned'; original currency is always shown
def export(E):
    out=[]
    for e in E:
        srcs=[]
        if e['key'] and e['key'] in W:
            w=W[e['key']]
            srcs.append(dict(title=f"Wikipedia: {w['title']}",url=w['url'],permalink=f"https://en.wikipedia.org/w/index.php?oldid={w['revid']}",kind='wikipedia'))
        for t,u in e['extra_sources']: srcs.append(dict(title=t,url=u,kind='press'))
        f=None
        if e['funding']:
            amt,cur,q,note=e['funding']
            # find which source holds the quote
            qs=None
            for s_ in srcs:
                txt=W[e['key']]['text'] if s_['kind']=='wikipedia' else X.get(s_['url'],{}).get('text','')
                if norm(q) in norm(txt): qs=s_['url']; break
            f=dict(amount=amt,currency=cur,usd=round(amt*FX[cur]),quote=q,label=note,source=qs)
        out.append(dict(slug=slug(e['name']),name=e['name'],born=e['founded'],born_basis=e.get('born_basis','founded') if e['founded'] else None,
            died=e['died'],sector=e['category'],country=e['country'],causes=e['causes'],cause_labels=[CAUSES[c] for c in e['causes']],
            funding=f,obituary=e['obituary'],lesson=e['lesson'],sources=srcs))
    out.sort(key=lambda x:x['name'].lower())
    return out
if __name__=='__main__':
    E,I=main()
    for k,v in I.items(): print('ISSUE',k,v)
    if I: sys.exit(1)
    data=export(E)
    assert len({d['slug'] for d in data})==len(data)
    assert all(d['funding'] is None or d['funding']['source'] for d in data)
    os.makedirs(os.path.join(ROOT,'data'),exist_ok=True)
    json.dump(dict(generated=datetime.date.today().isoformat(),count=len(data),causes=CAUSES,fx_note='Non-USD amounts are converted at GBP 1.27 / EUR 1.08 per USD only to rank exhibits; the original currency is shown.',exhibits=data),
              open(os.path.join(ROOT,'data/exhibits.json'),'w'),indent=1,ensure_ascii=False)
    print('wrote',len(data),'exhibits;',sum(1 for d in data if d['funding']),'with sourced funding')
