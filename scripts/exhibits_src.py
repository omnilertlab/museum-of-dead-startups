# Source-of-truth authoring file for exhibits.
# Fields: key (wiki key or None), name, founded, died, category, country, causes, (amount, currency, quote, note) or None, obituary, lesson
# Every funding figure has a verbatim quote that must appear in the cited source text (checked by validate.py).
E = []
def x(key, name, founded, died, category, country, causes, funding, obit, lesson, extra_sources=None):
    E.append(dict(key=key, name=name, founded=founded, died=died, category=category, country=country,
                  causes=causes, funding=funding, obituary=obit, lesson=lesson, extra_sources=extra_sources or []))

# ---------- Streaming, media & social ----------
x('Quibi','Quibi',2018,2020,'Media & Streaming','United States',['no-market-need','premature-scaling'],
  (1750000000,'USD','The service raised $1.75 billion from investors.','Total raised'),
  "A Hollywood-backed streaming service built for 10-minute 'quick bites' watched on phones. It launched in April 2020 and shut down in December 2020 after falling short of its subscriber projections; its content library was later sold to Roku for less than $100 million.",
  "Star power and a giant war chest do not prove demand. Test whether people actually want the format before you fund the content slate.")
x('Vine (service)','Vine',2012,2017,'Social & Consumer Apps','United States',['acquired-and-shut','competition'],None,
  "A six-second looping video app bought by Twitter four months after it was founded, for $30 million. It shaped a generation of internet comedy, then lost creators and attention to rivals and was shut down by its parent.",
  "A product inside a bigger company lives or dies by that company's priorities. If creators make your platform, give them a way to earn there.")
x('Google+','Google+',2011,2019,'Social & Consumer Apps','United States',['no-market-need','competition'],None,
  "Google's fourth attempt at a social network, launched in June 2011 and tied into Gmail, YouTube and other Google products. Usage never matched the hype, and Google ceased operations of the consumer service in 2019.",
  "Distribution can force sign-ups but not engagement. Counting accounts you created by bundling hides whether anyone chose you.")
x('Path (social network)','Path',2010,2018,'Social & Consumer Apps','United States',['competition','no-market-need'],
  (25000000,'USD','On January 11, 2014, the company announced it had raised another $25 million in venture funding','One reported round (2014)'),
  "A private, small-circle social network founded by Shawn Fanning and ex-Facebook executive Dave Morin. It reportedly turned down a $100 million offer from Google in 2011, was sold to Kakao in 2015 and was later shut down.",
  "A beautiful niche product still needs a reason to switch. Turning down an exit is a bet that you can out-grow the giants.")
x('Secret (app)','Secret',2013,2015,'Social & Consumer Apps','United States',['no-market-need','founder-conflict'],
  (25000000,'USD','On July 14, 2014, Secret announced that it had raised a $25 million Series B.','Series B'),
  "An anonymous sharing app meant for friends and friends-of-friends that became one of 2014's buzziest launches. Gossip and bullying concerns grew, engagement fell, and the founders shut it down rather than keep burning investor money.",
  "Anonymity drives early virality and later toxicity. Design moderation before the growth curve, not after.")
x('Yik Yak','Yik Yak',2013,2017,'Social & Consumer Apps','United States',['no-market-need','pivot-gone-wrong'],
  (60000000,'USD','During the fall of 2014, with exponential user growth, Yik Yak secured over $60 million from Sequoia Capital and other investors.','One reported round (2014)'),
  "A location-based anonymous message board that spread across US college campuses and reached a valuation of over $350 million within a year. Harassment problems and a forced shift away from anonymity drove users away; the original company shut down in 2017 (the brand was relaunched in 2021).",
  "When you remove the feature that made people come, you need a stronger one ready to replace it.")
x('Meerkat (app)','Meerkat',2015,2016,'Social & Consumer Apps','United States',['competition','pivot-gone-wrong'],
  (12000000,'USD','The company raised $12 million in venture capital funding from Greylock Partners in March 2015.','Series A'),
  "A live-streaming app that exploded at South by Southwest in 2015. Twitter cut off its access to the social graph and launched Periscope; Meerkat's team later pivoted to Houseparty.",
  "If your growth runs through someone else's platform, that platform can switch it off. Own your distribution.")
x('Houseparty (app)','Houseparty',2016,2021,'Social & Consumer Apps','United States',['acquired-and-shut'],
  (52000000,'USD','The company raised $52 million in venture capital funding from Sequoia Capital in late 2016.','Round from Sequoia (2016)'),
  "A group video chat app built by the Meerkat team that surged during COVID-19 lockdowns. Epic Games acquired it in 2019 and retired the app in 2021.",
  "A spike in usage driven by circumstances is not product-market fit. Know what your users do after the moment passes.")
x('Friendster','Friendster',2002,2015,'Social & Consumer Apps','United States',['product-failure','competition'],
  (12000000,'USD','The company was founded in 2002 with a $12 million investment by Kleiner Perkins Caufield & Byers, Benchmark Capital, and private investors.','Founding investment'),
  "One of the first mass social networks, launched in 2002. Slow pages and scaling problems pushed early users to MySpace and Facebook; it repositioned as a gaming site in Asia before closing.",
  "Being first means little if the product cannot keep up. Performance is a feature.")
x('Orkut','Orkut',2004,2014,'Social & Consumer Apps','United States',['competition','acquired-and-shut'],None,
  "A Google-run social network named after its creator, hugely popular in Brazil and India. Facebook overtook it, and Google shut it down completely on September 30, 2014.",
  "Winning a few markets is not winning. Network effects are local and can reverse.")
x('Jaiku','Jaiku',2006,2012,'Social & Consumer Apps','Finland',['acquired-and-shut','competition'],None,
  "A Finnish micro-blogging and lifestreaming service founded a month before Twitter. Google bought it in October 2007 and later shut it down.",
  "An acquisition can be a graveyard. Founders should know what the buyer plans to do with the product.")
x('Pownce','Pownce',2007,2008,'Social & Consumer Apps','United States',['acquired-and-shut','competition'],None,
  "A social sharing service for messages, files, events and links started by Kevin Rose, Leah Culver and Daniel Burka. Six Apart acquired it in December 2008 and shut it down two weeks later.",
  "Feature breadth is no defence against a simpler, faster-growing rival.")
x('Ello (social network)','Ello',2014,2023,'Social & Consumer Apps','United States',['no-market-need','ran-out-of-cash'],
  (5500000,'USD','In October 2014, Ello reorganized itself as a benefit corporation and raised a further $5.5 million in venture capital.','Round (Oct 2014)'),
  "An ad-free, artist-focused social network that briefly went viral in 2014 as an 'anti-Facebook'. It narrowed to a creative community and was shut down in July 2023.",
  "A manifesto can win a news cycle; a business model has to win the next ten years.")
x('Klout','Klout',2008,2018,'Social & Consumer Apps','United States',['acquired-and-shut','regulation'],
  (30000000,'USD','In January 2012, Klout was able to raise an estimated $30 million from a host of venture capital firms.','Round (2012)'),
  "A service that scored people's social media influence from 1 to 100. After being acquired it was shut down in 2018, the same period in which Europe's GDPR privacy rules took effect.",
  "Products built on scraping or scoring people carry regulatory risk. Assume data rules will tighten.")
x('Mixer (service)','Mixer',2016,2020,'Media & Streaming','United States',['acquired-and-shut','competition'],None,
  "A low-latency game-streaming platform launched as Beam and acquired by Microsoft, which signed star streamers to exclusive deals. It could not catch Twitch and was shut down in 2020.",
  "Buying supply (stars) does not buy demand (viewers). Two-sided markets need both sides to stick.")
x('Rdio','Rdio',2010,2015,'Media & Streaming','United States',['competition','ran-out-of-cash'],None,
  "An early music-streaming service available in 85 countries. It filed for Chapter 11 in November 2015 and sold assets to Pandora; the service was discontinued in December 2015.",
  "In a market where content costs are set by suppliers, scale and distribution beat design.")
x('Grooveshark','Grooveshark',2006,2015,'Media & Streaming','United States',['regulation'],
  (1000000,'USD','As of 2009, Grooveshark had secured almost $1 million in seed funding.','Seed (approx.)'),
  "A web music service where users uploaded tracks for anyone to stream. Major labels sued for copyright infringement, and the service shut down in 2015 as part of a settlement.",
  "If your inventory belongs to someone else, get the licence first. Legal risk compounds with growth.")
x('Turntable.fm','Turntable.fm',2011,2013,'Media & Streaming','United States',['unit-economics','regulation'],
  (7000000,'USD','By July 2011, turntable.fm raised a $7 million round at a $35 million valuation','Round (2011)'),
  "A social music site where people took turns DJing in virtual rooms. Music licensing costs and fading engagement led to its shutdown.",
  "Novelty retention is not retention. Check week-8 usage, not launch-week buzz.")
x('Gawker Media','Gawker Media',2002,2016,'Media & Streaming','United States',['regulation'],None,
  "A blog network founded by Nick Denton whose sites included Gizmodo, Deadspin and Lifehacker. A privacy lawsuit brought by Hulk Hogan (financed by Peter Thiel) ended in a large judgment, and the company filed for bankruptcy in 2016; its sites were sold.",
  "Concentrated legal risk can be existential. One case can outweigh years of revenue.")
x('Ozy Media','Ozy Media',2013,2021,'Media & Streaming','United States',['fraud'],
  (35000000,'USD','In November 2019 Ozy announced a Series C round of $35 million, led by businessman Marc Lasry.','Series C'),
  "A digital media company founded by Carlos Watson and Samir Rao. After a 2021 New York Times investigation, the board announced it would cease operations; Ozy Media and Watson were convicted of fraud at trial in July 2024.",
  "Inflated audience and revenue figures can raise money but not keep it. Investors eventually check.")
x('Pseudo.com','Pseudo.com',1993,2000,'Media & Streaming','United States',['market-crash','no-market-need'],None,
  "An early internet TV network founded by Josh Harris that streamed live shows long before broadband was common. It folded when the dot-com bubble burst in 2000.",
  "Being years early is the same as being wrong, financially. Infrastructure has to exist for your product to work.")
x('Google Stadia','Google Stadia',2018,2023,'Media & Streaming','United States',['no-market-need','acquired-and-shut'],None,
  "Google's cloud gaming service, launched publicly in November 2019. Google shut its in-house studios in 2021 and took the service offline permanently on January 18, 2023.",
  "Platform plays need a content reason to switch. Technology alone does not move gamers.")
x('Google Wave','Google Wave',2009,2010,'Enterprise & Dev Tools','United States',['no-market-need'],None,
  "An ambitious real-time collaboration tool that tried to merge email, chat and wikis. Users found it confusing; Google stopped developing it and handed the code to the Apache Software Foundation.",
  "If you need a video to explain what it is, users will not figure out why they need it.")

# ---------- Fraud & governance ----------
x('Theranos','Theranos',2003,2018,'Health & Bio','United States',['fraud'],
  (700000000,'USD','Theranos raised more than US$700 million from venture capitalists and private investors','More than'),
  "A blood-testing company that claimed its compact devices could run many tests from a few drops of blood; those claims were false. Founder Elizabeth Holmes was found guilty on four counts of fraud in January 2022, and what remained of the company was dissolved in September 2018.",
  "Secrecy and a famous board are not validation. In science-based businesses, insist on independent proof.")
x('FTX','FTX',2019,2022,'Fintech & Crypto','Bahamas',['fraud'],
  (900000000,'USD','In July 2021, the venture raised $900 million at an $18 billion valuation from over 60 investors','One round (2021)'),
  "A crypto exchange founded by Sam Bankman-Fried and Gary Wang that was valued at $32 billion and collapsed in November 2022. Bankman-Fried was charged with fraud in December 2022 and was convicted by a jury in November 2023.",
  "Customer funds and house money must never mix. Governance is not optional at any valuation.",
  [("U.S. Department of Justice: Samuel Bankman-Fried sentenced to 25 years","https://www.justice.gov/usao-sdny/pr/samuel-bankman-fried-sentenced-25-years-his-orchestration-multiple-fraudulent-schemes")])
x('Frank (company)','Frank',2016,2022,'Fintech & Crypto','United States',['fraud','acquired-and-shut'],
  (10000000,'USD','In January 2018, Frank raised $10 million in a round led by Marc Rowan','Round (2018)'),
  "A website that helped students fill in federal student-aid (FAFSA) forms, bought by JPMorgan Chase for $175 million in 2021. JPMorgan later alleged that founder Charlie Javice inflated user numbers; she and a colleague were found guilty on all counts in March 2025.",
  "Acquirers verify. Faking the metric a buyer is paying for turns an exit into a prosecution.")
x('uBiome','uBiome',2012,2019,'Health & Bio','United States',['fraud'],
  (350000,'USD','In November 2012, uBiome generated $350,000 through a crowdfunding campaign.','Crowdfunding only'),
  "A microbiome-sequencing startup that sold gut-health tests. It filed for bankruptcy in 2019 after an FBI raid over its billing practices; in 2021 the SEC charged two co-founders with defrauding investors.",
  "Revenue that depends on aggressive insurance billing is fragile. Build a model that survives an audit.")
x('Wirecard','Wirecard',1999,2020,'Fintech & Crypto','Germany',['fraud'],None,
  "A German payments processor that rose into the DAX index. In June 2020 it reported that €1.9 billion in cash was missing and filed for insolvency; former CEO Markus Braun was charged with fraud in 2022.",
  "When short-sellers and journalists keep raising the same question, answer it with evidence, not lawsuits.")
x('Fyre Festival','Fyre (Fyre Media)',2016,2017,'Media & Streaming','United States',['fraud'],None,
  "A luxury music festival in the Bahamas, promoted by Instagram influencers to market the Fyre talent-booking app. It collapsed on arrival in April 2017; organiser Billy McFarland pleaded guilty to wire fraud in 2018 and was sentenced to six years.",
  "Marketing that outruns operations is a promise you cannot keep. Logistics are the product.")
x('Terraform Labs','Terraform Labs',2018,2024,'Fintech & Crypto','South Korea',['fraud','market-crash'],
  (200000000,'USD','Terraform Labs raised more than $200 million from investment firms','More than'),
  "The startup behind the Terra blockchain and its algorithmic stablecoin TerraUSD. The May 2022 collapse wiped out almost $45 billion of market value in a week; co-founder Do Kwon pleaded guilty to two fraud charges in August 2025.",
  "A 'stable' product built on reflexive incentives is only stable while confidence holds.")
x('Mt. Gox','Mt. Gox',2010,2014,'Fintech & Crypto','Japan',['fraud','product-failure'],None,
  "A Tokyo bitcoin exchange that handled over 70% of bitcoin transactions by early 2014. It suspended trading and filed for bankruptcy after losing around 750,000 customer bitcoins; CEO Mark Karpelès was later found guilty of falsifying data.",
  "Security is the product for a custody business. One breach can end everything.")
x('QuadrigaCX','QuadrigaCX',2013,2019,'Fintech & Crypto','Canada',['fraud'],None,
  "Canada's largest crypto exchange at the time of its collapse. After founder Gerald Cotten died in December 2018, up to C$250 million owed to customers was missing; in 2020 the Ontario Securities Commission concluded that Quadriga was a fraud and a Ponzi scheme.",
  "Key-person risk plus no controls equals catastrophe. No single person should hold the keys.")
x('Celsius Network','Celsius Network',2017,2022,'Fintech & Crypto','United States',['fraud','market-crash'],
  (400000000,'USD','In October 2021, Celsius raised $400 million in new equity from investors.','One round (2021)'),
  "A crypto lender that paid users yield on deposits and had almost $12 billion in assets under management by May 2022. It froze withdrawals in June 2022 and went bankrupt; former CEO Alex Mashinsky pleaded guilty to two counts of fraud in December 2024.",
  "Promised yields must come from somewhere real. If you cannot explain the source, it is risk.")
x('Builder.ai','Builder.ai',2016,2025,'Enterprise & Dev Tools','United Kingdom',['fraud','ran-out-of-cash'],
  (230000000,'USD','In 2023, the company received $230 million in a funding round by investors, including Microsoft','One round (2023)'),
  "An app-development company that marketed AI-built software. After years of allegations that it relied on human contractors and misreported its financials, it entered insolvency proceedings in 2025 when creditors seized $50 million.",
  "'AI-powered' is a claim that will be checked. Overstating automation is a liability, not a moat.")
x('Nikola Corporation','Nikola',2014,2025,'Mobility & EV','United States',['fraud','ran-out-of-cash'],None,
  "A hydrogen and battery-electric truck maker named after Nikola Tesla that went public in 2020 and was briefly valued above Ford. A federal grand jury indicted founder Trevor Milton on fraud counts in 2021, and the company filed for bankruptcy in 2025.",
  "A staged demo is not a product. Valuations built on claims collapse when claims meet trucks.")

# ---------- Hardware ----------
x('Juicero','Juicero',2013,2017,'Consumer Hardware','United States',['no-market-need','unit-economics'],
  (120000000,'USD','From 2014 to 2017, the San Francisco-based firm received $120 million in startup venture capital from investors.','Total venture capital'),
  "A Wi-Fi-connected juice press that used proprietary packets of chopped produce sold by subscription. Reporters showed the packets could be squeezed by hand, and the company shut down in 2017.",
  "If customers can get the result without your hardware, the hardware is the problem.")
x('Jawbone (company)','Jawbone',1999,2017,'Consumer Hardware','United States',['competition','ran-out-of-cash'],None,
  "Maker of Jambox speakers, Bluetooth headsets and UP fitness trackers. Squeezed by Fitbit and Apple and by product quality issues, it was liquidated in July 2017.",
  "Hardware startups compete on cash as much as design. Plan for long cycles and costly returns.")
x('Pebble Technology','Pebble',2012,2016,'Consumer Hardware','United States',['competition','ran-out-of-cash'],
  (10266845,'USD','On May 18, 2012, funding closed with $10,266,845 pledged by 68,929 people.','Kickstarter pledges (2012)'),
  "A pioneering e-paper smartwatch first funded by what was then the most-funded Kickstarter campaign in history. It could not keep up as Apple and others entered the market, and Pebble Technology stopped selling watches in 2016.",
  "Crowdfunding proves demand from enthusiasts, not the mass market. Category creators often get out-spent.")
x('Essential Products','Essential',2015,2020,'Consumer Hardware','United States',['competition','no-market-need'],None,
  "A smartphone company founded by Android co-creator Andy Rubin. Its Essential Phone sold poorly; the company closed on February 12, 2020, saying there was 'no clear path' to deliver its next handset.",
  "A great founder brand does not overcome carrier and retail distribution in phones.")
x('Anki (American company)','Anki',2010,2019,'Consumer Hardware','United States',['ran-out-of-cash','unit-economics'],
  (55000000,'USD','In September 2014, Anki announced that it has raised another $55 million in Series C venture funding led by JP Morgan.','Series C'),
  "A consumer-robotics company behind Anki Drive and the Cozmo and Vector robots. It went bankrupt in April 2019 after losing a critical round of funding and shut down the following month.",
  "Hit toys are seasonal; robotics R&D is not. Match your cost base to your revenue cycle.")
x('Lily Robotics','Lily',2013,2017,'Consumer Hardware','United States',['product-failure','ran-out-of-cash'],
  (14000000,'USD','In December 2015, Lily reportedly closed a Series A funding round of $14 million, led by Spark Capital.','Series A'),
  "A throw-and-follow camera drone that collected about 60,000 pre-orders. It could not ship the product and filed for bankruptcy in 2017, refunding pre-order customers.",
  "Pre-orders are a loan from customers. If you cannot manufacture, they become a liability.")
x('Doppler Labs','Doppler Labs',2013,2017,'Consumer Hardware','United States',['ran-out-of-cash','competition'],
  (50000000,'USD',"bringing the company's total funding to over $50 million",'Total (over), as of 2015'),
  "An audio-tech company that made the Here One wireless smart earbuds. It failed to raise more money and shut down in 2017 as big brands moved into wireless earbuds.",
  "When the market's biggest player ships your category, your differentiation must be obvious in one sentence.")
x('Skully (helmet)','Skully',2013,2016,'Consumer Hardware','United States',['ran-out-of-cash','founder-conflict'],
  (11000000,'USD','an additional $11 million in venture capital from Intel and others','Venture capital (plus crowdfunding)'),
  "A motorcycle helmet with a heads-up display and rear-view camera, launched through a record-breaking Indiegogo campaign. Despite crowdfunding and venture money, it could not secure additional funding and collapsed before most backers received helmets.",
  "Hardware burns cash between prototype and production. Budget for the valley.")
x('Lytro','Lytro',2006,2018,'Consumer Hardware','United States',['no-market-need','pivot-gone-wrong'],
  (140000000,'USD','By this point, the company had received $140 million in 4 rounds from 8 investors.','Total (4 rounds)'),
  "Maker of the first commercial light-field cameras, which let you refocus photos after taking them. Consumer sales were weak; a pivot to virtual-reality capture did not save it, and Lytro ceased operations in March 2018.",
  "A breakthrough technology still needs a job customers will pay for.")
x('Daqri','DAQRI',2010,2019,'Consumer Hardware','United States',['ran-out-of-cash','no-market-need'],
  (275000000,'USD','As of July 2017, total Daqri financing was reported at $275 million','Total (as of 2017)'),
  "An augmented-reality company that sold smart helmets and smart glasses to industrial customers. It was reported to have gone out of business in September 2019.",
  "Enterprise pilots are not deployments. Count paid rollouts, not proofs of concept.")
x('Airware','Airware',2011,2018,'Enterprise & Dev Tools','United States',['no-market-need','pivot-gone-wrong'],
  (30000000,'USD','In March 2016, the company announced a $30 million Series C round of financing','Series C'),
  "A venture-funded startup that sold commercial drone systems and software to enterprises. It ceased operations on September 14, 2018, and its assets were acquired by Delair.",
  "Selling a horizontal platform to industries that want a solution is a long road. Pick a vertical early.")
x('Kitty Hawk Corporation','Kitty Hawk',2010,2022,'Mobility & EV','United States',['no-market-need','ran-out-of-cash'],None,
  "A Larry Page-backed company that developed electric ultralight aircraft and air taxis. It wound down in 2022.",
  "A personal-aviation market requires regulators, infrastructure and buyers all at once.")
x('Calxeda','Calxeda',2008,2013,'Enterprise & Dev Tools','United States',['competition','ran-out-of-cash'],None,
  "A company building ARM-based servers to beat Intel and AMD on energy use. In December 2013 it was reported to be shutting down after running out of venture funding.",
  "Being early to the right idea (ARM in the data centre) still loses if the ecosystem is not ready.")
x('Rockmelt','Rockmelt',2008,2013,'Social & Consumer Apps','United States',['no-market-need','acquired-and-shut'],None,
  "A social web browser built on Chromium and backed by Marc Andreessen. It discontinued its desktop browser in 2013 and was acquired by Yahoo, which shut down its products.",
  "People rarely switch browsers for features that existing browsers can add as extensions.")
x('Quirky (company)','Quirky',2009,2015,'Consumer Hardware','United States',['unit-economics','premature-scaling'],
  (79000000,'USD','Quirky raised $79 million in Series D funding from General Electric (GE)','Series D'),
  "An invention platform that turned community ideas into products sold in retail stores. It launched too many products with thin margins and filed for Chapter 11 bankruptcy on September 22, 2015.",
  "Launching many products at once multiplies inventory risk. Find one hit and scale it.")

# ---------- Commerce, delivery & marketplaces ----------
x('Webvan','Webvan',1996,2001,'Food & Delivery','United States',['premature-scaling','unit-economics'],
  (396000000,'USD','In total, venture capitalists invested more than $396 million in Webvan.','Venture total (more than)'),
  "An online grocer that promised delivery within a 30-minute window and built costly automated warehouses in ten US areas. It filed for bankruptcy in 2001 after three years of operation.",
  "Prove the economics in one city before you build infrastructure in ten.")
x('Pets.com','Pets.com',1998,2000,'E-commerce & Retail','United States',['unit-economics','premature-scaling'],
  (82500000,'USD','went public on the NASDAQ stock exchange in February 2000 and raised $82.5 million','IPO proceeds'),
  "An online pet-supply store famous for its sock-puppet mascot and a 2000 Super Bowl ad. Shipping heavy, low-margin goods cost more than it earned, and the site shut down in November 2000.",
  "Brand awareness is worthless if every order loses money. Fix margins before marketing.")
x('Kozmo.com','Kozmo.com',1998,2001,'Food & Delivery','United States',['unit-economics','market-crash'],
  (250000000,'USD','The company had raised probably about $250 million','Approximate total'),
  "Promised free one-hour delivery of videos, snacks and more in several US cities. It was out of business by April 2001 and is often cited as a symbol of the dot-com bubble.",
  "'Free delivery' is a cost someone pays. If not the customer, it had better be the supplier.")
x('Urbanfetch','Urbanfetch',1999,2000,'Food & Delivery','United States',['competition','unit-economics'],None,
  "A one-hour delivery service in Manhattan and London with a business plan nearly identical to Kozmo's, which sued it. It closed in 2000.",
  "Copying a competitor's unprofitable model doubles the losses in the market.")
x('Boo.com','Boo.com',1998,2000,'E-commerce & Retail','United Kingdom',['premature-scaling','product-failure'],
  (135000000,'USD','The company spent $135 million of venture capital in just 18 months','Venture capital spent'),
  "A London fashion e-commerce site that launched in many countries at once with a heavy 3D shopping interface. It was placed into receivership in May 2000.",
  "Launching everywhere with a product too heavy for customers' connections is two mistakes at once.")
x('eToys.com','eToys.com',1997,2001,'E-commerce & Retail','United States',['unit-economics','market-crash'],None,
  "An online toy retailer whose 1999 IPO made it an emblem of the dot-com bubble. It went bankrupt in 2001, and KB Toys bought most of its remaining assets for about $5 million.",
  "Seasonal businesses need cash buffers. One weak holiday can end you.")
x('TheGlobe.com','theGlobe.com',1995,2008,'Social & Consumer Apps','United States',['market-crash','no-market-need'],
  (27900000,'USD','The company floated 3.1 million shares, raising $27.9 million','IPO proceeds'),
  "An early social networking site founded by Cornell students whose 1998 IPO posted the largest first-day gain in history to that date. Its stock collapsed after the bubble, and it ceased operations in 2008.",
  "A public listing is not a business model. Markets that price hype also price its absence.")
x('Flooz.com','Flooz',1998,2001,'Fintech & Crypto','United States',['no-market-need','fraud'],None,
  "An internet currency promoted by Whoopi Goldberg ads. It reportedly exhausted $35–50 million of venture capital, and the FBI notified it in 2001 that a crime ring had used Flooz in a money-laundering scheme.",
  "A new currency needs a reason to exist that existing payments do not meet.")
x('Beenz.com','Beenz',1998,2001,'Fintech & Crypto','United Kingdom',['no-market-need'],
  (100000000,'USD','The Beenz management team raised almost $100 million from venture capitalists','Almost'),
  "An online rewards currency users earned for visiting sites and shopping. Merchants and consumers never adopted it widely, and it closed in 2001.",
  "Loyalty points need a place to spend them. Build the merchant side first.")
x('GovWorks','govWorks',1998,2001,'Enterprise & Dev Tools','United States',['founder-conflict','market-crash'],
  (70000000,'USD','having raised over $70 million through venture capital','Over'),
  "A government-services web portal whose rise and fall was filmed for the 2001 documentary Startup.com. It went bankrupt when the dot-com bubble burst.",
  "Founder relationships are the startup's load-bearing wall. Agree on roles before the money arrives.")
x('Fab (website)','Fab.com',2010,2015,'E-commerce & Retail','United States',['premature-scaling','pivot-gone-wrong'],
  (105000000,'USD',"Fab's largest round of funding, $105 million, occurred shortly after its 1-year anniversary in July 2012.",'Largest single round'),
  "A design-focused flash-sale site once estimated to be worth over $1 billion. Rapid international expansion and repeated pivots burned cash; its assets were sold to PCH International in 2015.",
  "Three pivots in three years is not agility. Each pivot resets the learning curve.")
x('Jet.com','Jet.com',2014,2020,'E-commerce & Retail','United States',['acquired-and-shut','competition'],
  (820000000,'USD','Jet.com raised $820 million over four venture rounds','Total (four rounds)'),
  "An e-commerce site co-founded by Marc Lore to compete with Amazon on price. Walmart bought it in 2016 and folded Jet.com into Walmart.com after sales slumped.",
  "An acquisition can be a win for founders and an end for the product at once.")
x('LivingSocial','LivingSocial',2007,2016,'E-commerce & Retail','United States',['competition','unit-economics'],
  (800000000,'USD','By 2011, LivingSocial had raised over $800 million in venture capital funds.','Over (by 2011)'),
  "A daily-deals site that grew to nearly 70 million members by 2013. Deal fatigue and competition with Groupon eroded the model, and Groupon acquired it in 2016.",
  "Discount-driven growth trains customers to wait for discounts.")
x('Brandless','Brandless',2014,2020,'E-commerce & Retail','United States',['unit-economics','premature-scaling'],
  (240000000,'USD','In May 2019, Brandless raised $240 million as a part of its series C funding round.','Series C'),
  "A direct-to-consumer store selling its own-label basics at flat prices. It confirmed on February 10, 2020 that it would cease operations; the brand was later bought and relaunched.",
  "A low price point needs a cost structure even lower. Flat pricing caps your margin.")
x('Zilingo','Zilingo',2015,2022,'E-commerce & Retail','Singapore',['founder-conflict','ran-out-of-cash'],
  (226000000,'USD','In 2019, the company raised $226 million in a Series D round','Series D'),
  "A Southeast Asian fashion e-commerce and supply-chain platform once valued close to $1 billion. It ceased operations in 2022 amid scandal and mismanagement and entered liquidation in February 2023.",
  "Boards need visibility into the numbers before a crisis, not during one.")
x('Homejoy','Homejoy',2010,2015,'Marketplaces & Gig','United States',['unit-economics','regulation'],
  (38000000,'USD','the total raised from both rounds was around $38 million','Total (approx.)'),
  "An on-demand home-cleaning platform operating in over 31 cities in three countries. It shut down on July 31, 2015, amid lawsuits over whether its workers were contractors or employees.",
  "Marketplaces leak: once customers find a good cleaner, they rebook directly. Measure repeat rate through the platform.")
x('Shyp','Shyp',2013,2018,'Marketplaces & Gig','United States',['unit-economics','premature-scaling'],
  (62100000,'USD','The company raised a total of $62.1 million in venture-capital funding','Total'),
  "An on-demand shipping service that picked up, packed and shipped items for customers. It operated from 2013 to 2018.",
  "Convenience fees must cover labour. On-demand logistics rarely scale down to a single parcel.")
x('Munchery','Munchery',2010,2019,'Food & Delivery','United States',['unit-economics','premature-scaling'],
  (125000000,'USD','sank $125 million in the company','Total'),
  "A prepared-meal delivery service in San Francisco, Seattle and New York. It shut down abruptly on January 21, 2019.",
  "Owning kitchens and delivery means owning every cost. Expansion multiplies the losses if unit economics are negative.")
x('Sidecar (company)','Sidecar',2011,2015,'Mobility & EV','United States',['competition','ran-out-of-cash'],
  (10000000,'USD','The company raised US$10 million in series A funding','Series A'),
  "A San Francisco ride-hailing pioneer that helped create peer-to-peer ridesharing. Out-funded by Uber and Lyft, it closed on December 31, 2015, and its assets were bought by General Motors.",
  "Inventing the model does not guarantee winning it. In winner-take-most markets, capital is a weapon.")
x('Juno (company)','Juno',2016,2019,'Mobility & EV','United States',['competition','regulation'],None,
  "A New York ride-hailing service that took lower commissions to attract drivers. It was acquired by Gett in 2017 and ceased operations in November 2019, citing New York regulations.",
  "Treating drivers better is a cost advantage only if it survives the price war.")
x('Ofo (company)','ofo',2014,2020,'Mobility & EV','China',['unit-economics','premature-scaling'],
  (700000000,'USD','In July 2017, ofo announced US$700 million of additional funding','One round (2017)'),
  "A Beijing dockless bike-sharing company that deployed over 10 million bicycles in 250 cities. It sharply cut operations in 2018 and had largely collapsed by 2020.",
  "Subsidising hardware that customers can damage at no cost is an expensive way to buy users.")
x('Mobike','Mobike',2015,2020,'Mobility & EV','China',['acquired-and-shut','unit-economics'],
  (600000000,'USD','In June 2017, Mobike raised $600 million USD in Series E funding','Series E'),
  "A station-less bike-sharing system that became the world's largest shared bicycle operator. Meituan bought it for US$2.7 billion in 2018 and rebranded it; the Mobike app was shut down in December 2020.",
  "A subsidy war ends when one funder stops. Make sure you can survive that day.")
x('Bird Global','Bird',2017,2023,'Mobility & EV','United States',['unit-economics','premature-scaling'],
  (300000000,'USD','In June 2018, Bird raised an additional $300 million, valuing the company at $2 billion.','One round (2018)'),
  "An electric-scooter rental company that spread to over 350 cities. After going public, it was delisted from the NYSE and, in April 2024, was acquired by Third Lane Mobility to avoid bankruptcy.",
  "Assets that wear out in months make poor rental economics. Measure vehicle lifetime early.")
x('VanMoof','VanMoof',2009,2023,'Mobility & EV','Netherlands',['unit-economics','product-failure'],
  (100000000,'USD','VanMoof raised more than $100 million from venture capitalists','More than'),
  "A Dutch e-bike maker with flagship stores from Amsterdam to Tokyo. Custom parts made repairs hard and costly; its Dutch entities were declared bankrupt in July 2023 and the brand was later sold.",
  "Proprietary parts lock in customers and lock in your repair costs too.")
x('Zume','Zume',2015,2023,'Food & Delivery','United States',['pivot-gone-wrong','unit-economics'],
  (375000000,'USD','In November 2018, the company raised $375 million from SoftBank','One round (2018)'),
  "Began as a robot-assisted pizza delivery company, then shifted to sustainable food packaging in 2020. It shut down in June 2023.",
  "A pivot away from your core story abandons the reason investors and customers came.")
x('MoviePass','MoviePass',2011,2020,'Media & Streaming','United States',['unit-economics'],None,
  "A subscription service that in 2018 let members see up to one film a day for $9.95 a month, paying theatres full price for each ticket. Losses mounted under owner Helios and Matheson, and the service shut down in 2020 (co-founder Stacy Spikes later relaunched the brand).",
  "Growth bought by selling a dollar for less than a dollar is not growth. Price for heavy users.")
x('Gowalla','Gowalla',2007,2012,'Social & Consumer Apps','United States',['competition','acquired-and-shut'],
  (8400000,'USD','Gowalla had raised $8.4 million in a round of venture capital funding','Round (2009)'),
  "A location check-in app that competed head-on with Foursquare. Its team joined Facebook and the service closed in 2012 (it was relaunched in 2023).",
  "In a two-horse race, second place often gets nothing. Find ground the leader cannot take.")
x('StumbleUpon','StumbleUpon',2002,2018,'Social & Consumer Apps','United States',['competition','pivot-gone-wrong'],
  (17000000,'USD','In March 2011, the company raised $17 million from investors','Round (2011)'),
  "A 'Stumble!' button that opened a random web page matched to your interests. Social feeds took over discovery, and StumbleUpon was shut down in June 2018 in favour of a new service, Mix.",
  "If your core behaviour becomes a feature of bigger platforms, you need a new reason to exist.")
x('Cuil','Cuil',2008,2010,'Enterprise & Dev Tools','United States',['product-failure','competition'],None,
  "A search engine from ex-Google staff that launched in July 2008 claiming a larger index than any other. Result quality disappointed, and its servers were shut down on September 17, 2010.",
  "Launch claims set the bar. A hyped launch with a weak product converts curiosity into ridicule.")
x('Color Labs','Color',2010,2012,'Social & Consumer Apps','United States',['no-market-need','product-failure'],
  (41000000,'USD','co-founders Bill Nguyen and Peter Pham received $41 million in funding','Total before launch'),
  "A photo-sharing app that grouped pictures by proximity, famous for raising $41 million before launch. Users found it confusing, and it stopped selling the app at the end of 2012.",
  "A huge pre-launch round raises expectations faster than a product can meet them.")
x('Clinkle','Clinkle',2011,2016,'Fintech & Crypto','United States',['product-failure','pivot-gone-wrong'],
  (25000000,'USD',"The company's $25 million seed round in June 2013 was the largest in Silicon Valley history.",'Seed round'),
  "A mobile-payments startup whose $25 million seed round was the largest in Silicon Valley history. It abandoned its ultrasonic payment technology, pivoted to a prepaid debit card and shut down in 2016 without delivering a viable product.",
  "Raising on a demo you cannot ship leaves you with expectations and no product.")
x('Mailbox (application)','Mailbox',2012,2016,'Enterprise & Dev Tools','United States',['acquired-and-shut'],None,
  "A swipe-based email app whose 2013 launch drew a waiting list of over 380,000. Dropbox acquired it within weeks of launch and shut it down in 2016.",
  "A feature-sized product is often worth more to a buyer as a team than as a product.")
x('Sunrise Calendar','Sunrise',2013,2016,'Enterprise & Dev Tools','United States',['acquired-and-shut'],
  (6000000,'USD','In July 2014, Sunrise announced it had raised $6 million','Series A'),
  "A well-loved calendar app acquired by Microsoft, which merged its team into Outlook and discontinued the app.",
  "Good exits can still disappoint users. Decide which outcome you are building for.")
x('Wunderlist','Wunderlist',2011,2020,'Enterprise & Dev Tools','Germany',['acquired-and-shut'],
  (19000000,'USD','$19 million (~$25.9 million in 2025) was raised in a Series B round led by Sequoia Capital','Series B'),
  "A popular to-do app from Berlin's 6Wunderkinder, acquired by Microsoft in 2015 when it had over 13 million users. Microsoft replaced it with Microsoft To Do and shut it down.",
  "Users do not come with the acquisition. Migrations lose people.")
x('Parse (platform)','Parse',2011,2017,'Enterprise & Dev Tools','United States',['acquired-and-shut'],
  (5500000,'USD','On November 9, 2011, it raised $5.5 million in venture capital funding.','Round (2011)'),
  "A mobile back-end-as-a-service platform acquired by Facebook in 2013 and shut down in January 2017; it was open-sourced before the shutdown.",
  "If you build on someone else's platform, have an exit plan for your data.")

# ---------- Fintech ----------
x('BlockFi','BlockFi',2017,2022,'Fintech & Crypto','United States',['market-crash','ran-out-of-cash'],None,
  "A crypto lender once valued at $3 billion. After FTX's bankruptcy in November 2022, BlockFi halted withdrawals, disclosed significant exposure to FTX and filed for bankruptcy.",
  "Counterparty concentration can turn someone else's collapse into yours.")
x('Voyager Digital','Voyager Digital',2018,2022,'Fintech & Crypto','United States',['market-crash','ran-out-of-cash'],None,
  "A crypto brokerage that collapsed in 2022 after Three Arrows Capital failed to repay loans totalling $666 million. An FTX rescue deal also fell through when FTX collapsed.",
  "Lending customer assets to a single counterparty is a bet-the-company decision.")
x('Wonga.com','Wonga',2006,2018,'Fintech & Crypto','United Kingdom',['regulation'],
  (73000000,'GBP','A third round of funding was completed in 2011, for £73m','Round (2011)'),
  "A British payday lender offering short-term, high-cost loans online. Tougher regulation and a flood of compensation claims led to its collapse into administration in 2018.",
  "A model that depends on regulators looking away is on borrowed time.")
x('Powa Technologies','Powa Technologies',2007,2016,'Fintech & Crypto','United Kingdom',['premature-scaling','no-market-need'],
  (76000000,'USD','collecting $76 million in August 2013','Series A'),
  "A London mobile-commerce company whose PowaTag app claimed a $2.6 billion valuation; an investigation suggested about $106 million was more accurate. Deloitte was appointed administrator in February 2016.",
  "A self-declared valuation is not traction. Announcements are not revenue.")
x('Greensill Capital','Greensill Capital',2011,2021,'Fintech & Crypto','United Kingdom',['ran-out-of-cash','regulation'],
  (800000000,'USD','In early 2019, Softbank invested $800 million in the company','One investment (2019)'),
  "A supply-chain finance firm founded by Lex Greensill that grew rapidly with SoftBank backing. It filed for insolvency protection on March 8, 2021, after losing credit insurance cover.",
  "If one insurer or funder can switch your business off, that is your biggest risk.")
x('Synapse Financial Technologies','Synapse',2014,2024,'Fintech & Crypto','United States',['product-failure','ran-out-of-cash'],
  (51000000,'USD','raised $51 million from investors','Total'),
  "A banking-as-a-service middleware company backed by Andreessen Horowitz. It filed for bankruptcy in April 2024, leaving many fintech end-users unable to access their deposits during a reconciliation dispute.",
  "In finance, ledgers and reconciliation are the product. Infrastructure failures hurt the end customer first.")
x('Bench Accounting','Bench',2012,2024,'Fintech & Crypto','Canada',['ran-out-of-cash'],
  (100000000,'USD','had raised over $100 million in venture funding','Over'),
  "A Vancouver bookkeeping service combining software with in-house bookkeepers for small businesses. In December 2024 it shut down abruptly without advance notice to customers.",
  "If customers' financial records depend on you, a shutdown plan is part of your duty to them.")
x('Volt Bank','Volt Bank',2017,2022,'Fintech & Crypto','Australia',['ran-out-of-cash','competition'],None,
  "Australia's first neobank to receive a restricted banking licence. In June 2022 it closed its deposit-taking business and returned its licence, citing funding issues.",
  "A banking licence needs capital to use. Neobanks compete with incumbents' cheap deposits.")

# ---------- Mobility & climate ----------
x('Better Place (company)','Better Place',2007,2013,'Climate & Energy','Israel',['unit-economics','premature-scaling'],
  (850000000,'USD','after spending about US$850 million in private capital','Private capital spent'),
  "A battery-swapping and EV-charging network founded by Shai Agassi, with operations mainly in Israel and Denmark. It went bankrupt in 2013 after about 1,000 cars were deployed in Israel and 400 in Denmark.",
  "Infrastructure-first plans need adoption to arrive on schedule. Build the smallest network that proves demand.")
x('Solyndra','Solyndra',2005,2011,'Climate & Energy','United States',['competition','unit-economics'],
  (535000000,'USD','In 2009, the Obama administration co-signed $535 million in loans to Solyndra.','Federal loan guarantee'),
  "A maker of cylindrical thin-film solar panels. Falling prices for conventional silicon panels made it uncompetitive, and it filed for bankruptcy on September 1, 2011.",
  "Betting on a premium technology is dangerous when the commodity alternative is getting cheaper every year.")
x('A123 Systems','A123 Systems',2001,2012,'Climate & Energy','United States',['ran-out-of-cash','product-failure'],
  (1000000000,'USD','A123 raised over $1B in private equity, public finance and government funding','Over (2002–2011)'),
  "An MIT-born maker of lithium iron phosphate batteries that raised US$380 million in a 2009 IPO. A costly battery recall and slow EV demand led to bankruptcy in 2012, after which it was sold to China's Wanxiang Group.",
  "In manufacturing, one quality failure can cost more than a year of revenue.")
x('Fisker Automotive','Fisker Automotive',2007,2013,'Mobility & EV','United States',['product-failure','ran-out-of-cash'],
  (1000000000,'USD','The company raised over $1 billion from private investors','Over (private)'),
  "Maker of the Fisker Karma plug-in hybrid. It missed production targets, lost its battery supplier when A123 went bankrupt, and filed for bankruptcy in 2013; the government took a $139 million loss on its loan.",
  "A single-source supplier is a single point of failure.")
x('Fisker Inc.','Fisker Inc.',2016,2024,'Mobility & EV','United States',['product-failure','ran-out-of-cash'],None,
  "Henrik Fisker's second car company, which went public via a SPAC in 2020 and launched the Ocean SUV. After a 2023 net loss of over $463 million and quality problems, it filed for bankruptcy in 2024.",
  "Going public early does not shorten the road to reliable manufacturing.")
x('Coda Automotive','Coda Automotive',2009,2013,'Mobility & EV','United States',['no-market-need','unit-economics'],
  (200000000,'USD',"bringing the company's total invested capital to more than US$200 million",'Total (more than)'),
  "A Los Angeles electric-car and battery company whose sedan was priced like a premium car but looked like an economy one. It filed for bankruptcy in 2013.",
  "Customers compare your price with the whole market, not with your costs.")
x('Canoo','Canoo',2017,2025,'Mobility & EV','United States',['ran-out-of-cash','product-failure'],None,
  "An EV maker known for its 'lifestyle vehicle' pod design, which went public via SPAC. Production stayed tiny, and it filed for Chapter 7 bankruptcy on January 17, 2025.",
  "A design that wins awards still needs a factory that runs.")
x('Lordstown Motors','Lordstown Motors',2018,2023,'Mobility & EV','United States',['product-failure','ran-out-of-cash'],
  (170000000,'USD','In November 2022, Foxconn agreed to invest another US$170 million in Lordstown','Agreed investment (2022)'),
  "An Ohio EV-truck startup based in a former GM plant that built the Endurance pickup. It filed for Chapter 11 in 2023 after a dispute with Foxconn and re-emerged as a shell, Nu Ride Inc.",
  "Pre-orders without binding deposits are not demand.")
x('Arrival (company)','Arrival',2015,2024,'Mobility & EV','United Kingdom',['premature-scaling','ran-out-of-cash'],
  (118000000,'USD','it raised another $118 million from the American fund manager BlackRock in February 2020','Round (2020)'),
  "A British electric-van maker that planned low-cost 'microfactories' and listed on Nasdaq via a SPAC in 2021. It never reached volume production and collapsed into administration in 2024.",
  "Reinventing both the product and the factory at once doubles the execution risk.")
x('Britishvolt','Britishvolt',2019,2023,'Climate & Energy','United Kingdom',['ran-out-of-cash'],
  (100000000,'GBP','committed to investing £100M in the Britishvolt project','Government commitment'),
  "A UK battery startup that began building a gigafactory in Blyth in 2021. Construction halted in August 2022 due to funding difficulties, and it went into administration on January 17, 2023.",
  "A gigafactory plan needs a signed customer before the steel goes up.")
x('Bulb Energy','Bulb',2013,2022,'Climate & Energy','United Kingdom',['market-crash','unit-economics'],
  (60000000,'GBP','In August 2018 a further £60 million funding was secured','Round (2018)'),
  "A green-energy supplier that grew to about 5–6% of the UK market while running at a loss. Soaring wholesale gas prices in 2021 pushed it into special administration, and it was acquired by Octopus Energy in 2022.",
  "Selling a commodity below cost without hedging is betting the company on prices.")
x('Northvolt','Northvolt',2015,2025,'Climate & Energy','Sweden',['premature-scaling','product-failure'],
  (1200000000,'USD','On 22 August 2023, Northvolt raised $1.2 billion','One raise (2023)'),
  "A Swedish battery maker founded by former Tesla executives that planned plants across Europe and North America. Production problems led to US Chapter 11 in November 2024 and Swedish bankruptcy in March 2025, the largest in modern Swedish history.",
  "Expanding to many sites before the first one hits yield multiplies the problem.")
x('Lilium GmbH','Lilium',2015,2025,'Mobility & EV','Germany',['ran-out-of-cash','product-failure'],
  (240000000,'USD','In March 2020, Lilium raised $240 million in funding led by Tencent','One round (2020)'),
  "A German developer of an electric vertical take-off jet for air taxis. It forecast large uncovered capital needs before certification, and failed to secure funding to continue.",
  "Certification timelines in aviation are measured in years. Fund for the longest plausible path.")
x('Argo AI','Argo AI',2016,2022,'Mobility & EV','United States',['acquired-and-shut','ran-out-of-cash'],
  (3600000000,'USD','Argo raised over $3.6 billion.','Over'),
  "A Pittsburgh self-driving company backed mostly by Ford and Volkswagen, valued at $7 billion at its peak. Its backers decided to stop funding it, and it was disbanded in October 2022.",
  "If your only customers are your investors, their strategy change ends you.")
x('Cruise (autonomous vehicle)','Cruise',2013,2024,'Mobility & EV','United States',['regulation','acquired-and-shut'],
  (1150000000,'USD','Cruise raised an additional $1.15 billion in new equity in May 2019','One raise (2019)'),
  "A San Francisco robotaxi company acquired by General Motors in 2016. After an incident in which a pedestrian was dragged by a Cruise car, it suspended operations in October 2023; GM later ended the robotaxi programme.",
  "In safety-critical products, transparency with regulators after an incident is existential.")
x('Hyperloop One','Hyperloop One',2014,2023,'Mobility & EV','United States',['no-market-need','ran-out-of-cash'],
  (485000000,'USD','Hyperloop One had raised over $485 million as of May 2019.','Over (by 2019)'),
  "A company that tried to commercialise Elon Musk's hyperloop concept of pods in low-pressure tubes. It pivoted to cargo and shut down in 2023.",
  "Moonshots need a fundable path to a first paying customer.")

# ---------- Health ----------
x('Babylon Health','Babylon Health',2013,2023,'Health & Bio','United Kingdom',['unit-economics','ran-out-of-cash'],
  (550000000,'USD','It raised $550 million.','Round (2019)'),
  "A UK digital-health provider offering AI symptom checking and virtual GP consultations in 17 countries. It went public via SPAC at a $4.2 billion valuation in 2021, then collapsed in 2023 as US value-based-care contracts produced heavy losses.",
  "Taking on patients' medical risk turns a software company into an insurer. Price that risk carefully.")
x('Zymergen','Zymergen',2013,2022,'Health & Bio','United States',['product-failure','acquired-and-shut'],
  (400000000,'USD','$400 million in 2018','Round (2018)'),
  "An Emeryville biotech that used machine learning to engineer microbes for new materials. Shortly after its 2021 IPO it reported manufacturing problems and little revenue, and Ginkgo Bioworks agreed to acquire it in 2022.",
  "Lab results are not production results. Prove scale-up before you go public.")
x('Olive AI','Olive AI',2012,2023,'Health & Bio','United States',['ran-out-of-cash','premature-scaling'],
  (848000000,'USD','raised $848 million in venture capital','Total (reported)'),
  "A Columbus, Ohio healthcare-automation company that once said its AI was used in hundreds of US hospitals and was valued at $4 billion in 2021. It sold its last business units and shut down in October 2023.",
  "Selling a broad 'AI workforce' instead of one clearly measured outcome makes renewals hard.")
x('Pear Therapeutics','Pear Therapeutics',2013,2023,'Health & Bio','United States',['regulation','unit-economics'],
  (175000000,'USD','only raised $175 million','SPAC proceeds'),
  "A pioneer of prescription digital therapeutics with FDA-cleared apps for addiction and insomnia. Insurers were slow to pay for its treatments; it filed for Chapter 11 in April 2023 and its assets sold for about $6 million.",
  "Regulatory approval is not reimbursement. Know who pays before you build.")

# ---------- Food, ag & consumer ----------
x('Bowery Farming','Bowery Farming',2015,2024,'Food & Agriculture','United States',['unit-economics'],
  (472000000,'USD','The company raised a total of $472 million','Total'),
  "The largest vertical-farming operation in the US, selling leafy greens to retailers including Whole Foods and Walmart. High energy and operating costs made the model hard to sustain, and it shut down in 2024.",
  "Growing lettuce indoors competes with sunlight, which is free. Check the cost curve, not the story.")
x('AppHarvest','AppHarvest',2018,2023,'Food & Agriculture','United States',['unit-economics','ran-out-of-cash'],None,
  "An Appalachian indoor-agriculture company that built giant greenhouses and went public via SPAC. It filed for Chapter 11 bankruptcy on July 24, 2023, and its greenhouses were sold off.",
  "Capital-heavy agriculture needs yields that match the spreadsheet in year one.")
x('Katerra','Katerra',2015,2021,'Real Estate & Construction','United States',['premature-scaling','unit-economics'],
  (2000000000,'USD',"Softbank's Vision Fund had reportedly invested more than $2 billion in Katerra in total",'SoftBank total (more than)'),
  "A construction-technology company that tried to own the whole building process, from design to off-site factories. Despite more than $2 billion from SoftBank's Vision Fund, it filed for bankruptcy in 2021.",
  "Vertical integration in a low-margin industry multiplies fixed costs before it saves any.")

# ---------- Enterprise, telecom & dot-com ----------
x('Excite@Home','Excite@Home',1996,2002,'Enterprise & Dev Tools','United States',['market-crash','founder-conflict'],
  (100000000,'USD','Excite@Home announced that it had raised $100 million in fresh financing','Late financing (2001)'),
  "A high-speed cable-internet provider that merged with web portal Excite at the peak of the bubble. It served 4.1 million subscribers at its peak but filed for bankruptcy in 2001.",
  "A merger of a utility and a media company combines two cultures and two burn rates.")
x('Humane Inc.','Humane',2018,2025,'Consumer Hardware','United States',['product-failure','acquired-and-shut'],
  (230000000,'USD','By November 2023, the company had raised $230 million','Total (by 2023)'),
  "A company founded by former Apple staff that built the AI Pin, a screenless wearable assistant. The device shipped in April 2024 to poor reviews, and HP bought the company's assets and shut down the product in 2025.",
  "A new device category must beat the phone already in the user's pocket at something specific.")
x('Convoy (company)','Convoy',2015,2023,'Logistics','United States',['market-crash','ran-out-of-cash'],
  (400000000,'USD','In 2019, Convoy raised $400 million','One round (2019)'),
  "A Seattle digital freight-brokerage company. As the trucking market slumped and funding dried up, it shut down in November 2023; Flexport acquired its technology.",
  "Brokerage margins compress in downturns. Keep enough runway for the bottom of the cycle.")
x('Fast','Fast',2019,2022,'Fintech & Crypto','United States',['unit-economics','ran-out-of-cash'],
  (124000000,'USD',"The investment brings Fast's total funding to $124 million",'Total'),
  "A one-click checkout startup led by Domm Holland, backed by Stripe. Reports said its 2021 revenue was only about $600,000 against a heavy burn rate; it shut down in April 2022.",
  "Hiring ahead of revenue is a bet that revenue will catch up. Track burn multiple monthly.")
x('IRL','IRL',2016,2023,'Social & Consumer Apps','United States',['fraud'],
  (170000000,'USD','said it raised $170 million in a funding round led by SoftBank','Series C'),
  "A group-messaging and events app valued at $1.17 billion in 2021. An internal investigation found that 95% of its users were 'automated or from bots', and it shut down in June 2023; the SEC charged its founder with fraud in 2024.",
  "Paid installs are not organic growth. Investors and boards must see how users were acquired.")
