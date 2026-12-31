#!/usr/bin/env python3
"""Builds the pages. Edit the words here, then run:  python3 build.py
Settings, questions, events, partners, reports and extra photos live in data/content.json."""
import base64, hashlib, html, json, re, pathlib

ROOT = pathlib.Path(__file__).parent
content = json.loads((ROOT / "data/content.json").read_text(encoding="utf-8"))
counties = json.loads((ROOT / "data/counties.json").read_text(encoding="utf-8"))
S = content["settings"]
WA, MAIL = S["whatsapp"], S["email"]

from words_pl import PL
MISSING = set()

def pl(en):
    """The Polish wording for an English line. All of them live in words_pl.py."""
    if en not in PL:
        MISSING.add(en)
    return PL.get(en, en)

def t(en, sw):
    return f'<span data-sw="{html.escape(sw)}" data-pl="{html.escape(pl(en))}">{en}</span>'

# The sentences the team can change from the dashboard (/admin). English and Kiswahili here, Polish in words_pl.py.
WORDS = {}
def word(key, en, sw, figures=False):
    """A line the team can reword. figures=True keeps the student and school counts in step with "Our numbers"."""
    WORDS[key] = {"en": en, "sw": sw, "pl": pl(en)}
    extra = " data-figures" if figures else ""
    return t(en, sw).replace("<span ", f'<span data-word="{key}"{extra} ', 1)

def figure(en, sw):
    """A count that follows "Our numbers"."""
    return t(en, sw).replace("<span ", "<span data-figures ", 1)

def aria(en, sw):
    """An aria-label in three languages."""
    return f'aria-label="{html.escape(en)}" data-sw-label="{html.escape(sw)}" data-pl-label="{html.escape(pl(en))}"'

def ph(en, sw):
    """Example text inside a field, in three languages."""
    return f'placeholder="{html.escape(en)}" data-ph-sw="{html.escape(sw)}" data-ph-pl="{html.escape(pl(en))}"'

def choices(name, legend, legend_sw, options):
    """options: (value sent, English, Kiswahili). The first one starts chosen."""
    items = "".join(f'<label><input type="radio" name="{name}" value="{v}"{" checked" if i == 0 else ""}><span>{t(en, sw)}</span></label>' for i, (v, en, sw) in enumerate(options))
    return f'<fieldset class="chips"><legend>{t(legend, legend_sw)}</legend><div>{items}</div></fieldset>'

EXAMPLE_NAME = ("e.g. Jane Wanjiru", "mf. Jane Wanjiru")
EXAMPLE_CONTACT = ("e.g. 0712 345 678", "mf. 0712 345 678")
EXAMPLE_EMAIL = ("e.g. name@example.com", "mf. jina@mfano.com")

SIZES = {'consent': (1100, 867), 'elders': (1200, 666), 'handingout': (1400, 933), 'marcella': (342, 427), 'meeting': (1400, 1050), 'betterhope': (720, 601), 'giftday': (1023, 559), 'bagsday': (720, 840), 'gathering': (1144, 817), 'molly': (398, 446), 'newbooks': (1100, 870), 'opening': (1450, 960), 'sixsiblings': (714, 1141), 'student': (740, 925), 'students': (1400, 934), 'supplies': (1200, 891), 'visitor': (1400, 934), 'boysplay': (840, 1120), 'boysuniform': (682, 909), 'mothers': (1400, 934), 'oldchair': (1079, 899), 'newchair': (1200, 1000), 'beachfamily': (899, 1124), 'donorchair': (1079, 1080), 'mikingirini': (899, 750), 'market': (1080, 1440)}

def pic(name, alt, alt_sw, cap, cap_sw, cls="", eager=False):
    w, h = SIZES[name]
    lazy = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    small = (f'srcset="photos/{name}-s.webp 760w, photos/{name}.webp {w}w" sizes="(max-width: 600px) 50vw, (max-width: 820px) 100vw, 50vw" '
             if (ROOT / f"photos/{name}-s.webp").exists() else "")
    return (f'<button type="button" class="zoom {cls}" data-cap="{html.escape(cap)}" data-cap-sw="{html.escape(cap_sw)}" data-cap-pl="{html.escape(pl(cap))}" data-shown="{html.escape(cap)}">'
            f'<img {small}src="photos/{name}.webp" width="{w}" height="{h}" alt="{html.escape(alt)}" data-alt-sw="{html.escape(alt_sw)}" data-alt-pl="{html.escape(pl(alt))}" {lazy}></button>')

def film(name, start, end, what, what_sw, cap, cap_sw, full=True):
    """A video. A small silent copy of the best part loops while it is on screen; the button plays all of it with sound."""
    src = f"videos/{name}.mp4" if full else f"videos/{name}-loop.mp4"
    return f'''<figure class="film" data-loop="videos/{name}-loop.mp4"{" data-full" if full else ""}>
 <video src="{src}" poster="videos/{name}.webp" preload="none" playsinline controls {aria(what, what_sw)}></video>
 <figcaption>{t(cap, cap_sw)}</figcaption>
</figure>'''

# the five parts of the home page: tab, where it starts, English, Kiswahili, drawing
TABS = [("home", "home", "Home", "Nyumbani", '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),
        ("about", "about", "About us", "Kutuhusu", '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
        ("work", "work", "Our work", "Kazi yetu", '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v13"/>'),
        ("stories", "story", "Stories", "Hadithi", '<path d="M5 5h14v11H9l-4 4z"/><path d="M9 9h6M9 12h4"/>'),
        ("join", "involved", "Join us", "Jiunge nasi", '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6"/><path d="M18 8v6M15 11h6"/>')]
# which part each block of the home page belongs to, by its id (or its class when it has none)
PARTS = {"home": "home", "nyota": "home", "grace": "home", "fund": "home", "who": "home", "about": "about",
         "work": "work", "road": "work", "impact": "work", "events-box": "work", "photos": "work",
         "kilifi": "about", "story": "stories", "month": "stories", "stories": "stories",
         "involved": "join", "market": "home", "partners-box": "join", "reports": "join", "ask": "join", "last": "join"}
# only listed in the phone and tablet menu, as short cuts into a tab
MORE = [("index.html#impact", "Our impact", "Matokeo yetu"), ("index.html#kilifi", "Why Kilifi", "Kwa nini Kilifi")]

# MASA's own web address (also written in the CNAME file, which GitHub reads)
SITE_URL = "https://masaelimu.org/"

ICON_ACCESS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.5" r="1.8"/><path d="M4 8.5l8 1.5 8-1.5M12 10v5m0 0-3.5 6M12 15l3.5 6"/></svg>'

def header():
    links = "".join(f'<a href="index.html#{at}" data-tablink="{k}">{t(a, b)}</a>' for k, at, a, b, _ in TABS)
    links += "".join(f'<a class="more" href="{u}">{t(a, b)}</a>' for u, a, b in MORE)
    return f'''<a class="skip" href="#main">{t("Skip to content", "Ruka hadi maudhui")}</a>
<header class="top">
 <a class="brand" href="index.html"><img src="images/logo-mark.svg" alt="MASA home" data-alt-sw="Mwanzo wa MASA" data-alt-pl="{html.escape(pl('MASA home'))}" width="58" height="40"><span><b>MASA</b><small>Elimu Kwa Neema</small></span></a>
 <nav id="menu" {aria("Main", "Kuu")}>{links}
  <div class="mtools">
   <button class="menu-only" data-open="access">{t("Reading settings", "Mipangilio ya usomaji")}</button>
  </div>
  <a class="btn sun menu-only mdon" href="give.html">{t("Donate to a child", "Changia mtoto")}</a></nav>
 <div class="tools">
  <button class="icon wide-only" data-open="access" {aria("Reading settings", "Mipangilio ya usomaji")}>{ICON_ACCESS}</button>
  <div class="langbox">
   <button type="button" class="lang" id="lang" aria-expanded="false" aria-controls="langpanel"><span id="langname">English</span><span class="sr"> · Language / Lugha / Język</span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5"/></svg></button>
   <div class="langpanel" id="langpanel" role="group" aria-label="Language / Lugha / Język" hidden><button type="button" data-lang="en" lang="en">English</button><button type="button" data-lang="sw" lang="sw">Kiswahili</button><button type="button" data-lang="pl" lang="pl">Polski</button></div>
  </div>
  <a class="btn give-top" href="give.html">{t("Donate", "Changia")}</a>
  <button class="icon burger" id="burger" {aria("Menu", "Menyu")} aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
 </div>
</header>'''

FOOTER = f'''<footer>
 <blockquote>{t("Learn to do right; seek justice. Defend the oppressed. Take up the cause of the fatherless; plead the case of the widow.", "Jifunzeni kutenda mema; takeni hukumu na haki; wasaidieni walioonewa; mpatieni yatima haki yake; mteteeni mjane.")}<cite>{t("Isaiah 1:17", "Isaya 1:17")}</cite></blockquote>
 <div class="cols">
  <div><img src="images/logo-mark.svg" alt="" width="96" height="67" class="footmark"><p>{t("Education by grace, for children and families in rural Kilifi.", "Elimu kwa neema, kwa watoto na familia vijijini Kilifi.")}</p></div>
  <div><h2>{t("Talk to us", "Wasiliana nasi")}</h2>
   <p><a data-wa href="https://wa.me/{WA}"><svg class="soc" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>{t("Chat with us on WhatsApp", "Zungumza nasi kwa WhatsApp")}</a></p><div class="pays dark"><a href="tel:+254722755976"><b data-c="mpesa">+254 722 755 976</b><span class="payee" data-c="mpesa_name">Molly Katei</span><span class="pm"><img class="mpesa" src="images/mpesa.png" alt="M-Pesa" width="68" height="35">{t("Payment by M-Pesa", "Malipo kwa M-Pesa")}</span></a><a href="tel:+48794539381"><b data-c="blik">+48 794 539 381</b><span class="payee" data-c="blik_name">Marcella Abudho</span><span class="pm"><img class="blik" src="images/blik.png" alt="BLIK" width="62" height="37">{t("Payment by BLIK", "Malipo kwa BLIK")}</span></a></div><p class="safe">{t("Before you confirm, check that the name on your phone matches the name shown here. MASA will never ask for your PIN.", "Kabla ya kuthibitisha, hakikisha jina kwenye simu yako linalingana na jina lililoonyeshwa hapa. MASA haitakuuliza nambari yako ya siri (PIN) kamwe.")}</p><p><a data-c="email" href="mailto:{MAIL}">{MAIL}</a><br><span data-c="address">Obed Edom, Syokimau, Machakos</span></p></div>
  <div><h2>{t("Follow and share", "Fuatilia na usambaze")}</h2>
   <p><a href="https://www.facebook.com/people/MASA-Elimu-Kwa-Neema/61579175669103/" target="_blank" rel="noopener" data-social="Facebook"><svg class="soc" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg>Facebook</a><br><a href="https://www.instagram.com/masaelimukwaneema" target="_blank" rel="noopener" data-social="Instagram"><svg class="soc" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg>Instagram</a><br><a href="https://www.tiktok.com/@elimu.kwa.neema" target="_blank" rel="noopener" data-social="TikTok"><svg class="soc" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>TikTok</a><br><button class="linklike" type="button" data-share>{t("Share this page", "Sambaza ukurasa huu")}</button><br><a href="privacy.html">{t("Privacy policy", "Sera ya faragha")}</a><br><a href="cookies.html">{t("Cookie policy", "Sera ya vidakuzi")}</a><br><button class="linklike" type="button" data-consent hidden>{t("Cookie choices", "Chaguo za vidakuzi")}</button></p></div>
 </div>
</footer>
<!--quick--><dialog id="access" {aria("Reading settings", "Mipangilio ya usomaji")}><form method="dialog"><button class="close">{t("Close", "Funga")}</button></form>
 <h2>{t("Make reading easier", "Rahisisha usomaji")}</h2>
 <button class="toggle" data-pref="big" aria-pressed="false">{t("Larger text", "Maandishi makubwa")}</button>
 <button class="toggle" data-pref="contrast" aria-pressed="false">{t("Stronger contrast", "Rangi zinazoonekana zaidi")}</button>
 <button class="toggle" data-pref="still" aria-pressed="false">{t("Stop movement", "Zima mwendo")}</button>
 <button class="toggle" data-pref="lite" aria-pressed="false">{t("Save data (hide photos, do not autoplay)", "Okoa data (ficha picha)")}</button></dialog>
<dialog id="lightbox" {aria("Photo", "Picha")}>
 <form method="dialog"><button class="close">{t("Close", "Funga")}</button></form>
 <figure><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt=""><figcaption></figcaption></figure>
 <div class="steps"><button type="button" data-go="-1">{t("Previous photo", "Picha iliyotangulia")}</button><span></span><button type="button" data-go="1">{t("Next photo", "Picha inayofuata")}</button></div>
</dialog>'''

def giving_strip(ident="strip"):
    return f'''<form class="strip" id="{ident}" action="give.html">
 <fieldset class="cur"><legend>{t("Give in", "Changia kwa")}</legend><div class="slide">
  <label><input type="radio" name="cur" value="KES" checked><span>KSh</span></label><label><input type="radio" name="cur" value="USD"><span>USD</span></label><label><input type="radio" name="cur" value="PLN"><span>PLN</span></label></div></fieldset>
 <fieldset class="amounts"><legend>{t("Choose an amount", "Chagua kiasi")}</legend><div data-amounts></div></fieldset>
 <label class="other">{t("Or type your own", "Au andika kiasi chako")}<input name="other" type="number" inputmode="numeric" min="1" {ph("e.g. 1500", "mf. 1500")}></label>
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

BOOK_POS = {}

def book():
    first = SPREADS[0]
    pages = json.dumps([{"src": f"photos/{n}.webp", "small": f"photos/{n}-s.webp", "alt": a, "altSw": b, "altPl": pl(a), "cap": c, "capSw": d, "capPl": pl(c), "pos": BOOK_POS.get(n, "")} for n, a, b, c, d in SPREADS])
    def half(side):
        alt = html.escape(first[1]) if side == "l" else ""
        return f'<div class="page {side}"><img srcset="photos/{first[0]}-s.webp 760w, photos/{first[0]}.webp {SIZES[first[0]][0]}w" sizes="(max-width: 600px) 50vw, 100vw" src="photos/{first[0]}.webp" alt="{alt}" fetchpriority="high"></div>'
    return f'''<figure class="bookwrap">
 <div class="book" id="book" data-pages="{html.escape(pages)}">{half("l")}{half("r")}</div>
 <svg class="pages-edge" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
  <path d="M4 4C160-6 370-4 500 20C630-4 840-6 996 4" stroke="#fff" opacity=".8"/><path d="M4 16C160 6 370 8 500 30C630 8 840 6 996 16" stroke="#fff" opacity=".45"/><path d="M4 30C180 20 390 20 470 34Q500 46 530 34C610 20 820 20 996 30" stroke="#ff8a9d" stroke-width="5"/></svg>
 <figcaption><button type="button" data-turn="-1">{t("Previous page", "Ukurasa uliopita")}</button><span id="bookcap">{first[3]}</span><button type="button" data-turn="1">{t("Turn the page", "Fungua ukurasa")}</button><button type="button" id="bookauto" aria-pressed="false" hidden></button></figcaption>
</figure>'''

# ---------- Kenya map and county chart ----------
NATIONAL = counties["national"]
CS = counties["counties"]
KIL = next(c for c in CS if c["name"] == "Kilifi")
NBO = next(c for c in CS if c["name"] == "Nairobi")
WORSE = sum(c["rate"] > KIL["rate"] for c in CS)
assert WORSE == 10, "The wording about Kilifi's rank needs updating"

def shade(r):
    stops = [(20, "#f4dde0"), (35, "#e3a9b1"), (48, "#c96374"), (60, "#a4243c"), (101, "#5a0b1d")]
    return next(col for top, col in stops if r < top)

def kenya_map():
    paths = ""
    for c in CS:
        ident = ' id="kilifi-shape"' if c is KIL else ' id="nairobi-shape"' if c is NBO else ""
        paths += f'<path d="{c["path"]}" fill="{shade(c["rate"])}"{ident}><title>{html.escape(c["name"])}: {c["rate"]}%</title></path>'
    words = f"Map of Kenya's 47 counties shaded by the share of people below the poverty line. Kilifi, on the coast, is at {KIL['rate']} percent. Nairobi is at {NBO['rate']} percent."
    words_sw = f"Ramani ya kaunti 47 za Kenya, kwa kiwango cha watu maskini. Kilifi, pwani, ni asilimia {KIL['rate']}. Nairobi ni asilimia {NBO['rate']}."
    return f'''<svg id="kenya" viewBox="{counties["viewBox"]}" role="img" {aria(words, words_sw)}>
 <g stroke="#fff" stroke-width=".7" stroke-linejoin="round">{paths}</g><use href="#kilifi-shape" class="ring"/><use href="#nairobi-shape" class="ring dark"/><text class="tag" id="tag-kilifi" text-anchor="end">Kilifi</text><text class="tag" id="tag-nairobi" text-anchor="end">Nairobi</text></svg>'''

def gap():
    rows = ""
    for cls, en, sw, n in (("kil", "of people in Kilifi live in poverty", "ya watu Kilifi wanaishi katika umaskini", KIL["rate"]),
                           ("nat", "of people in Kenya as a whole live in poverty", "ya watu Kenya nzima wanaishi katika umaskini", NATIONAL),
                           ("nbo", "of people in Nairobi live in poverty", "ya watu Nairobi wanaishi katika umaskini", NBO["rate"])):
        rows += f'<div class="gap {cls}"><p><b>{int(n + 0.5)}%</b> <small>{t(en, sw)}</small></p><i style="--v:{n / KIL["rate"]:.3f}"></i></div>'
    return rows

def county_chart():
    order = sorted(CS, key=lambda c: -c["rate"])
    top = order[0]["rate"]
    bars = rows = ""
    for c in order:
        cls = []
        label = ""
        if c is KIL:
            cls.append("kil")
        if c is NBO:
            cls.append("nbo")
        if c is order[0]:
            cls.append("b-first")
        if c is order[-1]:
            cls.append("b-last")
        if cls:
            label = f'<b>{c["name"]} {int(c["rate"] + 0.5)}%</b>'
        bars += f'<i class="{" ".join(cls)}" style="--v:{c["rate"] / top:.3f}" data-t="{html.escape(c["name"])}: {c["rate"]}%">{label}</i>'
        mark = ' class="kil"' if c is KIL else ""
        rows += f'<li{mark}><span>{html.escape(c["name"])}</span> <span>{c["rate"]}%</span></li>'
    return f'''<div class="chart">
 <div class="bars" style="--nat:{NATIONAL / top:.3f}" role="img" {aria(f"All 47 counties from poorest to least poor. Kilifi is eleventh, at {KIL['rate']} percent, above the national average of {NATIONAL} percent.", f"Kaunti zote 47 kuanzia maskini zaidi. Kilifi ni ya kumi na moja, asilimia {KIL['rate']}, juu ya wastani wa kitaifa wa {NATIONAL}.")}>{bars}<span class="nat"><span>{t(f"National average {NATIONAL:.0f}%", f"Wastani wa kitaifa {NATIONAL:.0f}%")}</span></span></div>
 <p class="readout" id="readout" aria-hidden="true">{t("Point at or tap a bar to name the county.", "Gusa mstari kuona jina la kaunti.")}</p>
 <details><summary>{t("See all 47 counties as a list", "Tazama kaunti zote 47 kama orodha")}</summary><ol class="ranks">{rows}</ol></details>
</div>'''

def compare(title, title_sw, rows, unit, year, top):
    """rows: (English, Kiswahili, number, kind)"""
    body = "".join(f'<p class="{kind}"><span>{t(en, sw)}</span><i style="--v:{v / top:.3f}"></i><b>{v:g}{unit}</b></p>' for en, sw, v, kind in rows)
    return f'<div class="cmp"><h4>{t(title, title_sw)} <small>({year})</small></h4>{body}</div>'

CHAIR = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true">
 <symbol id="chair" viewBox="0 0 24 32"><path style="fill:var(--chair)" d="M5 3q7-3 14 0l-1 14H6ZM4 18h16v3H4Zm1 3h2.6L6.4 31H4Zm11.4 0H19l1 10h-2.4Z"/></symbol>
 <symbol id="seated" viewBox="0 0 24 32"><path style="fill:var(--chair)" d="M5 3q7-3 14 0l-1 14H6ZM4 18h16v3H4Zm1 3h2.6L6.4 31H4Zm11.4 0H19l1 10h-2.4Z"/><circle style="fill:#4a2b20" cx="12" cy="8" r="4.6"/><path style="fill:#96102a" d="M6 22q0-10 6-10t6 10Z"/></symbol>
</svg>'''

def give_link(purpose, en, sw):
    return f'<a class="btn pale" href="give.html?for={purpose}">{t(en, sw)}</a>'

def stage(media, title, title_sw, body, body_sw, action, cls="", key="", gift=""):
    return f'''<article class="stage {cls}">
 <svg class="leaf-mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/><path class="vein" d="M4 36 28 12"/></svg>
 <div class="media">{media}</div>
 <div class="text"><h3>{t(title, title_sw)}</h3><p>{word(key, body, body_sw)}</p>{action}</div>{gift}</article>'''

def chair_shot(name, alt, alt_sw, words, words_sw):
    return f'<figure>{pic(name, alt, alt_sw, words, words_sw)}<figcaption>{t(words, words_sw)}</figcaption></figure>'

LEAF = '<svg class="leaf-mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/><path class="vein" d="M4 36 28 12"/></svg>'

HOME_STAGE = f'''<article class="stage home">
 {LEAF}
 <div class="text"><h3>{t("A home that can hold the child up", "Nyumba inayomtegemeza mtoto")}</h3>
  <p>{word("home", "A hungry child cannot give a lesson their full attention, and a family without safe shelter struggles to keep a child in school. We help families with food and shelter, support parents to earn a living, and invite those who finish to give back.", "Mtoto mwenye njaa hawezi kuzingatia somo kikamilifu, na familia isiyo na makazi salama hupata shida kumweka mtoto shuleni. Tunasaidia familia kwa chakula na makazi, tunawasaidia wazazi kupata kipato, na tunawaalika wanaohitimu warudishe kwa jamii.")}</p>
  {give_link("School meals", "Give towards meals", "Changia chakula")}</div>
 <div class="wheels">
  {chair_shot("oldchair", "An old, worn wheelchair with a red wooden tray, standing on sand", "Kiti cha magurudumu cha zamani kilichochakaa, chenye meza nyekundu, juu ya mchanga", "The old wheelchair.", "Kiti cha zamani.")}
  {chair_shot("donorchair", "A woman and a man holding a new wheelchair between them in a paved car park", "Mwanamke na mwanamume wakiwa wameshika kiti kipya cha magurudumu katika maegesho", "Receiving the chair from a donor.", "Tukipokea kiti kutoka kwa mfadhili.")}
  {chair_shot("newchair", "A young boy laughing in a new wheelchair while his family and the MASA team fit the straps", "Kijana akicheka kwenye kiti kipya huku familia na timu ya MASA wakifunga mikanda", "The new wheelchair.", "Kiti kipya.")}
 </div>
 <div class="chair-story">
  <div><h4>{t("A wheelchair for one boy, time for his father", "Kiti kwa kijana mmoja, muda kwa baba yake")}</h4>
   <p class="lead">{t("Mobility changes everything, not just for a child, but for the entire family.", "Uwezo wa kusogea hubadilisha kila kitu, si kwa mtoto tu, bali kwa familia nzima.")}</p>
   <p>{t("By providing a wheelchair for this young boy, we've eased the daily caregiving load for his father, giving him the time and peace of mind to go out and provide for his family.", "Kwa kumpatia kijana huyu kiti cha magurudumu, tumepunguza mzigo wa kila siku wa malezi kwa baba yake, na kumpa muda na utulivu wa kwenda kutafutia familia yake riziki.")}</p>
   <p>{t("At MASA Elimu Kwa Neema, we believe supporting a child's dignity lifts the whole household.", "Katika MASA Elimu Kwa Neema, tunaamini kwamba kuheshimu utu wa mtoto huinua kaya nzima.")}</p></div>
  {film("chair", 0, 0, "Video of the new wheelchair being unpacked and the boy settling into it", "Video ya kiti kipya kikifunguliwa na kijana akiketishwa", "The new chair, unpacked and fitted.", "Kiti kipya, kikifunguliwa na kurekebishwa.", full=False)}
 </div>
 <div class="with">
  {pic("supplies", "A woman speaking beside a table of food and household supplies", "Mwanamke akizungumza kando ya meza ya vyakula na vifaa vya nyumbani", "Food and household supplies, ready to go home.", "Vyakula na vifaa vya nyumbani, tayari kwenda nyumbani.")}
  {film("food", 23.8, 35, "Video of supplies being handed to families", "Video ya vifaa vikigawiwa familia", "Handing supplies to families.", "Kugawa vifaa kwa familia.")}
 </div>
</article>'''

STAGES = (
 stage(pic("sixsiblings", "Six children in new pink school uniforms inside a uniform shop", "Watoto sita wakiwa na sare mpya za pinki dukani", "New uniforms, fitted at the shop.", "Sare mpya, zikipimwa dukani.", "tall"),
   "A uniform, and the fees to wear it to class", "Sare, na karo ya kuivaa darasani",
   "A uniform is more than cloth. It tells a child, and everyone watching, that this child belongs in school. We pay school fees, provide uniforms and help students find a place in a good secondary or vocational school.",
   "Sare ni zaidi ya kitambaa. Inamwambia mtoto na kila anayemtazama kwamba mtoto huyu anastahili kuwa shuleni. Tunalipa karo, tunatoa sare na kusaidia wanafunzi kupata nafasi katika shule nzuri ya sekondari au ya ufundi.",
   give_link("School fees", "Give towards school fees", "Changia karo"), key="fees")
 + stage(pic("newbooks", "A boy in a maroon MASA shirt receiving new exercise books and pens", "Mvulana akipokea madaftari na kalamu mpya", "Exercise books and pens, handed over one child at a time.", "Madaftari na kalamu, mtoto mmoja baada ya mwingine."),
   "Books of their own, and someone who listens", "Vitabu vyao wenyewe, na mtu wa kuwasikiliza",
   "With books of their own, a child can carry on learning long after the lesson ends. We give learning materials and, just as important, we stay close, with mentorship and coaching as each student grows, all the way into college and work.",
   "Akiwa na vitabu vyake, mtoto anaweza kuendelea kujifunza hata baada ya somo kuisha. Tunatoa vifaa vya masomo na, muhimu vilevile, tunabaki karibu kwa ushauri na uelekezi kila mwanafunzi anapokua, hadi chuoni na kazini.",
   give_link("Uniforms and stationery", "Give towards books and uniforms", "Changia vitabu na sare"), "rev", key="books", gift=f'''<div class="chair-story gift">
  <div><h4>{t("A gift of books", "Zawadi ya vitabu")}</h4>
   <p class="lead">{t("Receiving books from Parklands Baptist Church for our children.", "Tukipokea vitabu kutoka Kanisa la Parklands Baptist kwa ajili ya watoto wetu.")}</p></div>
  {film("books", 0, 0, "Video of books being sorted from a box and loaded into a car", "Video ya vitabu vikichambuliwa kutoka kwenye sanduku na kupakiwa garini", "The books, from the box to the car.", "Vitabu, kutoka sandukuni hadi garini.")}
 </div>''')
 + stage(pic("mothers", "Two young women in maroon MASA shirts standing beside a visitor who holds a baby", "Wasichana wawili wenye fulana za MASA kando ya mgeni aliyebeba mtoto mchanga", "Together at an outreach day.", "Pamoja siku ya ziara."),
   "Young mothers get a second start", "Akina mama wachanga wanaanza upya",
   "Becoming a mother should not be the end of learning. Young mothers get vocational training and hygiene supplies, while their children are cared for and begin early learning.",
   "Kuwa mama hakupaswi kuwa mwisho wa kusoma. Akina mama wachanga hupata mafunzo ya ufundi na vifaa vya usafi, huku watoto wao wakitunzwa na kuanza elimu ya awali.",
   give_link("Young mothers", "Give towards young mothers", "Changia akina mama wachanga"), key="mothers")
 + HOME_STAGE
 + stage(pic("bagsday", "Two smiling boys holding MASA bags, standing with two women", "Wavulana wawili wakitabasamu wameshika mifuko ya MASA, wakiwa na wanawake wawili", "New bags from MASA.", "Mifuko mipya kutoka MASA.", "tall"),
   "From the classroom to a career", "Kutoka darasani hadi kazini",
   "We equip vocational and university graduates with the knowledge and confidence to build meaningful careers through mentorship and coaching.",
   "Tunawapa wahitimu wa vyuo vya ufundi na vyuo vikuu maarifa na ujasiri wa kujenga taaluma zenye maana kupitia ushauri na uelekezi.",
   f'<a class="btn pale" href="#involved">{t("Offer to mentor a graduate", "Jitolee kumshauri mhitimu")}</a>', "rev", key="work"))

def founder(img, name, short_en, short_sw, more):
    first = name.split()[0]
    return f'''<article class="founder">{pic(img, "Portrait of " + name, "Picha ya " + name, name, name, "portrait")}
 <div><h4>{name}</h4><p>{t(short_en, short_sw)}</p><details><summary>{t("Read more about " + first, "Soma zaidi kuhusu " + first)}</summary><p>{t(*more)}</p></details></div></article>'''

VALUES = [("Compassion", "Huruma", "We feel it, and then we act on it.", "Tunaguswa, kisha tunatenda."),
          ("Equity", "Usawa", "Every child gets a fair chance to thrive.", "Kila mtoto apate nafasi sawa ya kustawi."),
          ("Hope", "Tumaini", "We help children see what is possible for them.", "Tunawasaidia watoto kuona kinachowezekana kwao."),
          ("Well-being", "Ustawi", "Mind, spirit, dignity and purpose grow together.", "Akili, roho, heshima na kusudi hukua pamoja.")]
VALUE_HTML = "".join(f"<div><dt>{t(a, b)}</dt><dd>{t(c, d)}</dd></div>" for a, b, c, d in VALUES)

INDEX = f'''<section class="hero" id="home">
 <div class="words">
  <div class="lead-col"><h1>{word("headline", "Poverty takes away opportunities. Education brings them back.", "Umaskini unaondoa fursa. Elimu inazirudisha.")}</h1>
   <p class="actions"><a class="btn sun" href="give.html">{t("Donate to a child's schooling", "Changia elimu ya mtoto")}</a><a class="btn ghost" href="#kilifi">{t("See why Kilifi", "Tazama kwa nini Kilifi")}</a></p></div>
  <aside class="whoc"><h2>{t("Who we are", "Sisi ni nani")}</h2>
   <p class="say">{word("intro", "A Christian, community-driven group keeping children in school.", "Kundi la Kikristo linaloendeshwa na jamii, linalosaidia watoto kubaki shuleni.")}</p>
   <div class="leaves" data-leaves aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg><svg viewBox="0 0 40 40"><path d="M2 38C2 16 16 2 38 2c0 22-14 36-36 36Z"/></svg></div>
   <p class="whocount"><b>{figure("38 students", "wanafunzi 38")}</b> {t("in", "katika")} <b>{figure("16 schools", "shule 16")}</b>{t(", from kindergarten to university.", ", kuanzia chekechea hadi chuo kikuu.")} <span data-leafline>{t("One leaf for each of them.", "Jani moja kwa kila mmoja.")}</span></p>
   <p class="lbl">{t("In rural Kilifi, schooling can stop for want of", "Vijijini Kilifi, masomo yanaweza kukatika kwa kukosa")}</p>
   <ul class="need"><li>{t("fees", "karo")}</li><li>{t("a uniform", "sare")}</li><li>{t("a meal", "chakula")}</li></ul></aside>
 </div>
 {book()}
 {giving_strip()}
</section>

<section class="sky curve" id="nyota" hidden>
 <div class="wrap">
  <h2 id="starsTitle">{t("Our All Stars", "Nyota wetu")}</h2>
  <p class="lead">{t("Tap a star to see what they achieved.", "Gusa nyota kuona walichofanikisha.")}</p>
  <div class="years" id="staryears" role="group" {aria("Choose a year", "Chagua mwaka")} hidden></div>
  <div class="constellation" id="stars"><svg class="lines" aria-hidden="true"><path pathLength="1"/></svg></div>
  <div class="starcard" id="starcard" aria-live="polite"></div>
 </div>
</section>

<section class="market" id="market">
 <div class="wrap">
  <figure class="stall">{pic("market", "A woman wrapped in a striped orange cloth smiling behind a table of beadwork, baskets and carvings, beside a MASA poster", "Mwanamke aliyejifunika kitambaa cha mistari cha rangi ya machungwa akitabasamu nyuma ya meza ya shanga, vikapu na vinyago, kando ya bango la MASA", "Our stall at market day in Poland.", "Meza yetu siku ya soko nchini Poland.")}<span class="hangtag"><b>100%</b><small>{t("of proceeds go to school", "ya mapato yanaenda shuleni")}</small></span></figure>
  <div class="pitch"><h2>{t("Market day in Poland", "Siku ya soko nchini Poland")}</h2>
   <p class="lead">{t("Every artifact sold here has a purpose: 100% of the proceeds are sent back to fund school fees, uniforms, and supplies for our students.", "Kila kazi ya sanaa inayouzwa hapa ina kusudi: asilimia 100 ya mapato hurudishwa kulipia karo, sare na vifaa vya wanafunzi wetu.")}</p>
   <p class="big">{t("When you buy a piece of art, you’re directly keeping a child in school.", "Unaponunua kazi ya sanaa, unamsaidia mtoto moja kwa moja kubaki shuleni.")}</p>
   <p class="actions"><a class="btn" data-wa href="https://wa.me/{WA}">{t("Ask about our art on WhatsApp", "Uliza kuhusu sanaa yetu kwa WhatsApp")}</a></p></div>
 </div>
</section>

<section class="grace" id="grace">
 <div class="wrap">
  <div class="grace-head">
   <h2 class="ink">{t("A new future through education and grace", "Mustakabali mpya kupitia elimu na neema")}</h2>
   <p class="lead">{t("We believe every child deserves a good education, whether or not their family can pay for it. That is what we mean by grace: it is given, not earned.", "Tunaamini kila mtoto anastahili elimu bora, iwe familia yake inaweza kulipia au la. Hiyo ndiyo neema tunayoimaanisha: inatolewa, haidaiwi.")}</p>
  </div>
  <div class="twin">
   <figure class="play">{pic("boysplay", "A boy drinking water at a wooden table while another turns the pages of a colouring book", "Mvulana akinywa maji mezani huku mwingine akifungua kitabu cha kupaka rangi", "Two brothers spent a school day by the shore instead of in class, not by choice, but because unpaid school fees kept them out.", "Ndugu wawili walishinda ufukweni siku ya shule badala ya kuwa darasani, si kwa kupenda, bali kwa sababu karo ambayo haijalipwa iliwazuia.")}<figcaption>{t("Two brothers spent a school day by the shore instead of in class, not by choice, but because unpaid school fees kept them out.", "Ndugu wawili walishinda ufukweni siku ya shule badala ya kuwa darasani, si kwa kupenda, bali kwa sababu karo ambayo haijalipwa iliwazuia.")}</figcaption></figure>
   <figure class="school">{pic("boysuniform", "The same two boys smiling in school uniform, with their bags on, beside a stone wall", "Wavulana hao wawili wakitabasamu wakiwa na sare na mikoba, kando ya ukuta wa mawe", "From missing class to smiling in uniform. MASA stepped in to give these brothers the chance they deserve, proving that a little support can restore both hope and a child's future.", "Kutoka kukosa masomo hadi kutabasamu wakiwa na sare. MASA iliingilia kati kuwapa ndugu hawa nafasi wanayostahili, ikionyesha kwamba msaada mdogo unaweza kurejesha tumaini na mustakabali wa mtoto.")}<figcaption>{t("From missing class to smiling in uniform. MASA stepped in to give these brothers the chance they deserve, proving that a little support can restore both hope and a child's future.", "Kutoka kukosa masomo hadi kutabasamu wakiwa na sare. MASA iliingilia kati kuwapa ndugu hawa nafasi wanayostahili, ikionyesha kwamba msaada mdogo unaweza kurejesha tumaini na mustakabali wa mtoto.")}</figcaption></figure>
  </div>
  <div class="grace-foot">
   <p>{t("We give a helping hand to children and young people who are eager to study and work for a better life.", "Tunawapa mkono wa msaada watoto na vijana wenye hamu ya kusoma na kufanya kazi kwa maisha bora.")}</p>
   <p><a class="btn" href="give.html">{t("Donate to a child's schooling", "Changia elimu ya mtoto")}</a></p>
  </div>
 </div>
</section>

<section class="fundraiser" id="fund" hidden>
 <div class="wrap split">
  <div><h2 class="ink" id="fundtitle"></h2><p class="lead" id="fundabout"></p></div>
  <div class="fundbox">
   <p class="amt" id="fundraised"></p><p id="fundgoal"></p>
   <div class="meter" id="fundmeter" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>
   <p class="row"><span id="fundpct"></span><span id="fundleft"></span></p>
   <p class="actions"><a class="btn" href="give.html">{t("Donate to this fundraiser", "Changia kampeni hii")}</a><a class="btn pale" id="fundshare" href="https://wa.me/">{t("Share it on WhatsApp", "Isambaze kwa WhatsApp")}</a></p>
   <p class="source" id="funddate"></p>
  </div>
 </div>
</section>

<section class="who" id="who">
 <div class="wrap split">
  <div>
   <h2 class="ink">{t("Poverty should not be a reason to miss school.", "Umaskini haupaswi kuwa sababu ya kukosa shule.")}</h2>
   <p class="lead">{t("What started with just two eager children has grown into a movement of hope. That same hunger to learn is still at the heart of everything we do.", "Kilichoanza na watoto wawili tu wenye hamu ya kusoma kimekua na kuwa harakati ya matumaini. Kiu hiyo ya kujifunza bado ndiyo kiini cha kila tunachofanya.")}</p>
   <p>{t("Today, we support 38 students from kindergarten to university across 16 schools, covering school fees, uniforms, books, and mentorship, alongside training young mothers and helping families with food and shelter. We are a Christian, community-driven group.", "Leo tunasaidia wanafunzi 38 kuanzia chekechea hadi chuo kikuu katika shule 16, kwa karo, sare, vitabu na ushauri, pamoja na kuwafundisha akina mama wachanga na kusaidia familia kwa chakula na makazi. Sisi ni kikundi cha Kikristo kinachoendeshwa na jamii.").replace("<span ", "<span data-figures ", 1)}</p>
   <p><a class="btn pale" href="#work">{t("See what we do", "Tazama tunachofanya")}</a></p>
  </div>
  {film("day", 36.4, 48.4, "Video of an outreach day in Kilifi", "Video ya siku ya ziara Kilifi", "One day with the families: books, a wheelchair, singing.", "Siku moja na familia: vitabu, kiti cha magurudumu, na nyimbo.")}
 </div>
</section>


<section class="work curve" id="work">
 <div class="wrap">
  <h2>{t("Showing up with Dignity", "Kujitokeza kwa heshima")}</h2>
  <div class="tree" id="tree"><span class="trunk" aria-hidden="true"></span>{STAGES}</div>
 </div>
</section>

<section class="road curve" id="road">
 <div class="wrap">
  <h2>{t("With us in Kilifi", "Pamoja nasi Kilifi")}</h2>
  <p class="lead">{t("Follow the road, from the boda boda ride to the circle under the palms.", "Fuata njia, kutoka kwenye bodaboda hadi kwenye mduara chini ya minazi.")}</p>
  <div class="trip">
   <svg class="way" aria-hidden="true"><path class="bed" pathLength="1"/><path class="dash"/></svg>
   <ol class="stops">
    <li class="stop s-boda"><span class="mark" aria-hidden="true">1</span>
     <div class="say"><h3>{t("On the road", "Njiani")}</h3><p>{t("By boda boda, down sandy roads, to reach the families.", "Kwa bodaboda, kwenye barabara za mchanga, hadi kuzifikia familia.")}</p></div>
     <div class="view">{film("boda", 0, 0, "Video of a team member riding a boda boda along a sandy road, with another motorcycle behind", "Video ya mwanatimu akiwa kwenye bodaboda katika barabara ya mchanga, pikipiki nyingine nyuma", "On the way.", "Tukiwa njiani.")}</div></li>
    <li class="stop s-school"><span class="mark" aria-hidden="true">2</span>
     <div class="say"><h3>{t("At the school", "Shuleni")}</h3><p>{t("With MASA bags in hand, at Mikingirini Comprehensive School and at a junior secondary school.", "Tukiwa na mikoba ya MASA, katika shule ya Mikingirini Comprehensive na katika shule ya sekondari ya chini.")}</p></div>
     <div class="view"><div class="cards"><figure class="card">{pic("mikingirini", "Three women holding MASA bags in front of the painted wall of Mikingirini Comprehensive School", "Wanawake watatu wameshika mikoba ya MASA mbele ya ukuta uliopakwa rangi wa shule ya Mikingirini", "At Mikingirini Comprehensive School.", "Katika shule ya Mikingirini Comprehensive.")}<figcaption>{t("Mikingirini, Kilifi", "Mikingirini, Kilifi")}</figcaption></figure><figure class="card">{pic("betterhope", "Three people holding MASA bags in front of a whitewashed junior secondary school with its name painted in black", "Watu watatu wameshika mikoba ya MASA mbele ya shule ya sekondari ya chini iliyopakwa rangi nyeupe", "A school visit with MASA bags.", "Ziara ya shule na mikoba ya MASA.")}</figure></div></div></li>
    <li class="stop s-walk"><span class="mark" aria-hidden="true">3</span>
     <div class="say"><h3>{t("Walking in", "Tukiingia kwa miguu")}</h3><p>{t("On foot now, between the trees.", "Sasa kwa miguu, kati ya miti.")}</p></div>
     <div class="view">{film("walk", 0, 0, "Video of two women in bright dresses walking along a sandy path between trees", "Video ya wanawake wawili waliovaa magauni ya rangi wakitembea kwenye njia ya mchanga kati ya miti", "Down the path.", "Kwenye njia.")}</div></li>
    <li class="stop s-palms"><span class="mark" aria-hidden="true">4</span>
     <div class="say"><h3>{t("Under the palms", "Chini ya minazi")}</h3><p>{t("Families and children gather on blue chairs, to read, listen and talk together.", "Familia na watoto hukusanyika kwenye viti vya bluu, kusoma, kusikiliza na kuzungumza pamoja.")}</p></div>
     <div class="view"><div class="pair">{film("reading", 0, 0, "Video of a woman reading aloud from a book to families seated outdoors", "Video ya mwanamke akisoma kitabu kwa sauti mbele ya familia zilizoketi nje", "Reading together.", "Kusoma pamoja.", full=False)}{film("circle", 0, 0, "Video panning across children and parents listening on blue chairs", "Video ikiwaonyesha watoto na wazazi wakisikiliza kwenye viti vya bluu", "Young and old, listening.", "Wakubwa na wadogo, wakisikiliza.", full=False)}</div></div></li>
    <li class="stop s-parents"><span class="mark" aria-hidden="true">5</span>
     <div class="say"><h3>{t("With the parents", "Pamoja na wazazi")}</h3><p>{t("Community policing representative counselling parents while sharing a meal with families.", "Mwakilishi wa polisi jamii akiwashauri wazazi huku wakishiriki chakula na familia.")}</p></div>
     <div class="view">{pic("gathering", "A woman speaking beside a MASA banner, next to a table of food packs and MASA bags with a wheelchair in front", "Mwanamke akizungumza kando ya bango la MASA, karibu na meza yenye vyakula na mifuko ya MASA na kiti cha magurudumu mbele", "Sharing a meal with families.", "Kushiriki chakula na familia.", "soft")}</div></li>
    <li class="stop s-word"><span class="mark" aria-hidden="true">6</span>
     <div class="say"><h3>{t("A word from our team", "Neno kutoka kwa timu yetu")}</h3><p>{t("Press Watch with sound to hear the message.", "Bonyeza Tazama na sauti ili kusikia ujumbe.")}</p>
      <p class="actions"><a class="btn" href="give.html">{t("Donate to a child's schooling", "Changia elimu ya mtoto")}</a><a class="btn pale" href="#involved">{t("Come with us", "Jiunge nasi")}</a></p></div>
     <div class="view">{film("message", 0, 0, "Video of a team member in a maroon MASA shirt speaking to the camera in a garden", "Video ya mwanatimu aliyevaa fulana ya MASA akiongea mbele ya kamera bustanini", "A message from our team.", "Ujumbe kutoka kwa timu yetu.")}</div></li>
   </ol>
  </div>
 </div>
</section>

<section class="impact curve" id="impact" hidden>
 <div class="wrap">
  <h2>{t("Our impact", "Matokeo yetu")}</h2>
  <p class="lead">{t("Who MASA stands with, and what they are achieving.", "MASA inasimama na nani, na wanafikia nini.")}</p>
  <div class="years" id="years" role="group" {aria("Choose a year", "Chagua mwaka")} hidden></div>
  <div class="numbers" id="numbers"></div>
  <div id="trend" hidden><h3>{t("Students supported each year", "Wanafunzi wanaosaidiwa kila mwaka")}</h3><div class="trend" id="trendbars"></div></div>
 </div>
</section>

<section class="eventsbox curve" id="events-box" hidden>
 <div class="wrap">
  <h2>{t("What is coming up", "Yanayokuja")}</h2>
  <div class="filters" id="eventfilters" role="group" {aria("Show one kind of event", "Onyesha aina moja ya tukio")} hidden></div>
  <ul class="events" id="events"></ul>
  <p id="noevents" hidden>{t("No new dates yet. Please check back soon.", "Bado hakuna tarehe mpya. Tafadhali angalia tena baadaye.")}</p>
  <details id="pastbox" hidden><summary>{t("See past events", "Tazama matukio yaliyopita")}</summary><ul class="events" id="pastevents"></ul></details>
 </div>
</section>

<section class="story curve" id="story">
 <div class="wrap split">
  {film("siblings", 0, 17, "Video: six siblings who were often sent home now have a new beginning", "Video: ndugu sita waliorudishwa nyumbani mara kwa mara sasa wana mwanzo mpya", "Their story, in seventeen seconds.", "Hadithi yao, kwa sekunde kumi na saba.")}
  <div>
   <h2>{t("Six siblings. One new beginning.", "Ndugu sita. Mwanzo mmoja mpya.")}</h2>
   <p class="lead">{t("They were often sent home, and only called back when donors visited.", "Walirudishwa nyumbani mara kwa mara, na kuitwa tena tu wafadhili walipotembelea.")}</p>
   <p class="lead">{t("Today they have a new beginning.", "Leo wana mwanzo mpya.")}</p>
   <p>{t("Imagine watching your friends walk into class while you walk home. Then imagine six of you, from one family. A child in that place needs someone who will still be there next term.", "Fikiria kuwaona marafiki wako wakiingia darasani huku wewe ukirudi nyumbani. Kisha fikiria mko sita, kutoka familia moja. Mtoto katika hali hiyo anahitaji mtu atakayekuwepo hata muhula ujao.")}</p>
   <p><a class="btn" href="give.html">{t("Help keep a child in class", "Saidia mtoto abaki darasani")}</a></p>
  </div>
 </div>
 <div class="wrap">
  <article class="tale" data-tale>
   <header><h3>{t("Joel and Levi Katana: a journey from the beach to the classroom", "Joel na Levi Katana: safari kutoka ufukweni hadi darasani")}</h3><p class="lead">{t("During a mission visit in Kilifi to onboard 24 students under our programme, an unexpected encounter led us to a family whose story would deeply move us and expand our impact.", "Wakati wa ziara ya huduma Kilifi ya kuwapokea wanafunzi 24 katika mpango wetu, mkutano usiotarajiwa ulituongoza hadi familia ambayo hadithi yake ilitugusa sana na kupanua kazi yetu.")}</p></header>
   <ol class="trail"><li><button type="button" data-ch="0"><b>1</b><span>{t("The beach", "Ufukweni")}</span></button></li><li><button type="button" data-ch="1"><b>2</b><span>{t("The family", "Familia")}</span></button></li><li><button type="button" data-ch="2"><b>3</b><span>{t("The obstacle", "Kikwazo")}</span></button></li><li><button type="button" data-ch="3"><b>4</b><span>{t("Back to school", "Kurudi shuleni")}</span></button></li><li><button type="button" data-ch="4"><b>5</b><span>{t("Why it matters", "Kwa nini ni muhimu")}</span></button></li></ol>
   <div class="chapters">
    <div role="group" class="chapter" aria-labelledby="ch0"><div class="words-col"><h4 id="ch0" tabindex="-1">{t("A chance encounter", "Mkutano wa bahati")}</h4><p>{t("The story begins with one of MASA's founders who, during a mid-morning routine beach walk, encounters two young, out-of-school boys, Joel and Levi. The boys reveal they've been kept out of school because their family can't afford the fees.", "Hadithi inaanza na mmoja wa waanzilishi wa MASA ambaye, akitembea ufukweni asubuhi kama kawaida yake, anakutana na wavulana wawili wadogo wasiokuwa shuleni, Joel na Levi. Wavulana hao wanaeleza kwamba hawako shuleni kwa sababu familia yao haiwezi kulipa karo.")}</p><p>{t("Feeling empathy and concern, she shares food with them, providing not just physical nourishment but also an emotional one. They draw together and share their big dreams: Joel wants to be a doctor, and Levi a police officer. Their determination moves her to buy groceries for their family and arrange a meeting with their mother.", "Akiguswa na kujali, anawagawia chakula, akiwalisha si mwili tu bali na moyo pia. Wanachora pamoja na wavulana wanaeleza ndoto zao kubwa: Joel anataka kuwa daktari, na Levi afisa wa polisi. Azma yao inamfanya ainunulie familia yao chakula na kupanga kukutana na mama yao.")}</p><div class="dreams"><p><b>Joel</b> <span>{t("wants to be a doctor", "anataka kuwa daktari")}</span></p><p><b>Levi</b> <span>{t("wants to be a police officer", "anataka kuwa afisa wa polisi")}</span></p></div></div><div class="side">{film("beach", 0, 0, "Video of two boys seen from behind, looking out to sea on a sandy beach", "Video ya wavulana wawili wakionekana kwa nyuma, wakitazama bahari ufukweni", "The beach, where the story began.", "Ufukweni, hadithi ilipoanzia.")}</div></div>
    <div role="group" class="chapter" aria-labelledby="ch1"><div class="words-col"><h4 id="ch1" tabindex="-1">{t("A family's struggle", "Mapambano ya familia")}</h4><p>{t("The next day, the founder meets the entire family, a large family of 11 left to fend for themselves after the death of their father in 2021. Their mother works tirelessly, but her meagre income from selling vegetables and fish isn't enough to keep up with the family's needs.", "Siku iliyofuata, mwanzilishi anakutana na familia nzima, familia kubwa ya watu 11 iliyoachwa ijitegemee baada ya baba kufariki mwaka 2021. Mama yao anafanya kazi bila kuchoka, lakini kipato kidogo cha kuuza mboga na samaki hakitoshi mahitaji ya familia.")}</p><p>{t("The grim reality of their situation is clear: two older sons are working as boda-boda (motorcycle taxi) riders, and the six youngest children, including Joel and Levi, are all at home due to school fees. Moved by their story, MASA decides to take on the responsibility of supporting all six children's education, welcoming them into its programme.", "Ukweli mgumu wa hali yao uko wazi: wana wawili wakubwa wanaendesha boda-boda, na watoto sita wadogo, wakiwemo Joel na Levi, wako nyumbani kwa sababu ya karo. Ikiguswa na hadithi yao, MASA inaamua kubeba jukumu la kugharamia elimu ya watoto wote sita na kuwapokea katika mpango wake.")}</p><div class="facts"><p class="fact"><b>11</b> <span>{t("in the family", "katika familia")}</span></p><p class="fact"><b>6</b> <span>{t("children at home, out of school", "watoto nyumbani, nje ya shule")}</span></p></div></div><div class="side">{pic("beachfamily", "Two smiling boys holding MASA bags, standing between two women", "Wavulana wawili wakitabasamu wameshika mifuko ya MASA, kati ya wanawake wawili", "Joel and Levi, with their MASA bags.", "Joel na Levi, na mifuko yao ya MASA.")}</div></div>
    <div role="group" class="chapter" aria-labelledby="ch2"><div class="words-col"><h4 id="ch2" tabindex="-1">{t("A challenging road to education", "Njia ngumu ya elimu")}</h4><p>{t("The journey to get the children back to school is not without obstacles. The first school the family was enrolled in, an NGO-run facility, proves to be exclusionary and unwelcoming. The school manager, seeing MASA as a competitor, refuses to accept the fee payment, revealing a disheartening truth about the school's practices.", "Safari ya kuwarudisha watoto shuleni haikosi vikwazo. Shule ya kwanza ambayo familia ilisajiliwa, inayoendeshwa na shirika lisilo la kiserikali, inaonekana kuwa ya kubagua na isiyokaribisha. Meneja wa shule, akiiona MASA kama mshindani, anakataa kupokea malipo ya karo, jambo linalofichua ukweli unaovunja moyo kuhusu mienendo ya shule hiyo.")}</p><p>{t("Information comes out that children are only called for photo sessions in school whenever international donors announce a visit to meet children in school.", "Inabainika kwamba watoto huitwa shuleni kupigwa picha tu kila wafadhili wa kimataifa wanapotangaza kuwa watatembelea kuwaona watoto shuleni.")}</p></div><div class="side"><p class="pull">{t("The road back was not easy.", "Njia ya kurudi haikuwa rahisi.")}</p></div></div>
    <div role="group" class="chapter" aria-labelledby="ch3"><div class="words-col"><h4 id="ch3" tabindex="-1">{t("A new beginning and lasting impact", "Mwanzo mpya na matokeo ya kudumu")}</h4><p>{t("Determined to give the children a chance, MASA contacts the previous public school, which the children had left with overwhelming arrears after their father's death. The headmaster not only agrees to enrol all six children but also helps arrange uniforms and waive the previous fee arrears after an agreement with MASA.", "Ikiwa imeazimia kuwapa watoto nafasi, MASA inawasiliana na shule ya umma waliyosoma awali, ambayo watoto waliiacha wakiwa na deni kubwa baada ya baba yao kufariki. Mwalimu mkuu hakubali tu kuwasajili watoto wote sita, bali pia anasaidia kupata sare na kufuta deni la karo baada ya makubaliano na MASA.")}</p><p>{t("Joel, Levi and their siblings are finally back in the classroom, in a school close to home, giving them an opportunity to learn and chase their dreams.", "Joel, Levi na ndugu zao hatimaye wamerudi darasani, katika shule iliyo karibu na nyumbani, na kupata nafasi ya kujifunza na kufuata ndoto zao.")}</p></div><div class="side"><div class="pull big"><b>6</b> <span>{t("children back in the classroom", "watoto wamerudi darasani")}</span></div></div></div>
    <div role="group" class="chapter last-chapter" aria-labelledby="ch4"><div class="words-col"><h4 id="ch4" tabindex="-1">{t("Reflections", "Tafakari")}</h4><p>{t("What began as a chance encounter with two boys on a beach grew into a powerful reminder of why we do this work. Joel and Levi's story highlights:", "Kilichoanza kama mkutano wa bahati na wavulana wawili ufukweni kiligeuka kuwa ukumbusho mzito wa kwa nini tunafanya kazi hii. Hadithi ya Joel na Levi inaonyesha:")}</p></div>
    <ul class="lessons"><li>{t("The hidden struggles of many families, even within systems designed to help.", "Mapambano yaliyofichika ya familia nyingi, hata ndani ya mifumo iliyoundwa kusaidia.")}</li><li>{t("The resilience of children, who despite hunger and hardship still hold on to big dreams.", "Ustahimilivu wa watoto, ambao licha ya njaa na shida bado wanashikilia ndoto kubwa.")}</li><li>{t("The importance of intervention, even when unplanned, because sometimes the smallest act, stopping to talk to a child on the beach, can redirect the course of an entire family's future.", "Umuhimu wa kuchukua hatua, hata kama haikupangwa, kwa sababu wakati mwingine tendo dogo kabisa, kusimama kuzungumza na mtoto ufukweni, linaweza kubadilisha mustakabali wa familia nzima.")}</li></ul>
    <p class="actions"><a class="btn" href="give.html?for=School%20fees">{t("Help a child like Joel or Levi", "Saidia mtoto kama Joel au Levi")}</a></p></div>
   </div>
   <div class="turn"><button type="button" class="btn pale" data-turn="-1">{t("Previous chapter", "Sura iliyopita")}</button><button type="button" class="btn" data-turn="1"><span data-n="0">{t("Next: the family", "Ifuatayo: familia")}</span><span data-n="1">{t("Next: the obstacle", "Ifuatayo: kikwazo")}</span><span data-n="2">{t("Next: back to school", "Ifuatayo: kurudi shuleni")}</span><span data-n="3">{t("Next: why it matters", "Ifuatayo: kwa nini ni muhimu")}</span><span data-n="4">{t("Start the story again", "Anza hadithi tena")}</span></button></div>
  </article>
 </div>
</section>

<section class="month curve" id="month" hidden>
 <div class="wrap">
  <h2 class="ink">{t("MASA story of the month", "Hadithi ya MASA ya mwezi")}</h2>
  <p class="when" id="monthname"></p>
  <div class="split top-align">
   <figure><div id="monthphoto"></div><figcaption id="monthcaption"></figcaption></figure>
   <div><ol class="path" id="monthpath"></ol><p><a class="btn" href="give.html?for=School%20fees">{t("Help a child like them", "Saidia mtoto kama wao")}</a></p></div>
  </div>
 </div>
</section>

<section class="stories" id="stories" hidden><div class="wrap"><h2>{t("In their own words", "Kwa maneno yao wenyewe")}</h2><div id="storylist"></div></div></section>

<section class="about curve" id="about">
 <div class="wrap">
  <div class="split">
   <div>
    <p class="letters" {aria("MA from Mary, SA from Samuel", "MA kutoka Mary, SA kutoka Samuel")}><span><b>MA</b>ry</span> <span><b>SA</b>muel</span></p>
    <h2>{t("Named after our parents", "Jina la wazazi wetu")}</h2>
    <p class="lead">{t("Sisters Molly and Marcella Abudho began MASA in honour of their late parents, Mary and Samuel.", "Dada Molly na Marcella Abudho walianzisha MASA kwa heshima ya wazazi wao marehemu, Mary na Samuel.")}</p>
    <p>{t("What started with a few eager students now reaches their families too, because a child does not learn alone.", "Kilichoanza na wanafunzi wachache wenye hamu sasa kinafikia familia zao pia, kwa sababu mtoto hasomi peke yake.")}</p>
   </div>
   {pic("elders", "Three women and a man of the MASA community seated and standing beside a stone wall", "Wanawake watatu na mwanamume mmoja wa jamii ya MASA kando ya ukuta wa mawe", "A gathering beside the coral stone wall.", "Mkutano kando ya ukuta wa mawe.", "soft")}
  </div>

  <div class="purpose">
   <div><h3>{t("Our mission", "Dhamira yetu")}</h3><p>{word("mission", "To empower children through quality education and a supportive family environment, guided by holistic Kingdom living.", "Kuwawezesha watoto kupitia elimu bora na mazingira ya kifamilia yenye msaada, tukiongozwa na maisha kamili ya Ufalme.")}</p></div>
   <div><h3>{t("Our vision", "Maono yetu")}</h3><p>{word("vision", "To sow the seeds of God's truth in rural communities through education and sustainable livelihood support.", "Kupanda mbegu za kweli ya Mungu katika jamii za vijijini kupitia elimu na njia endelevu za kipato.")}</p></div>
  </div>

  <h3 class="mid">{t("Every child matters. So we hold to four things.", "Kila mtoto ni muhimu. Kwa hiyo tunashikilia mambo manne.")}</h3>
  <dl class="values">{VALUE_HTML}</dl>

  <h3 class="mid">{t("Our founders", "Waanzilishi wetu")}</h3>
  <div class="founders">
  {founder("molly", "Molly Abudho Katei", "Co-founder. Brings project planning and workforce management experience from across the Middle East and Africa.", "Mwanzilishi mwenza. Ana uzoefu wa kupanga miradi na usimamizi wa wafanyakazi Mashariki ya Kati na Afrika.", ("Molly holds a Master's in Project Planning and Management from the University of Nairobi and a Bachelor's in Business Administration (Marketing) from Kenya Methodist University. She has served in senior roles at a leading global technology company, earning several Service Excellence Awards. Her leadership is grounded in faith, resilience and service.", "Molly ana Shahada ya Uzamili katika Upangaji na Usimamizi wa Miradi kutoka Chuo Kikuu cha Nairobi, na Shahada ya Usimamizi wa Biashara (Masoko) kutoka Kenya Methodist University. Amehudumu katika nafasi za juu kwenye kampuni kubwa ya teknolojia ya kimataifa na kupata tuzo kadhaa za huduma bora. Uongozi wake umejengwa juu ya imani, uvumilivu na utumishi."))}
  {founder("marcella", "Marcella Riwo Abudho", "Co-founder. An academic and community leader, lecturing at Pwani University and studying for a doctorate in Szczecin, Poland.", "Mwanzilishi mwenza. Msomi na kiongozi wa jamii, mhadhiri Chuo Kikuu cha Pwani na mwanafunzi wa uzamivu Szczecin, Poland.", ("Marcella is a doctoral candidate in management and quality sciences at the University of Szczecin. She holds an MBA in Strategic Management and a First Class Bachelor's in Business Management and IT from Kabarak University, and has published in international journals.", "Marcella ni mwanafunzi wa uzamivu wa sayansi ya usimamizi na ubora katika Chuo Kikuu cha Szczecin. Ana MBA ya Usimamizi wa Kimkakati na Shahada ya daraja la kwanza ya Usimamizi wa Biashara na TEHAMA kutoka Chuo Kikuu cha Kabarak, na amechapisha makala katika majarida ya kimataifa."))}
  </div>

  <div class="split protect top-align" id="protect">
   {pic("consent", "A parent's hands filling in MASA's photo and story consent form, written in Kiswahili", "Mikono ya mzazi ikijaza fomu ya ridhaa ya picha na hadithi ya MASA", "The consent form, in Kiswahili. Names are blurred.", "Fomu ya ridhaa. Majina yamefichwa.", "soft")}
   <div><h3>{t("Their story is theirs", "Hadithi yao ni yao")}</h3>
    <p class="lead">{t("Every face on this website belongs to a family. Before we use a child's photo, video or story, we ask a parent to read and sign a consent form in Kiswahili.", "Kila sura kwenye tovuti hii ni ya familia fulani. Kabla ya kutumia picha, video au hadithi ya mtoto, tunamwomba mzazi asome na kusaini fomu ya ridhaa kwa Kiswahili.")}</p>
    <div class="terms">
     <div><h4>{t("Where it may appear", "Inaweza kutumika wapi")}</h4><ul><li>{t("Books, leaflets and reports", "Vitabu, vipeperushi na ripoti")}</li><li>{t("Social media and the MASA website", "Mitandao ya kijamii na tovuti ya MASA")}</li><li>{t("Community and donor meetings", "Mikutano ya jamii na wafadhili")}</li></ul></div>
     <div><h4>{t("What the form tells parents", "Fomu inawaeleza nini wazazi")}</h4><ul><li>{t("They can say yes or no.", "Wanaweza kukubali au kukataa.")}</li><li>{t("Photos and stories are used only to support MASA's work.", "Picha na hadithi zinatumika tu kusaidia kazi ya MASA.")}</li><li>{t("No payment is made for their use.", "Hakuna malipo kwa matumizi hayo.")}</li><li>{t("They can withdraw consent in writing at any time. What has already been published stays.", "Wanaweza kuondoa ridhaa kwa maandishi wakati wowote. Machapisho yaliyokwisha tolewa yatabaki.")}</li></ul></div>
    </div>
    <p><a class="btn pale" href="#contact">{t("Ask us about a photo", "Tuulize kuhusu picha")}</a></p></div>
  </div>
 </div>
</section>

<section class="kilifi" id="kilifi">
 <div class="wrap">
  <h2>{t("Why Kilifi", "Kwa nini Kilifi")}</h2>
  <p class="lead">{t("Poverty in Kilifi is more than three times what it is in Nairobi.", "Umaskini Kilifi ni zaidi ya mara tatu ya ule wa Nairobi.")}</p>
  <div class="gap-grid">
   <div class="chart gaps">
    <h3>{t("People living below the poverty line", "Watu wanaoishi chini ya mstari wa umaskini")} <small>(2022)</small></h3>
    {gap()}
    <p>{t(f"Only {WORSE} of Kenya's 47 counties are worse off than Kilifi.", f"Ni kaunti {WORSE} tu kati ya 47 za Kenya zilizo katika hali mbaya kuliko Kilifi.")}</p>
    <p><a class="btn" href="give.html">{t("Donate to a child in Kilifi", "Changia mtoto Kilifi")}</a></p>
   </div>
   <div class="mapbox">{kenya_map()}
    <p class="maphint">{t("Tap a county to compare it with Kilifi.", "Gusa kaunti kuilinganisha na Kilifi.")}</p>
    <div class="ccard" id="ccard" aria-live="polite" hidden></div>
    <p class="key" aria-hidden="true"><span>{t("Fewer poor", "Maskini wachache")}</span><i style="background:#f4dde0"></i><i style="background:#e3a9b1"></i><i style="background:#c96374"></i><i style="background:#a4243c"></i><i style="background:#5a0b1d"></i><span>{t("More poor", "Maskini wengi")}</span></p>
    <div class="views" role="group" {aria("Map view", "Mwonekano wa ramani")}><button type="button" data-view="kenya" aria-pressed="true">{t("Show all of Kenya", "Onyesha Kenya nzima")}</button><button type="button" data-view="kilifi" aria-pressed="false">{t("Zoom in to Kilifi", "Sogeza karibu Kilifi")}</button></div>
   </div>
  </div>

  <h3 class="mid">{t("Where Kilifi stands among all 47 counties", "Kilifi ilipo kati ya kaunti zote 47")}</h3>
  {county_chart()}
  <p class="source">{t("Source:", "Chanzo:")} <a href="https://www.knbs.or.ke/wp-content/uploads/2024/10/The-Kenya-Poverty-Report-2022.pdf">KNBS, The Kenya Poverty Report 2022</a>. {t("Map outlines: svg-maps, CC BY 4.0.", "Ramani: svg-maps, CC BY 4.0.")}</p>

  <div class="room-block">{CHAIR}
   <h3 class="mid">{t("Fewer children in Kilifi move from primary to secondary school.", "Watoto wachache zaidi Kilifi wanatoka shule ya msingi kwenda sekondari.")}</h3>
   <div class="split top-align chart">
    {compare("Pupils who moved from primary to secondary school", "Wanafunzi waliotoka shule ya msingi kwenda sekondari", [("Kilifi", "Kilifi", 81, "kil"), ("National average", "Wastani wa kitaifa", 86, "nat"), ("Nairobi", "Nairobi", 90, "nbo")], "%", 2020, 100)}
    {compare("Average years spent in school", "Wastani wa miaka shuleni", [("Kilifi", "Kilifi", 6.7, "kil"), ("National average", "Wastani wa kitaifa", 7.8, "nat"), ("Nairobi", "Nairobi", 10.5, "nbo")], "", 2014, 12)}
   </div>
   <div class="split top-align seats">
    <div>
     <h4>{t("Children of secondary age who are in secondary school", "Watoto wenye umri wa sekondari walio shule ya sekondari")} <small>(2020)</small></h4>
     <p class="count"><b id="count">31%</b> <span id="chairline" aria-live="polite">{t("of children in Kilifi are enrolled in secondary school", "ya watoto Kilifi wamesajiliwa shule ya sekondari")}</span></p>
     <p class="chairnote">{t("Picture 100 children. Only the filled chairs have someone in them.", "Fikiria watoto 100. Viti vilivyojaa tu ndivyo vyenye mtu.")}</p>
     <div class="switch" role="group" {aria("Compare", "Linganisha")}>
      <button type="button" aria-pressed="true" data-n="31" data-en="of children in Kilifi are enrolled in secondary school" data-swt="ya watoto Kilifi wamesajiliwa shule ya sekondari" data-plt="{pl('of children in Kilifi are enrolled in secondary school')}">Kilifi</button>
      <button type="button" aria-pressed="false" data-n="54" data-en="of children across Kenya are enrolled in secondary school" data-swt="ya watoto kote Kenya wamesajiliwa shule ya sekondari" data-plt="{pl('of children across Kenya are enrolled in secondary school')}">{t("National average", "Wastani wa kitaifa")}</button>
     </div>
     <div class="room" id="room" aria-hidden="true"></div>
    </div>
    <figure class="withline">{pic("meeting", "Families and students seated on blue chairs under palm trees at a community meeting", "Familia na wanafunzi wameketi kwenye viti vya bluu chini ya minazi", "A community meeting under the palms.", "Mkutano wa jamii chini ya minazi.", "soft")}<figcaption>{word("parents", "Our parents, Mary and Samuel, support us in spirit.", "Wazazi wetu, Mary na Samuel, wanatuunga mkono kiroho.")}</figcaption></figure>
   </div>
   <p class="source">{t("Sources:", "Vyanzo:")} <a href="https://kippra.or.ke/wp-content/uploads/2024/09/Kilifi-County-Labour-Productivity.pdf">KIPPRA, Kilifi</a>, <a href="https://kippra.or.ke/wp-content/uploads/2024/09/Nairobi-County-Labour-Productivity.pdf">KIPPRA, Nairobi</a>. {t("Secondary enrolment is the net rate; some older children are still in primary school.", "Usajili wa sekondari ni kiwango halisi; baadhi ya watoto wakubwa bado wako shule ya msingi.")}</p>
  </div>
 </div>
</section>

<section class="involved curve" id="involved">
 <div class="wrap">
  <h2>{t("Come and stand with us", "Njoo usimame nasi")}</h2>
  <p class="lead">{t("Teach something you know. Mentor a student. Visit. Or bring your whole organisation.", "Fundisha unachokijua. Mshauri mwanafunzi. Tutembelee. Au njoo na shirika lako zima.")}</p>
  <div class="invite">
   <form class="send paper" data-subject="Volunteer or partner application" novalidate><input class="trap" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label>{t("Your name", "Jina lako")}<input name="name" maxlength="80" autocomplete="name" required {ph(*EXAMPLE_NAME)}></label>
    <label>{t("Phone or email", "Simu au barua pepe")}<input name="contact" maxlength="120" required {ph(*EXAMPLE_CONTACT)}></label>
    {choices("help", "How would you like to help?", "Ungependa kusaidia vipi?", [("Volunteer", "Volunteer", "Kujitolea"), ("Mentor a student", "Mentor a student", "Kumshauri mwanafunzi"), ("Partner as an organisation", "Partner as an organisation", "Ushirikiano wa shirika")])}
    <button class="btn">{t("Send my application", "Tuma maombi yangu")}</button><p class="status" role="status"></p>
   </form>
   {pic("handingout", "Volunteers and families packing bags of books and supplies", "Wajitoleaji na familia wakipakia mifuko ya vitabu na vifaa", "Many hands pack the bags.", "Mikono mingi hupakia mifuko.", "soft fill")}
   {film("dance", 22.3, 32, "Video of families and visitors singing and dancing", "Video ya familia na wageni wakiimba na kucheza", "Singing and dancing together.", "Kuimba na kucheza pamoja.")}
  </div>
  <form class="send inline" data-subject="Newsletter sign-up" novalidate><input class="trap" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true"><label>{t("Hear from us by email", "Pata habari zetu kwa barua pepe")}<input name="email" maxlength="120" type="email" autocomplete="email" required {ph(*EXAMPLE_EMAIL)}></label><button class="btn sun">{t("Sign me up for updates", "Niandikishe kwa habari")}</button><p class="status" role="status"></p></form>
 </div>
</section>

<section class="extra" id="photos" hidden><div class="wrap"><h2>{t("More from the ground", "Zaidi kutoka mashinani")}</h2><div class="more" id="gallery"></div></div></section>

<section class="extra" id="partners-box" hidden><div class="wrap"><h2>{t("Our partners", "Washirika wetu")}</h2><ul class="list" id="partners"></ul></div></section>
<section class="extra" id="reports" hidden><div class="wrap"><h2>{t("Where your money goes", "Pesa zako zinakwenda wapi")}</h2><ul class="list" id="reportlist"></ul></div></section>

<section class="ask curve">
 <div class="wrap ask-grid">
  <div class="faq" id="faq"><h2>{t("Questions people ask", "Maswali yanayoulizwa")}</h2><div id="faqlist"></div></div>
  <div class="contact" id="contact"><h2>{t("Send us a message", "Tutumie ujumbe")}</h2>
   <p>{t("Ask about sponsoring a child, planning a visit, or anything else.", "Uliza kuhusu kumdhamini mtoto, kupanga ziara, au jambo lolote.")}</p>
   <form class="send paper" data-subject="Website message" novalidate><input class="trap" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label>{t("Your name", "Jina lako")}<input name="name" maxlength="80" autocomplete="name" required {ph(*EXAMPLE_NAME)}></label>
    <label>{t("Phone or email", "Simu au barua pepe")}<input name="contact" maxlength="120" required {ph(*EXAMPLE_CONTACT)}></label>
    <label>{t("Your message", "Ujumbe wako")}<textarea name="message" maxlength="2000" rows="3" required {ph("e.g. I would like to sponsor a child", "mf. Ningependa kumdhamini mtoto")}></textarea></label>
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
  <div class="cover">
   {pic("giftday", "A boy in a maroon MASA shirt holding a new book, smiling with three women, one holding a MASA bag, and a man behind them", "Mvulana mwenye fulana ya MASA ameshika kitabu kipya, akitabasamu na wanawake watatu, mmoja akiwa na mfuko wa MASA, na mwanamume nyuma yao", "A gift day in Kilifi.", "Siku ya zawadi Kilifi.", "", True)}
   <img class="seal" src="images/logo-mark.svg" alt="" width="70" height="49">
   <div class="words">
    <h2>{t("Restoring hope and opening doors for children and families", "Kurejesha matumaini na kufungua milango kwa watoto na familia")}</h2>
    <p class="for">{t("Your gift can pay for", "Mchango wako unaweza kulipia")}</p>
    <div class="picks"><button type="button" data-pick="School fees">{t("School fees", "Karo")}</button><button type="button" data-pick="Uniforms and stationery">{t("Uniforms and stationery", "Sare na vifaa")}</button><button type="button" data-pick="School meals">{t("School meals", "Chakula shuleni")}</button><button type="button" data-pick="Young mothers">{t("Young mothers", "Akina mama wachanga")}</button><button type="button" data-pick="Scholarships">{t("Scholarships", "Ufadhili wa masomo")}</button><button type="button" data-pick="Mentorship">{t("Mentorship", "Ushauri")}</button><button type="button" data-pick="Hygiene support">{t("Hygiene support", "Vifaa vya usafi")}</button></div>
   </div>
   <p class="secured"><span class="lock"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>{t("Payments secured by Paystack", "Malipo yanalindwa na Paystack")}</span><span class="ways"><img class="mpesa" src="images/mpesa.png" alt="M-Pesa" width="54" height="28"><span class="chip-logo"><img src="images/visa.png" alt="Visa" width="56" height="18"></span><span class="chip-logo"><img src="images/mastercard.png" alt="Mastercard" width="44" height="26"></span></span></p>
  </div>
  <p><a id="waq" data-wa href="https://wa.me/{WA}">{t("Questions about giving? Chat with us on WhatsApp", "Una swali kuhusu kuchangia? Zungumza nasi kwa WhatsApp")}</a></p>
  <div class="pays light"><a href="tel:+254722755976"><b data-c="mpesa">+254 722 755 976</b><span class="payee" data-c="mpesa_name">Molly Katei</span><span class="pm"><img class="mpesa" src="images/mpesa.png" alt="M-Pesa" width="68" height="35">{t("Payment by M-Pesa", "Malipo kwa M-Pesa")}</span></a><a href="tel:+48794539381"><b data-c="blik">+48 794 539 381</b><span class="payee" data-c="blik_name">Marcella Abudho</span><span class="pm"><img class="blik" src="images/blik.png" alt="BLIK" width="62" height="37">{t("Payment by BLIK", "Malipo kwa BLIK")}</span></a></div><p class="safe">{t("Before you confirm, check that the name on your phone matches the name shown here. MASA will never ask for your PIN.", "Kabla ya kuthibitisha, hakikisha jina kwenye simu yako linalingana na jina lililoonyeshwa hapa. MASA haitakuuliza nambari yako ya siri (PIN) kamwe.")}</p>
 </div>
 <div class="panel">
  <form id="donate" novalidate>
   <p class="closed" id="closed" hidden><b>{t("Online giving is being set up.", "Mfumo wa kuchangia mtandaoni unaandaliwa.")}</b> {t("No money is taken on this page. Tell us what you would like to give and we will reply with how.", "Hakuna pesa inayotozwa kwenye ukurasa huu. Tuambie unachotaka kutoa nasi tutakujibu jinsi ya kufanya.")}</p>
   <p class="closed" id="abroad" hidden>{t("This page does not take PLN payments yet. Send us your amount and we will reply with how.", "Ukurasa huu bado haupokei malipo ya PLN. Tutumie kiasi chako nasi tutakujibu jinsi ya kulipa.")}</p>
   <fieldset class="cur"><legend>{t("Currency", "Sarafu")}</legend><div class="slide">
    <label><input type="radio" name="cur" value="KES" checked><span>KSh</span></label><label><input type="radio" name="cur" value="USD"><span>USD</span></label><label><input type="radio" name="cur" value="PLN"><span>PLN</span></label></div></fieldset>
   <p class="abroadtip">{t("Paying by card from outside Kenya? Don't worry. Choose USD, and your bank converts it for you.", "Unalipa kwa kadi ukiwa nje ya Kenya? Usijali. Chagua USD, na benki yako itabadilisha pesa.")}</p>
   <fieldset class="amounts"><legend>{t("Amount", "Kiasi")}</legend><div data-amounts></div></fieldset>
   <label>{t("Type amount", "Andika kiasi")}<input name="other" type="number" inputmode="numeric" min="1" {ph("e.g. 1500", "mf. 1500")}></label>
   {choices("for", "Use my gift for", "Tumia mchango wangu kwa", [("Where most needed", "Where it is needed most", "Penye hitaji kubwa zaidi"), ("School fees", "School fees", "Karo"), ("Uniforms and stationery", "Uniforms and stationery", "Sare na vifaa"), ("School meals", "School meals", "Chakula shuleni"), ("Young mothers", "Young mothers", "Akina mama wachanga"), ("Scholarships", "Scholarships", "Ufadhili wa masomo"), ("Mentorship", "Mentorship", "Ushauri"), ("Hygiene support", "Hygiene support", "Vifaa vya usafi")])}
   <fieldset class="how"><legend>{t("How would you like to pay?", "Ungependa kulipa vipi?")}</legend><div>
     <label><input type="radio" name="method" value="mpesa" checked><span><b>M-Pesa</b><img class="mpesa" src="images/mpesa.png" alt="" width="60" height="31"><small>{t("Shillings", "Shilingi")}</small></span></label>
     <label class="m-blik"><input type="radio" name="method" value="blik"><span><b>BLIK</b><img class="blik" src="images/blik.png" alt="" width="50" height="30"><small>{t("Send to", "Tuma kwa")} <span data-c="blik">+48 794 539 381</span>, <span data-c="blik_name">Marcella Abudho</span></small></span></label>
     <label><input type="radio" name="method" value="card"><span><b>{t("Credit or debit card", "Kadi ya mkopo au ya benki")}</b><small>{t("Shillings or dollars", "Shilingi au dola")}</small></span></label></div>
     <p class="paid">{t("M-Pesa and card payments are handled by Paystack.", "Malipo ya M-Pesa na kadi yanashughulikiwa na Paystack.")}</p>
     <p class="note" id="switched" role="status"></p></fieldset>
   <p class="abroadtip mpesanext" id="mpesanext" hidden>{t("Now add your name and email, then tap Give. Enter your M-Pesa number on the next screen and the prompt will come to your phone.", "Sasa weka jina na barua pepe, kisha gusa Changia. Weka nambari yako ya M-Pesa kwenye skrini inayofuata na ombi litakuja kwa simu yako.")}</p>
   <div id="details">
    <label>{t("Your name", "Jina lako")}<input name="name" enterkeyhint="next" maxlength="80" autocomplete="name" required {ph(*EXAMPLE_NAME)}></label>
    <label>{t("Email for your receipt", "Barua pepe ya risiti")}<input name="email" maxlength="120" type="email" autocomplete="email" required {ph(*EXAMPLE_EMAIL)}></label>
   </div>
   <div id="blikbox" hidden>
    <p class="abroadtip">{t("Open your bank app and send", "Fungua programu ya benki yako utume")} <b data-blikamount>PLN 100</b> {t("by BLIK to the number above.", "kwa BLIK kwa nambari iliyo hapo juu.")}</p>
    <button type="button" class="btn wide" id="copyblik">{t("Copy the number", "Nakili nambari")}</button>
    <p class="queries">{t("Got any queries?", "Una maswali?")} <a href="mailto:{MAIL}?subject=Question%20about%20BLIK">{t("Send email", "Tuma barua pepe")}</a></p>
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
{p("Payments", "Malipo", "Paystack processes the M-Pesa and card payments made on this website. It receives your name, email and what your gift is for, and asks for your phone number or card details in its own window. Card details and M-Pesa PINs never reach this website or MASA.", "Paystack inashughulikia malipo ya M-Pesa na kadi yanayofanywa kwenye tovuti hii. Inapokea jina lako, barua pepe na mchango wako ni wa nini, na inaomba nambari ya simu au maelezo ya kadi kwenye dirisha lake. Maelezo ya kadi na PIN za M-Pesa hazifikii tovuti hii wala MASA.")}
{p("How we use it", "Tunavyoitumia", "To record your gift, send your receipt and reply to you. We do not sell your details. What you write in our forms is sent to us by email through a service called Web3Forms.", "Kurekodi mchango wako, kutuma risiti na kukujibu. Hatuuzi maelezo yako. Unachoandika kwenye fomu zetu kinatumwa kwetu kwa barua pepe kupitia huduma inayoitwa Web3Forms.")}
{p("Our team's records", "Kumbukumbu za timu yetu", "Our team keeps a private list of gifts received and of people who asked to help, so that we can thank them and call them back. The list is stored privately with GitHub, the service that also hosts this website.", "Timu yetu huweka orodha ya faragha ya michango iliyopokelewa na ya watu walioomba kusaidia, ili tuweze kuwashukuru na kuwapigia simu. Orodha huhifadhiwa kwa faragha katika GitHub, huduma inayohifadhi tovuti hii pia.")}
{p("Counting visits", "Kuhesabu ziara", "When visitor counting is switched on, we ask you first. If you agree, we count the pages read, the country or area, phone or computer, and the website you came from, using a service called GoatCounter. It uses no cookies and does not tell us your name.", "Kuhesabu wageni kukiwashwa, tunakuuliza kwanza. Ukikubali, tunahesabu kurasa zilizosomwa, nchi au eneo, simu au kompyuta, na tovuti uliyotoka, kwa kutumia huduma inayoitwa GoatCounter. Haitumii vidakuzi na haituambii jina lako.")}
{p("On your device", "Kwenye kifaa chako", "We remember your language, your reading settings and your answer to the counting question in your browser. We set no advertising cookies.", "Tunakumbuka lugha yako, mipangilio ya usomaji na jibu lako kuhusu kuhesabiwa kwenye kivinjari. Hatuweki vidakuzi vya matangazo.")}
{p("Photos of children", "Picha za watoto", "A parent or guardian can withdraw consent in writing at any time. Write to us and we will stop using the photo or video in anything new.", "Mzazi au mlezi anaweza kuondoa ridhaa kwa maandishi wakati wowote. Tuandikie nasi tutaacha kutumia picha au video hiyo katika kitu chochote kipya.")}
{p("Your choices", "Haki zako", f"Ask to see, correct or delete your details by writing to {MAIL}.", f"Omba kuona, kurekebisha au kufuta maelezo yako kwa kuandikia {MAIL}.").replace("<p><span ", "<p><span data-mail ")}
</section>'''

COOKIES = f'''<section class="prose"><h1>{t("Cookie policy", "Sera ya vidakuzi")}</h1>
{p("The short version", "Kwa ufupi", "This website sets no cookies of its own and shows no adverts.", "Tovuti hii haiweki vidakuzi vyake yenyewe na haionyeshi matangazo.")}
{p("What stays on your device", "Kinachobaki kwenye kifaa chako", "Your browser remembers your language, your reading settings and your answer to the counting question, so that you are not asked again. Clearing your browser data removes them.", "Kivinjari chako hukumbuka lugha, mipangilio ya usomaji na jibu lako kuhusu kuhesabiwa, ili usiulizwe tena. Ukifuta data ya kivinjari, vinaondoka.")}
{p("Counting visits", "Kuhesabu ziara", "When visitor counting is switched on, we ask you first. If you agree, we count the pages read, the country or area, phone or computer, the language you read in, the website you came from, and whether a donate or WhatsApp button was pressed. We use GoatCounter, which uses no cookies and does not tell us your name. If you say no, nothing is counted.", "Kuhesabu wageni kukiwashwa, tunakuuliza kwanza. Ukikubali, tunahesabu kurasa zilizosomwa, nchi au eneo, simu au kompyuta, lugha unayosoma, tovuti uliyotoka, na kama kitufe cha kuchangia au WhatsApp kilibonyezwa. Tunatumia GoatCounter, ambayo haitumii vidakuzi wala haituambii jina lako. Ukikataa, hakuna kinachohesabiwa.")}
{p("Payments", "Malipo", "Paystack handles payments in its own secure window and may use its own cookies there.", "Paystack inashughulikia malipo kwenye dirisha lake salama na inaweza kutumia vidakuzi vyake humo.")}
{p("Other services", "Huduma nyingine", "Buttons that open WhatsApp, Facebook, Instagram, TikTok or a calendar take you to those services, which have their own cookie rules.", "Vitufe vinavyofungua WhatsApp, Facebook, Instagram, TikTok au kalenda vinakupeleka kwenye huduma hizo, zenye sheria zao za vidakuzi.")}
<h2>{t("Changing your mind", "Kubadilisha uamuzi")}</h2><p>{t("Use Cookie choices at the bottom of any page. It appears once counting is switched on.", "Tumia Chaguo za vidakuzi chini ya ukurasa wowote. Huonekana kuhesabu kukiwashwa.")}</p>
<p><button class="btn pale" type="button" data-consent hidden>{t("Cookie choices", "Chaguo za vidakuzi")}</button></p>
</section>'''

CONSENT = f'''<div id="consent" role="region" {aria("Cookie choices", "Chaguo za vidakuzi")} hidden>
 <p>{t("May we count your visit? No cookies, no names, only what was read and roughly from where.", "Tunaweza kuhesabu ziara yako? Bila vidakuzi, bila majina, ni kile kilichosomwa na takriban kutoka wapi tu.")} <a href="cookies.html">{t("Cookie policy", "Sera ya vidakuzi")}</a></p>
 <div><button class="btn" type="button" data-answer="yes">{t("Yes, count me", "Ndiyo, nihesabu")}</button><button class="btn pale" type="button" data-answer="no">{t("No thanks", "Hapana, asante")}</button></div>
</div>'''

PAGES = {"index.html": ("MASA Elimu Kwa Neema: education by grace in Kilifi", INDEX),
         "give.html": ("Donate | MASA Elimu Kwa Neema", GIVE),
         "privacy.html": ("Privacy policy | MASA Elimu Kwa Neema", PRIVACY),
         "cookies.html": ("Cookie policy | MASA Elimu Kwa Neema", COOKIES)}

fallback = json.dumps(content, ensure_ascii=False).replace("</", "<\\/")

def into_parts(body):
    """Adds data-tab to each block, and lists which ids sit in which part."""
    out, ids = [], {}
    for n, chunk in enumerate(re.split(r"(?=<section\b)", body)):
        if chunk.startswith("<section"):
            head = chunk[:chunk.index(">")]
            sid = re.search(r'\bid="([^"]+)"', head)
            key = sid.group(1) if sid else re.search(r'class="([a-z]+)', head).group(1)
            part = PARTS[key]
            chunk = chunk.replace("<section", f'<section data-tab="{part}"', 1)
            for i in re.findall(r'\bid="([^"]+)"', chunk):
                ids[i] = part
        out.append(chunk)
    return "".join(out), ids

# runs before anything is drawn: the right language and the right part from the first moment
def guard(script):
    """The browser refuses any code, frame or connection that is not on this list."""
    mine = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
    rules = ("default-src 'self'", f"script-src 'self' 'sha256-{mine}' https://js.paystack.co",
             "style-src 'self' 'unsafe-inline' https://paystack.com https://*.paystack.co",
             "img-src 'self' data: blob: https://*.goatcounter.com", "media-src 'self' blob:", "font-src 'self'",
             "connect-src 'self' https://api.web3forms.com https://api.paystack.co", "frame-src https://checkout.paystack.com",
             "object-src 'none'", "base-uri 'none'", "form-action 'self'")
    return f'<meta http-equiv="Content-Security-Policy" content="{"; ".join(rules)}">'

FIRST = """(function(d,parts){d.classList.add('js');var l;try{l=localStorage.getItem('lang')}catch(e){}
if(l!=='en'&&l!=='sw'&&l!=='pl')l=/^pl\\b/i.test(navigator.language||'')?'pl':'en';
if(l!=='en'){d.lang=l;d.classList.add('wait-lang');setTimeout(function(){d.classList.remove('wait-lang')},4000)}
document.addEventListener('error',function(e){if(e.target&&/js\\/app\\.js/.test(e.target.src||''))d.classList.remove('js','wait-lang')},true);
if(parts){d.dataset.tab=parts[location.hash.slice(1)]||'home'}})(document.documentElement,PARTSMAP)"""

for name, (title, body) in PAGES.items():
    parts = None
    if name == "index.html":
        body, parts = into_parts(body)
    first = FIRST.replace("PARTSMAP", json.dumps(parts, separators=(",", ":")))
    (ROOT / name).write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
{guard(first)}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="School fees, uniforms, mentorship and family support for children in rural Kilifi, Kenya.">
<meta property="og:title" content="{title}">
<meta property="og:description" content="School fees, uniforms, mentorship and family support for children in rural Kilifi, Kenya.">
<meta property="og:image" content="{SITE_URL}images/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#4d0a19">
<link rel="icon" href="images/logo-mark.svg" type="image/svg+xml">
<link rel="preload" href="fonts/young-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>{first}</script>
<link rel="stylesheet" href="css/style.css">
</head>
<body class="page-{name[:-5]}">
{header()}
<main id="main">
{body}
</main>
{FOOTER}
{CONSENT}
<script type="application/json" id="fallback">{fallback}</script>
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
var to=/donat|give|sponsor/.test(p)?"give.html":/about|mission|founder|team/.test(p)?"index.html#about":/contact/.test(p)?"index.html#contact":/volunteer|involve|partner/.test(p)?"index.html#involved":/priva/.test(p)?"privacy.html":/cookie/.test(p)?"cookies.html":"index.html";
addEventListener("DOMContentLoaded",function(){document.querySelector("a").href=base+to});
location.replace(base+to)})()''', "/"), encoding="utf-8")
# the built-in wording, so the dashboard starts from what is really on the website
(ROOT / "admin").mkdir(exist_ok=True)
(ROOT / "admin/words.json").write_text(json.dumps(WORDS, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
if MISSING:
    raise SystemExit("Polish wording is missing in words_pl.py for:\n" + "\n".join(repr(m) for m in sorted(MISSING)))
print("Built", ", ".join(PAGES), "about.html 404.html")
