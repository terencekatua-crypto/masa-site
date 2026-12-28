#!/usr/bin/env python3
"""Builds the pages. Edit the words here, then run:  python3 build.py
Settings, questions, events, partners, reports and extra photos live in data/content.json."""
import html, json, re, pathlib

ROOT = pathlib.Path(__file__).parent
content = json.loads((ROOT / "data/content.json").read_text(encoding="utf-8"))
counties = json.loads((ROOT / "data/counties.json").read_text(encoding="utf-8"))
S = content["settings"]
WA, MAIL = S["whatsapp"], S["email"]

def t(en, sw):
    """A piece of text in English with its Kiswahili version."""
    return f'<span data-sw="{html.escape(sw)}">{en}</span>'

SIZES = {'consent': (1100, 867), 'elders': (1200, 666), 'handingout': (1400, 933), 'marcella': (342, 427), 'meeting': (1400, 1050), 'molly': (398, 446), 'newbooks': (1100, 870), 'opening': (1450, 960), 'sixsiblings': (714, 1141), 'student': (740, 925), 'students': (1400, 934), 'supplies': (1200, 891), 'visitor': (1400, 934)}

def pic(name, alt, alt_sw, cap, cap_sw, cls="", eager=False):
    """A photo that opens full screen when pressed."""
    lazy = "" if eager else 'loading="lazy"'
    return (f'<button class="zoom {cls}" type="button" aria-label="Enlarge photo: {html.escape(alt)}" '
            f'data-cap="{html.escape(cap)}" data-cap-sw="{html.escape(cap_sw)}">'
            f'<img src="photos/{name}.webp" width="{SIZES[name][0]}" height="{SIZES[name][1]}" alt="{html.escape(alt)}" data-alt-sw="{html.escape(alt_sw)}" {lazy}></button>')

def film(name, start, end, label, cap, cap_sw):
    """A video. It plays the best part silently (start to end); the button plays all of it with sound."""
    return f'''<figure class="film" data-start="{start}" data-end="{end}">
 <video src="videos/{name}.mp4" poster="videos/{name}.webp" preload="none" playsinline controls aria-label="{html.escape(label)}"></video>
 <figcaption>{t(cap, cap_sw)}</figcaption>
</figure>'''

NAV = [("index.html#kilifi", "Why Kilifi", "Kwa nini Kilifi"),
       ("index.html#work", "Our work", "Kazi yetu"),
       ("index.html#story", "Six siblings", "Ndugu sita"),
       ("index.html#about", "About us", "Kutuhusu"),
       ("index.html#involved", "Get involved", "Shiriki")]

ICON_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/></svg>'
ICON_ACCESS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.5" r="1.8"/><path d="M4 8.5l8 1.5 8-1.5M12 10v5m0 0-3.5 6M12 15l3.5 6"/></svg>'

def header():
    links = "".join(f'<a href="{u}">{t(a, b)}</a>' for u, a, b in NAV)
    return f'''<a class="skip" href="#main">{t("Skip to content", "Ruka hadi maudhui")}</a>
<header class="top">
 <a class="brand" href="index.html"><img src="images/logo-mark.svg" alt="MASA home" width="58" height="40"><span><b>MASA</b><small>Elimu Kwa Neema</small></span></a>
 <nav id="menu" aria-label="Main">{links}
  <button class="menu-only" data-open="search">{t("Search", "Tafuta")}</button>
  <button class="menu-only" data-open="access">{t("Reading settings", "Mipangilio ya usomaji")}</button></nav>
 <div class="tools">
  <button class="icon wide-only" data-open="search" aria-label="Search" data-sw-label="Tafuta">{ICON_SEARCH}</button>
  <button class="icon wide-only" data-open="access" aria-label="Reading settings" data-sw-label="Mipangilio ya usomaji">{ICON_ACCESS}</button>
  <button class="lang" id="lang" lang="sw">Kiswahili</button>
  <a class="btn give-top" href="give.html">{t("Donate", "Changia")}</a>
  <button class="icon burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
 </div>
</header>'''

FOOTER = f'''<footer>
 <blockquote>{t("Learn to do right; seek justice. Defend the oppressed. Take up the cause of the fatherless; plead the case of the widow.", "Jifunzeni kutenda mema; takeni hukumu na haki; wasaidieni walioonewa; mpatieni yatima haki yake; mteteeni mjane.")}<cite>{t("Isaiah 1:17", "Isaya 1:17")}</cite></blockquote>
 <div class="cols">
  <div><img src="images/logo-mark.svg" alt="" width="96" height="67" class="footmark"><p>{t("Education by grace, for children and families in rural Kilifi.", "Elimu kwa neema, kwa watoto na familia vijijini Kilifi.")}</p></div>
  <div><h2>{t("Talk to us", "Wasiliana nasi")}</h2>
   <p><a data-wa href="https://wa.me/{WA}">{t("Message us on WhatsApp", "Tutumie ujumbe WhatsApp")}</a><br><a href="tel:+254722755976">+254 722 755 976</a><br><a href="tel:+48794539381">+48 794 539 381</a><br><a href="mailto:{MAIL}">{MAIL}</a><br>Obed Edom, Syokimau, Machakos</p></div>
  <div><h2>{t("Follow and share", "Fuatilia na usambaze")}</h2>
   <p><a href="https://www.facebook.com/share/1CeLJMGQpw/">Facebook</a><br><a href="https://www.instagram.com/masaelimukwaneema">Instagram</a><br><a href="https://www.tiktok.com/@elimu.kwa.neema">TikTok</a><br><button class="linklike" type="button" data-share>{t("Share this page", "Sambaza ukurasa huu")}</button><br><a href="privacy.html">{t("Privacy policy", "Sera ya faragha")}</a></p></div>
 </div>
</footer>
<div class="dock"><a class="btn pale" data-wa href="https://wa.me/{WA}">{t("WhatsApp us", "Tuandikie WhatsApp")}</a><a class="btn" href="give.html" data-open="quick">{t("Donate to a child", "Changia mtoto")}</a></div>
<!--quick--><dialog id="search" aria-label="Search"><form method="dialog"><button class="close">{t("Close", "Funga")}</button></form>
 <label for="q">{t("Search this website", "Tafuta kwenye tovuti")}</label><input id="q" type="search" autocomplete="off"><ul id="results" aria-live="polite"></ul></dialog>
<dialog id="access" aria-label="Reading settings"><form method="dialog"><button class="close">{t("Close", "Funga")}</button></form>
 <h2>{t("Make reading easier", "Rahisisha usomaji")}</h2>
 <button class="toggle" data-pref="big" aria-pressed="false">{t("Larger text", "Maandishi makubwa")}</button>
 <button class="toggle" data-pref="contrast" aria-pressed="false">{t("Stronger contrast", "Rangi zinazoonekana zaidi")}</button>
 <button class="toggle" data-pref="still" aria-pressed="false">{t("Stop movement", "Zima mwendo")}</button>
 <button class="toggle" data-pref="lite" aria-pressed="false">{t("Save data (hide photos, do not autoplay)", "Okoa data (ficha picha)")}</button></dialog>
<dialog id="lightbox" aria-label="Photo">
 <form method="dialog"><button class="close">{t("Close", "Funga")}</button></form>
 <figure><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt=""><figcaption></figcaption></figure>
 <div class="steps"><button type="button" data-go="-1">{t("Previous photo", "Picha iliyotangulia")}</button><span></span><button type="button" data-go="1">{t("Next photo", "Picha inayofuata")}</button></div>
</dialog>'''

def giving_strip(ident="strip"):
    return f'''<form class="strip" id="{ident}" action="give.html">
 <fieldset class="cur"><legend>{t("Give in", "Changia kwa")}</legend><div class="slide">
  <label><input type="radio" name="cur" value="KES" checked><span>KSh</span></label><label><input type="radio" name="cur" value="USD"><span>US$</span></label></div></fieldset>
 <fieldset class="amounts"><legend>{t("Choose an amount", "Chagua kiasi")}</legend><div data-amounts></div></fieldset>
 <label class="other">{t("Or type your own", "Au andika kiasi chako")}<input name="other" type="number" inputmode="numeric" min="1"></label>
 <button class="btn" data-givelabel>{t("Continue to donate", "Endelea kuchangia")}</button>
</form>'''

# the panel that pulls up from the bottom of a phone screen
QUICK = f'''<dialog id="quick" aria-labelledby="quick-title"><div class="grab"><span aria-hidden="true"></span></div>
 <form method="dialog"><button class="close">{t("Close", "Funga")}</button></form>
 <h2 id="quick-title">{t("Give to a child's schooling", "Changia elimu ya mtoto")}</h2>
 {giving_strip("quickgive")}
</dialog>'''
FOOTER = FOOTER.replace("<!--quick-->", QUICK)

# ---------- the opening book ----------
SPREADS = [
 ("opening", "A large group of children in maroon MASA shirts with their families and the MASA team in Kilifi", "Kundi kubwa la watoto waliovaa fulana za MASA pamoja na familia zao na timu ya MASA", "Outreach day in Kilifi.", "Siku ya ziara Kilifi."),
 ("students", "Students in MASA shirts holding new exercise books, with parents and the team standing behind them", "Wanafunzi wenye madaftari mapya, wazazi na timu wamesimama nyuma yao", "New books, and the grown-ups standing behind them.", "Vitabu vipya, na watu wazima wakiwa nyuma yao."),
 ("visitor", "A visitor standing to speak to families seated in a circle outdoors", "Mgeni akizungumza na familia zilizoketi kwa mduara nje", "Visitors sit and listen with us.", "Wageni huketi na kusikiliza pamoja nasi."),
]

def book():
    first = SPREADS[0]
    pages = json.dumps([{"src": f"photos/{n}.webp", "alt": a, "altSw": b, "cap": c, "capSw": d} for n, a, b, c, d in SPREADS])
    def half(side):
        alt = html.escape(first[1]) if side == "l" else ""
        return f'<div class="page {side}"><img src="photos/{first[0]}.webp" alt="{alt}"></div>'
    return f'''<figure class="bookwrap">
 <div class="book" id="book" data-pages="{html.escape(pages)}">{half("l")}{half("r")}</div>
 <svg class="pages-edge" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
  <path d="M4 4C160-6 370-4 500 20C630-4 840-6 996 4" stroke="#fff" opacity=".8"/><path d="M4 16C160 6 370 8 500 30C630 8 840 6 996 16" stroke="#fff" opacity=".45"/><path d="M4 30C180 20 390 20 470 34Q500 46 530 34C610 20 820 20 996 30" stroke="#ff8a9d" stroke-width="5"/></svg>
 <figcaption><button type="button" data-turn="-1">{t("Previous page", "Ukurasa uliopita")}</button><span id="bookcap" aria-live="polite">{first[3]}</span><button type="button" data-turn="1">{t("Turn the page", "Fungua ukurasa")}</button></figcaption>
</figure>'''

# ---------- Kenya map and county chart ----------
NATIONAL = counties["national"]
CS = counties["counties"]
KIL = next(c for c in CS if c["name"] == "Kilifi")
WORSE = sum(c["rate"] > KIL["rate"] for c in CS)
assert WORSE == 10, "The wording about Kilifi's rank needs updating"

def shade(r):
    stops = [(20, "#f4dde0"), (35, "#e3a9b1"), (48, "#c96374"), (60, "#a4243c"), (101, "#5a0b1d")]
    return next(col for top, col in stops if r < top)

def kenya_map():
    paths = ""
    for c in CS:
        ident = ' id="kilifi-shape"' if c is KIL else ""
        paths += f'<path d="{c["path"]}" fill="{shade(c["rate"])}"{ident}><title>{html.escape(c["name"])}: {c["rate"]}%</title></path>'
    return f'''<svg id="kenya" viewBox="{counties["viewBox"]}" role="img" aria-label="Map of Kenya's 47 counties shaded by the share of people below the poverty line. Kilifi, on the coast, is at {KIL["rate"]} percent.">
 <g stroke="#fff" stroke-width=".7" stroke-linejoin="round">{paths}</g><use href="#kilifi-shape" class="ring"/><text class="tag" text-anchor="end">Kilifi</text></svg>'''

def county_chart():
    order = sorted(CS, key=lambda c: -c["rate"])
    top = order[0]["rate"]
    bars = rows = ""
    for c in order:
        cls = []
        label = ""
        if c is KIL:
            cls.append("kil")
        if c is order[0]:
            cls.append("b-first")
        if c is order[-1]:
            cls.append("b-last")
        if cls:
            label = f'<b>{c["name"]} {c["rate"]:.0f}%</b>'
        bars += f'<i class="{" ".join(cls)}" style="--v:{c["rate"] / top:.3f}" data-t="{html.escape(c["name"])}: {c["rate"]}%">{label}</i>'
        mark = ' class="kil"' if c is KIL else ""
        rows += f'<li{mark}><span>{html.escape(c["name"])}</span> <span>{c["rate"]}%</span></li>'
    return f'''<div class="chart">
 <div class="bars" style="--nat:{NATIONAL / top:.3f}" role="img" aria-label="All 47 counties from poorest to least poor. Kilifi is eleventh, at {KIL["rate"]} percent, above the national figure of {NATIONAL} percent.">{bars}<span class="nat"><span>{t(f"All Kenya {NATIONAL:.0f}%", f"Kenya nzima {NATIONAL:.0f}%")}</span></span></div>
 <p class="readout" id="readout" aria-hidden="true">{t("Point at or tap a bar to name the county.", "Gusa mstari kuona jina la kaunti.")}</p>
 <details><summary>{t("See all 47 counties as a list", "Tazama kaunti zote 47 kama orodha")}</summary><ol class="ranks">{rows}</ol></details>
</div>'''

def compare(label, label_sw, k, n, unit, year, top):
    return f'''<div class="cmp"><h4>{t(label, label_sw)} <small>({year})</small></h4>
 <p class="kil"><span>Kilifi</span><i style="--v:{k / top:.3f}"></i><b>{k}{unit}</b></p>
 <p><span>{t("All Kenya", "Kenya nzima")}</span><i style="--v:{n / top:.3f}"></i><b>{n}{unit}</b></p></div>'''

CHAIR = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true">
 <symbol id="chair" viewBox="0 0 24 32"><path style="fill:var(--chair)" d="M5 3q7-3 14 0l-1 14H6ZM4 18h16v3H4Zm1 3h2.6L6.4 31H4Zm11.4 0H19l1 10h-2.4Z"/></symbol>
 <symbol id="seated" viewBox="0 0 24 32"><path style="fill:var(--chair)" d="M5 3q7-3 14 0l-1 14H6ZM4 18h16v3H4Zm1 3h2.6L6.4 31H4Zm11.4 0H19l1 10h-2.4Z"/><circle style="fill:#4a2b20" cx="12" cy="8" r="4.6"/><path style="fill:#96102a" d="M6 22q0-10 6-10t6 10Z"/></symbol>
</svg>'''

def give_link(purpose, en, sw):
    return f'<a class="btn pale" href="give.html?for={purpose}">{t(en, sw)}</a>'

def stage(media, title, title_sw, body, body_sw, action, cls=""):
    return f'''<article class="stage {cls}">
 <svg class="leaf-mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/><path class="vein" d="M4 36 28 12"/></svg>
 <div class="media">{media}</div>
 <div class="text"><h3>{t(title, title_sw)}</h3><p>{t(body, body_sw)}</p>{action}</div></article>'''

STAGES = (
 stage(pic("sixsiblings", "Six children in new pink school uniforms inside a uniform shop", "Watoto sita wakiwa na sare mpya za pinki dukani", "New uniforms, fitted at the shop.", "Sare mpya, zikipimwa dukani.", "tall"),
   "A uniform, and the fees to wear it to class", "Sare, na karo ya kuivaa darasani",
   "A uniform is more than cloth. It tells a child, and everyone watching, that this child belongs in school. We pay school fees, provide uniforms and help students find a place in a good secondary or vocational school.",
   "Sare ni zaidi ya kitambaa. Inamwambia mtoto na kila anayemtazama kwamba mtoto huyu anastahili kuwa shuleni. Tunalipa karo, tunatoa sare na kusaidia wanafunzi kupata nafasi katika shule nzuri ya sekondari au ya ufundi.",
   give_link("School fees", "Give towards school fees", "Changia karo"))
 + stage(pic("newbooks", "A boy in a maroon MASA shirt receiving new exercise books and pens", "Mvulana akipokea madaftari na kalamu mpya", "Exercise books and pens, handed over one child at a time.", "Madaftari na kalamu, mtoto mmoja baada ya mwingine."),
   "Books of their own, and someone who listens", "Vitabu vyao wenyewe, na mtu wa kuwasikiliza",
   "Nobody can copy notes without a book. We give learning materials, and we stay close with mentorship and coaching as each student grows, all the way into college and work.",
   "Huwezi kuandika masomo bila daftari. Tunatoa vifaa vya masomo, na tunabaki karibu kwa ushauri na uelekezi kila mwanafunzi anapokua, hadi chuoni na kazini.",
   give_link("Uniforms and stationery", "Give towards books and uniforms", "Changia vitabu na sare"), "rev")
 + stage(pic("student", "A young woman in a maroon MASA shirt smiling, holding a book and a MASA bag", "Msichana mwenye fulana ya MASA akitabasamu, ameshika daftari na mfuko", "Holding her new books.", "Ameshika vitabu vyake vipya.", "tall"),
   "Young mothers get a second start", "Akina mama wachanga wanaanza upya",
   "Becoming a mother should not be the end of learning. Young mothers get vocational training and hygiene supplies, while their children are cared for and begin early learning.",
   "Kuwa mama hakupaswi kuwa mwisho wa kusoma. Akina mama wachanga hupata mafunzo ya ufundi na vifaa vya usafi, huku watoto wao wakitunzwa na kuanza elimu ya awali.",
   give_link("Young mothers", "Give towards young mothers", "Changia akina mama wachanga"))
 + stage(pic("supplies", "A woman speaking beside a table of food and household supplies", "Mwanamke akizungumza kando ya meza ya vyakula na vifaa vya nyumbani", "Food and household supplies, ready to go home.", "Vyakula na vifaa vya nyumbani, tayari kwenda nyumbani.")
   + film("food", 23.8, 35, "Video of supplies being handed to families", "Handing supplies to families.", "Kugawa vifaa kwa familia."),
   "A home that can hold the child up", "Nyumba inayomtegemeza mtoto",
   "Hunger ends a school day too. So does a leaking roof. We help families with food and shelter, support parents to earn a living, and ask those who finish to give back.",
   "Njaa nayo hukatiza masomo. Paa linalovuja pia. Tunasaidia familia kwa chakula na makazi, tunawasaidia wazazi kupata kipato, na tunawaomba wanaohitimu warudishe kwa jamii.",
   give_link("School meals", "Give towards meals", "Changia chakula"), "rev pair"))

def founder(img, name, short_en, short_sw, more):
    first = name.split()[0]
    return f'''<article class="founder">{pic(img, "Portrait of " + name, "Picha ya " + name, name, name, "portrait")}
 <div><h4>{name}</h4><p>{t(short_en, short_sw)}</p><details><summary>{t("Read more about " + first, "Soma zaidi kuhusu " + first)}</summary><p lang="en">{more}</p></details></div></article>'''

VALUES = [("Compassion", "Huruma", "We feel it, and then we act on it.", "Tunaguswa, kisha tunatenda."),
          ("Equity", "Usawa", "Every child gets a fair chance to thrive.", "Kila mtoto apate nafasi sawa ya kustawi."),
          ("Hope", "Tumaini", "We help children see what is possible for them.", "Tunawasaidia watoto kuona kinachowezekana kwao."),
          ("Holistic Kingdom living", "Maisha kamili ya Ufalme", "Mind, spirit, dignity and purpose grow together.", "Akili, roho, heshima na kusudi hukua pamoja.")]
VALUE_HTML = "".join(f"<div><dt>{t(a, b)}</dt><dd>{t(c, d)}</dd></div>" for a, b, c, d in VALUES)

INDEX = f'''<section class="hero" id="home">
 <div class="words">
  <h1>{t("A school place, by grace and not by privilege.", "Nafasi shuleni, kwa neema wala si kwa upendeleo.")}</h1>
  <div><p>{t("In rural Kilifi, a child's schooling can stop for want of fees, a uniform or a meal. We stay with that child and that family, so the learning goes on.", "Vijijini Kilifi, masomo ya mtoto yanaweza kukatika kwa kukosa karo, sare au chakula. Tunabaki na mtoto huyo na familia yake, ili masomo yaendelee.")}</p>
  <p class="actions"><a class="btn sun" href="give.html">{t("Donate to a child's schooling", "Changia elimu ya mtoto")}</a><a class="btn ghost" href="#kilifi">{t("See why Kilifi", "Tazama kwa nini Kilifi")}</a></p></div>
 </div>
 {book()}
 {giving_strip()}
</section>

<section class="who" id="who">
 <div class="wrap split">
  <div>
   <h2 class="ink">{t("No child should be sent home for being poor.", "Hakuna mtoto anayepaswa kurudishwa nyumbani kwa sababu ya umaskini.")}</h2>
   <p class="lead">{t("MASA began with two sisters and a few students who were eager to study. That hunger to learn is still where everything starts.", "MASA ilianza na dada wawili na wanafunzi wachache waliotamani kusoma. Kiu hiyo ya kujifunza bado ndiyo mwanzo wa kila kitu.")}</p>
   <p>{t("Today we pay school fees, buy uniforms and books, mentor students, train young mothers and help families with food and shelter. We are a Christian, community-driven group, and our name says how we give: education by grace. It is offered, not earned.", "Leo tunalipa karo, tunanunua sare na vitabu, tunawashauri wanafunzi, tunawafundisha akina mama wachanga na kusaidia familia kwa chakula na makazi. Sisi ni kikundi cha Kikristo kinachoendeshwa na jamii, na jina letu linaeleza tunavyotoa: elimu kwa neema. Inatolewa, haidaiwi.")}</p>
   <p><a class="btn pale" href="#work">{t("See what we do", "Tazama tunachofanya")}</a></p>
  </div>
  {film("day", 36.4, 48.4, "Video of an outreach day in Kilifi", "One day with the families: books, a wheelchair, singing.", "Siku moja na familia: vitabu, kiti cha magurudumu, na nyimbo.")}
 </div>
</section>

<section class="kilifi" id="kilifi">
 <div class="wrap">
  <h2>{t("Why Kilifi", "Kwa nini Kilifi")}</h2>
  <div class="scrolly">
   <div class="tales">
    <div class="tale"  data-view="kenya"><h3>{t("Kenya has 47 counties.", "Kenya ina kaunti 47.")}</h3><p>{t("The darker the county, the more of its people live below the poverty line.", "Kaunti ikiwa na rangi iliyokolea, watu wengi zaidi wanaishi chini ya mstari wa umaskini.")}</p></div>
    <div class="tale" data-view="kilifi"><h3>{t("Here is Kilifi, on the coast.", "Hii ni Kilifi, pwani.")}</h3><p>{t("Palm trees, red earth and houses of coral stone. This is where our children live and learn.", "Minazi, udongo mwekundu na nyumba za mawe ya matumbawe. Hapa ndipo watoto wetu wanaishi na kusoma.")}</p></div>
    <div class="tale" data-view="near"><h3>{t("More than half of its people are poor.", "Zaidi ya nusu ya watu wake ni maskini.")}</h3><p>{t(f"53 in every 100 people in Kilifi live below the poverty line. Across Kenya it is about 40. Only {WORSE} of the 47 counties are worse off.", f"Watu 53 kati ya 100 Kilifi wanaishi chini ya mstari wa umaskini. Kote Kenya ni takriban 40. Ni kaunti {WORSE} tu kati ya 47 zilizo katika hali mbaya zaidi.")}</p></div>
   </div>
   <div class="tale-nav"><button type="button" data-tale="-1">{t("Back", "Rudi")}</button><span id="talecount" aria-live="polite">1 / 3</span><button type="button" data-tale="1">{t("Next", "Endelea")}</button></div>
   <div class="stick">{kenya_map()}
    <p class="key" aria-hidden="true"><span>{t("Fewer poor", "Maskini wachache")}</span><i style="background:#f4dde0"></i><i style="background:#e3a9b1"></i><i style="background:#c96374"></i><i style="background:#a4243c"></i><i style="background:#5a0b1d"></i><span>{t("More poor", "Maskini wengi")}</span></p></div>
  </div>

  <h3 class="mid">{t("Where Kilifi stands among all 47 counties", "Kilifi ilipo kati ya kaunti zote 47")}</h3>
  {county_chart()}
  <p class="source">{t("Source:", "Chanzo:")} <a href="https://www.knbs.or.ke/wp-content/uploads/2024/10/The-Kenya-Poverty-Report-2022.pdf">KNBS, The Kenya Poverty Report 2022</a>. {t("Map outlines: svg-maps, CC BY 4.0.", "Ramani: svg-maps, CC BY 4.0.")}</p>

  <div class="room-block">{CHAIR}
   <h3 class="mid">{t("In Kilifi, most children of secondary age are not in secondary school.", "Kilifi, watoto wengi wenye umri wa sekondari hawako shule ya sekondari.")}</h3>
   <div class="split top-align">
    <div>
     <p class="count"><b id="count">31</b> <span>{t("of every 100", "kati ya 100")}</span></p>
     <p class="chairline" id="chairline" aria-live="polite"></p>
     <div class="switch" role="group" aria-label="Compare">
      <button type="button" aria-pressed="true" data-n="31" data-en="31 children in Kilifi are enrolled in secondary school. The other chairs are empty." data-swt="Watoto 31 Kilifi wamesajiliwa shule ya sekondari. Viti vingine viko tupu.">Kilifi</button>
      <button type="button" aria-pressed="false" data-n="54" data-en="Across Kenya, 54 children of the same age are enrolled." data-swt="Kote Kenya, watoto 54 wa umri huo wamesajiliwa.">{t("All of Kenya", "Kenya nzima")}</button>
     </div>
     <div class="room" id="room" aria-hidden="true"></div>
    </div>
    <div>{pic("meeting", "Families and students seated on blue chairs under palm trees at a community meeting", "Familia na wanafunzi wameketi kwenye viti vya bluu chini ya minazi", "A community meeting under the palms.", "Mkutano wa jamii chini ya minazi.", "soft")}
     {compare("Move from primary to secondary", "Wanaotoka msingi kwenda sekondari", 81.4, 86.1, "%", 2020, 100)}
     {compare("Average years in school", "Wastani wa miaka shuleni", 6.7, 7.8, "", 2014, 10)}
    </div>
   </div>
   <p class="source">{t("Source:", "Chanzo:")} <a href="https://kippra.or.ke/wp-content/uploads/2024/09/Kilifi-County-Labour-Productivity.pdf">KIPPRA Policy Brief 45/2023-2024</a>. {t("Secondary enrolment is the net rate for 2020; some older children are still in primary school.", "Usajili wa sekondari ni kiwango halisi cha 2020; baadhi ya watoto wakubwa bado wako shule ya msingi.")}</p>
  </div>
 </div>
</section>

<section class="work curve" id="work">
 <div class="wrap">
  <h2>{t("From the first uniform to the first job", "Kutoka sare ya kwanza hadi kazi ya kwanza")}</h2>
  <div class="tree" id="tree"><span class="trunk" aria-hidden="true"></span>{STAGES}</div>
 </div>
</section>

<section class="story curve" id="story">
 <div class="wrap split">
  {film("siblings", 0, 17, "Video: six siblings who were often sent home now have a new beginning", "Their story, in seventeen seconds.", "Hadithi yao, kwa sekunde kumi na saba.")}
  <div>
   <h2>{t("Six siblings. One new beginning.", "Ndugu sita. Mwanzo mmoja mpya.")}</h2>
   <p class="lead">{t("They were often sent home, and only called back when donors visited.", "Walirudishwa nyumbani mara kwa mara, na kuitwa tena tu wafadhili walipotembelea.")}</p>
   <p class="lead">{t("Today they have a new beginning.", "Leo wana mwanzo mpya.")}</p>
   <p>{t("Imagine watching your friends walk into class while you walk home. Then imagine six of you, from one family. A child in that place needs someone who will still be there next term.", "Fikiria kuwaona marafiki wako wakiingia darasani huku wewe ukirudi nyumbani. Kisha fikiria mko sita, kutoka familia moja. Mtoto katika hali hiyo anahitaji mtu atakayekuwepo hata muhula ujao.")}</p>
   <p><a class="btn" href="give.html">{t("Help keep a child in class", "Saidia mtoto abaki darasani")}</a></p>
  </div>
 </div>
</section>

<section class="stories" id="stories" hidden><div class="wrap"><h2>{t("In their own words", "Kwa maneno yao wenyewe")}</h2><div id="storylist"></div></div></section>

<section class="about curve" id="about">
 <div class="wrap">
  <div class="split">
   <div>
    <p class="letters" aria-label="MA from Mary, SA from Samuel"><span><b>MA</b>ry</span> <span><b>SA</b>muel</span></p>
    <h2>{t("Named for our parents", "Jina la wazazi wetu")}</h2>
    <p class="lead">{t("Sisters Molly and Marcella Abudho began MASA in honour of their late parents, Mary and Samuel.", "Dada Molly na Marcella Abudho walianzisha MASA kwa heshima ya wazazi wao marehemu, Mary na Samuel.")}</p>
    <p>{t("What started with a few eager students now reaches their families too, because a child does not learn alone.", "Kilichoanza na wanafunzi wachache wenye hamu sasa kinafikia familia zao pia, kwa sababu mtoto hasomi peke yake.")}</p>
   </div>
   {pic("elders", "Three women and a man of the MASA community seated and standing beside a stone wall", "Wanawake watatu na mwanamume mmoja wa jamii ya MASA kando ya ukuta wa mawe", "A gathering beside the coral stone wall.", "Mkutano kando ya ukuta wa mawe.", "soft")}
  </div>

  <div class="purpose">
   <div><h3>{t("Our mission", "Dhamira yetu")}</h3><p>{t("To empower children through quality education and a supportive family environment, guided by holistic Kingdom living.", "Kuwawezesha watoto kupitia elimu bora na mazingira ya kifamilia yenye msaada, tukiongozwa na maisha kamili ya Ufalme.")}</p></div>
   <div><h3>{t("Our vision", "Maono yetu")}</h3><p>{t("To sow the seeds of God's truth in rural communities through education and sustainable livelihood support.", "Kupanda mbegu za kweli ya Mungu katika jamii za vijijini kupitia elimu na njia endelevu za kipato.")}</p></div>
  </div>

  <h3 class="mid">{t("Every child matters in God's plan. So we hold to four things.", "Kila mtoto ni muhimu katika mpango wa Mungu. Kwa hiyo tunashikilia mambo manne.")}</h3>
  <dl class="values">{VALUE_HTML}</dl>

  <h3 class="mid">{t("Our founders", "Waanzilishi wetu")}</h3>
  <div class="founders">
  {founder("molly", "Molly Abudho Katei", "Co-founder. Brings project planning and workforce management experience from across the Middle East and Africa.", "Mwanzilishi mwenza. Ana uzoefu wa kupanga miradi na usimamizi wa wafanyakazi Mashariki ya Kati na Afrika.", "Molly holds a Master's in Project Planning and Management from the University of Nairobi and a Bachelor's in Business Administration (Marketing) from Kenya Methodist University. She has served in senior roles at a leading global technology company, earning several Service Excellence Awards. Her leadership is grounded in faith, resilience and service.")}
  {founder("marcella", "Marcella Riwo Abudho", "Co-founder. An academic and community leader, lecturing at Pwani University and studying for a doctorate in Szczecin.", "Mwanzilishi mwenza. Msomi na kiongozi wa jamii, mhadhiri Chuo Kikuu cha Pwani na mwanafunzi wa uzamivu Szczecin.", "Marcella is a doctoral candidate in management and quality sciences at the University of Szczecin. She holds an MBA in Strategic Management and a First Class Bachelor's in Business Management and IT from Kabarak University, and has published in international journals.")}
  </div>

  <div class="split protect" id="protect">
   {pic("consent", "A parent's hands filling in MASA's photo and story consent form, written in Kiswahili", "Mikono ya mzazi ikijaza fomu ya ridhaa ya picha na hadithi ya MASA", "The consent form, in Kiswahili. Names are blurred.", "Fomu ya ridhaa. Majina yamefichwa.", "soft")}
   <div><h3>{t("Their story is theirs", "Hadithi yao ni yao")}</h3>
    <p>{t("We ask parents to sign a consent form, in Kiswahili, before we use their child's photo, video or story.", "Tunawaomba wazazi wasaini fomu ya ridhaa, kwa Kiswahili, kabla ya kutumia picha, video au hadithi ya mtoto wao.")}</p>
    <p>{t("If you are a parent or guardian and want something removed, tell us and we will take it down.", "Ikiwa wewe ni mzazi au mlezi na unataka kitu kiondolewe, tuambie nasi tutakiondoa.")}</p></div>
  </div>
 </div>
</section>

<section class="involved curve" id="involved">
 <div class="wrap">
  <h2>{t("Come and stand with us", "Njoo usimame nasi")}</h2>
  <p class="lead">{t("Teach something you know. Mentor a student. Visit. Or bring your whole organisation.", "Fundisha unachokijua. Mshauri mwanafunzi. Tutembelee. Au njoo na shirika lako zima.")}</p>
  <div class="invite">
   <form class="send paper" data-subject="Volunteer or partner application" novalidate>
    <label>{t("Your name", "Jina lako")}<input name="name" autocomplete="name" required></label>
    <label>{t("Phone or email", "Simu au barua pepe")}<input name="contact" required></label>
    <label>{t("How would you like to help?", "Ungependa kusaidia vipi?")}<select name="help"><option value="Volunteer">{t("Volunteer", "Kujitolea")}</option><option value="Mentor a student">{t("Mentor a student", "Kumshauri mwanafunzi")}</option><option value="Partner as an organisation">{t("Partner as an organisation", "Ushirikiano wa shirika")}</option></select></label>
    <button class="btn">{t("Send my application", "Tuma maombi yangu")}</button><p class="status" role="status"></p>
   </form>
   {pic("handingout", "Volunteers and families packing bags of books and supplies", "Wajitoleaji na familia wakipakia mifuko ya vitabu na vifaa", "Many hands pack the bags.", "Mikono mingi hupakia mifuko.", "soft fill")}
   {film("dance", 22.3, 32, "Video of families and visitors singing and dancing", "Singing and dancing together.", "Kuimba na kucheza pamoja.")}
  </div>
  <form class="send inline" data-subject="Newsletter sign-up" novalidate><label>{t("Hear from us by email", "Pata habari zetu kwa barua pepe")}<input name="email" type="email" autocomplete="email" required></label><button class="btn ghost">{t("Sign me up for updates", "Niandikishe kwa habari")}</button><p class="status" role="status"></p></form>
 </div>
</section>

<section class="extra" id="photos" hidden><div class="wrap"><h2>{t("More from the ground", "Zaidi kutoka mashinani")}</h2><div class="more" id="gallery"></div></div></section>
<section class="extra" id="events-box" hidden><div class="wrap"><h2>{t("Coming up", "Yanayokuja")}</h2><ul class="list" id="events"></ul></div></section>
<section class="extra" id="partners-box" hidden><div class="wrap"><h2>{t("Our partners", "Washirika wetu")}</h2><ul class="list" id="partners"></ul></div></section>
<section class="extra" id="reports" hidden><div class="wrap"><h2>{t("Where your money goes", "Pesa zako zinakwenda wapi")}</h2><ul class="list" id="reportlist"></ul></div></section>

<section class="ask curve">
 <div class="wrap ask-grid">
  <div class="faq" id="faq"><h2>{t("Questions people ask", "Maswali yanayoulizwa")}</h2><div id="faqlist"></div></div>
  <div class="contact" id="contact"><h2>{t("Send us a message", "Tutumie ujumbe")}</h2>
   <p>{t("Ask about sponsoring a child, planning a visit, or anything else.", "Uliza kuhusu kumdhamini mtoto, kupanga ziara, au jambo lolote.")}</p>
   <form class="send paper" data-subject="Website message" novalidate>
    <label>{t("Your name", "Jina lako")}<input name="name" autocomplete="name" required></label>
    <label>{t("Phone or email", "Simu au barua pepe")}<input name="contact" required></label>
    <label>{t("Your message", "Ujumbe wako")}<textarea name="message" rows="3" required></textarea></label>
    <button class="btn">{t("Send my message", "Tuma ujumbe wangu")}</button><p class="status" role="status"></p>
   </form></div>
 </div>
</section>

<section class="last curve">
 <div class="wrap"><h2>{t("Somewhere in Kilifi, a child is waiting to go back to class.", "Mahali fulani Kilifi, mtoto anasubiri kurudi darasani.")}</h2>
  <p><a class="btn sun" href="give.html">{t("Donate to a child's schooling", "Changia elimu ya mtoto")}</a></p></div>
</section>'''

GIVE = f'''<section class="givepage">
 <div class="intro">
  <h1>{t("Help a child stay in school", "Msaidie mtoto abaki shuleni")}</h1>
  <p class="lead">{t("Fees, a uniform, books, a meal. Choose what you want your gift to do.", "Karo, sare, vitabu, chakula. Chagua unachotaka mchango wako ufanye.")}</p>
  {pic("student", "A young woman in a maroon MASA shirt smiling, holding a book and a MASA bag", "Msichana mwenye fulana ya MASA akitabasamu, ameshika daftari na mfuko", "Holding her new books.", "Ameshika vitabu vyake vipya.", "soft givephoto", True)}
  <p><a data-wa href="https://wa.me/{WA}">{t("Questions about giving? Message us on WhatsApp", "Una swali kuhusu kuchangia? Tutumie ujumbe WhatsApp")}</a></p>
 </div>
 <div class="panel">
  <form id="donate" novalidate>
   <p class="closed" id="closed" hidden><b>{t("Online giving is being set up.", "Mfumo wa kuchangia mtandaoni unaandaliwa.")}</b> {t("No money is taken on this page. Tell us what you would like to give and we will reply with how.", "Hakuna pesa inayotozwa kwenye ukurasa huu. Tuambie unachotaka kutoa nasi tutakujibu jinsi ya kufanya.")}</p>
   <fieldset class="cur"><legend>{t("Currency", "Sarafu")}</legend><div class="slide">
    <label><input type="radio" name="cur" value="KES" checked><span>KSh</span></label>
    <label><input type="radio" name="cur" value="USD"><span>US$</span></label></div></fieldset>
   <fieldset class="amounts"><legend>{t("Amount", "Kiasi")}</legend><div data-amounts></div></fieldset>
   <label>{t("Another amount", "Kiasi kingine")}<input name="other" type="number" inputmode="numeric" min="1"></label>
   <label>{t("Use my gift for", "Tumia mchango wangu kwa")}<select name="for">
     <option value="Where most needed">{t("Where it is needed most", "Penye hitaji kubwa zaidi")}</option><option value="School fees">{t("School fees", "Karo")}</option><option value="Uniforms and stationery">{t("Uniforms and stationery", "Sare na vifaa")}</option><option value="School meals">{t("School meals", "Chakula shuleni")}</option><option value="Young mothers">{t("Young mothers", "Akina mama wachanga")}</option></select></label>
   <div id="details">
    <label>{t("Your name", "Jina lako")}<input name="name" autocomplete="name" required></label>
    <label>{t("Email for your receipt", "Barua pepe ya risiti")}<input name="email" type="email" autocomplete="email" required></label>
   </div>
   <p class="note" id="handoff" hidden>{t("You will finish on our Paystack page, and type your amount and details there.", "Utamalizia kwenye ukurasa wetu wa Paystack, na kuandika kiasi na maelezo yako hapo.")}</p>
   <button class="btn wide" data-givelabel>{t("Continue", "Endelea")}</button>
   <a class="btn pale wide" id="bymail" hidden href="mailto:{MAIL}">{t("Send this by email instead", "Tuma hii kwa barua pepe")}</a>
   <p class="status" role="status"></p>
  </form>
  <div id="thanks" hidden tabindex="-1">
   <svg class="sprout" viewBox="0 0 160 150" aria-hidden="true"><path class="stem" d="M80 148C80 110 78 84 80 40"/><path class="l1" d="M79 108C50 110 30 94 26 70c28 0 48 14 53 38Z"/><path class="l2" d="M80 86c2-28 22-44 50-44-2 28-22 44-50 44Z"/><path class="l3" d="M80 44C62 34 58 16 66 2c18 8 24 26 14 42Z"/></svg>
   <h2>{t("Thank you. Your gift went through.", "Asante. Mchango wako umefika.")}</h2>
   <p id="receipt"></p>
   <p>{t("Keep the reference number. If you have a question about this gift, send it to us with that number.", "Hifadhi nambari ya kumbukumbu. Ukiwa na swali kuhusu mchango huu, tutumie pamoja na nambari hiyo.")}</p>
   <p><button class="btn pale" type="button" data-share>{t("Tell a friend about MASA", "Mwambie rafiki kuhusu MASA")}</button></p>
  </div>
 </div>
</section>'''

def p(h, h_sw, en, sw):
    return f"<h2>{t(h, h_sw)}</h2><p>{t(en, sw)}</p>"

PRIVACY = f'''<section class="prose"><h1>{t("Privacy policy", "Sera ya faragha")}</h1>
{p("What we collect", "Tunachokusanya", "Your name, phone or email and message when you write to us, apply to help or sign up for updates, and your name and email when you donate online.", "Jina, simu au barua pepe na ujumbe unapotuandikia, unapoomba kusaidia au kujiandikisha kwa habari, na jina na barua pepe unapochangia mtandaoni.")}
{p("Payments", "Malipo", "When online giving opens, Paystack will process each payment. Card details and M-Pesa PINs never reach this website or MASA.", "Kuchangia mtandaoni kutakapofunguliwa, Paystack itashughulikia kila malipo. Maelezo ya kadi na PIN za M-Pesa hazifikii tovuti hii wala MASA.")}
{p("How we use it", "Tunavyoitumia", "To record your gift, send your receipt and reply to you. We do not sell your details. Form messages are delivered by email, through Web3Forms once that service is switched on.", "Kurekodi mchango wako, kutuma risiti na kukujibu. Hatuuzi maelezo yako. Ujumbe wa fomu huletwa kwa barua pepe, kupitia Web3Forms huduma hiyo ikiwashwa.")}
{p("On your device", "Kwenye kifaa chako", "We remember your language and reading settings in your browser. We set no advertising cookies.", "Tunakumbuka lugha na mipangilio yako ya usomaji kwenye kivinjari. Hatuweki vidakuzi vya matangazo.")}
{p("Photos of children", "Picha za watoto", "If you are a parent or guardian and want a photo or video removed, contact us and we will take it down.", "Ikiwa wewe ni mzazi au mlezi na unataka picha au video iondolewe, wasiliana nasi nasi tutaiondoa.")}
{p("Your choices", "Haki zako", f"Ask to see, correct or delete your details by writing to {MAIL}.", f"Omba kuona, kurekebisha au kufuta maelezo yako kwa kuandikia {MAIL}.")}
</section>'''

PAGES = {"index.html": ("MASA Elimu Kwa Neema: education by grace in Kilifi", INDEX),
         "give.html": ("Donate | MASA Elimu Kwa Neema", GIVE),
         "privacy.html": ("Privacy policy | MASA Elimu Kwa Neema", PRIVACY)}

fallback = json.dumps(content, ensure_ascii=False).replace("</", "<\\/")

# ---------- search index ----------
index = []
for name, (title, body) in PAGES.items():
    for chunk in re.split(r'(?=<(?:section|div)[^>]* id="(?:home|who|kilifi|work|story|about|protect|involved|faq|contact)")', body):
        sid = re.match(r'<(?:section|div)[^>]* id="([\w-]+)"', chunk)
        head = re.search(r'<h[12][^>]*><span data-sw="([^"]*)">(.*?)</span>', chunk)
        if not head:
            continue
        clean = re.sub(r'<svg.*?</svg>|<ol class="ranks">.*?</ol>', " ", chunk, flags=re.S)
        words = re.sub(r"<[^>]+>", " ", clean) + " " + " ".join(re.findall(r'data-sw="([^"]*)"', clean))
        index.append({"u": name + (f"#{sid.group(1)}" if sid else ""), "en": head.group(2), "sw": html.unescape(head.group(1)),
                      "x": html.unescape(" ".join(words.split())).lower()})
(ROOT / "js/search-index.js").write_text("window.SEARCH=" + json.dumps(index, ensure_ascii=False) + ";\n", encoding="utf-8")

for name, (title, body) in PAGES.items():
    (ROOT / name).write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="School fees, uniforms, mentorship and family support for children in rural Kilifi, Kenya.">
<meta property="og:title" content="{title}">
<meta property="og:image" content="https://masaelimu.com/photos/opening.webp">
<meta name="theme-color" content="#4d0a19">
<link rel="icon" href="images/logo-mark.svg" type="image/svg+xml">
<link rel="preload" href="fonts/young-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/style.css">
</head>
<body class="page-{name[:-5]}">
{header()}
<main id="main">
{body}
</main>
{FOOTER}
<script type="application/json" id="fallback">{fallback}</script>
<script src="js/search-index.js" defer></script>
<script src="js/app.js" defer></script>
</body>
</html>
''', encoding="utf-8")

# ---------- old addresses ----------
def redirect(title, script, to):
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><meta name="robots" content="noindex"><script>{script}</script></head>
<body style="font-family:system-ui,sans-serif;padding:24px;background:#fff;color:#231b1d"><p>This page has moved. <a href="{to}">Go to the new page</a>.</p></body></html>
'''
(ROOT / "about.html").write_text(redirect("About us", 'location.replace("index.html#about")', "index.html#about"), encoding="utf-8")
(ROOT / "404.html").write_text(redirect("Page moved | MASA", r'''(function(){
var base=/github\.io$/.test(location.hostname)?"/"+location.pathname.split("/")[1]+"/":"/";
var p=location.pathname.slice(base.length-1).toLowerCase();
var to=/donat|give|sponsor/.test(p)?"give.html":/about|mission|founder|team/.test(p)?"index.html#about":/contact/.test(p)?"index.html#contact":/volunteer|involve|partner/.test(p)?"index.html#involved":/priva/.test(p)?"privacy.html":"index.html";
addEventListener("DOMContentLoaded",function(){document.querySelector("a").href=base+to});
location.replace(base+to)})()''', "/"), encoding="utf-8")
print("Built", ", ".join(PAGES), "about.html 404.html")
