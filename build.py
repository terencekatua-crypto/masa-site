#!/usr/bin/env python3
"""Builds the pages. Edit the words here, then run:  python3 build.py
Photos, stories, events, reports, partners, FAQ and keys live in data/content.json (no build needed once online)."""
import html, json, re, pathlib

ROOT = pathlib.Path(__file__).parent

def t(en, sw):
    """A piece of text in English with its Kiswahili version."""
    return f'<span data-sw="{html.escape(sw)}">{en}</span>'

NAV = [("index.html#kilifi", "Why Kilifi", "Kwa nini Kilifi"),
       ("index.html#work", "Our work", "Kazi yetu"),
       ("index.html#field", "From the ground", "Kutoka mashinani"),
       ("about.html", "About us", "Kutuhusu"),
       ("index.html#involved", "Get involved", "Shiriki")]

def header(page):
    links = "".join(f'<a href="{u}"{" aria-current=\"page\"" if u == page else ""}>{t(a, b)}</a>' for u, a, b in NAV)
    return f'''<a class="skip" href="#main">{t("Skip to content", "Ruka hadi maudhui")}</a>
<header class="top">
 <a class="brand" href="index.html"><img src="images/logo-mark.svg" alt="" width="58" height="40"><span><b>MASA</b><small>Elimu Kwa Neema</small></span></a>
 <nav id="menu" aria-label="Main">{links}</nav>
 <div class="tools">
  <button class="icon" data-open="search" aria-label="Search" data-sw-label="Tafuta"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/></svg></button>
  <button class="icon" data-open="access" aria-label="Accessibility settings" data-sw-label="Mipangilio ya usomaji"><svg viewBox="0 0 24 24"><circle cx="12" cy="4.5" r="1.8"/><path d="M4 8.5l8 1.5 8-1.5M12 10v5m0 0-3.5 6M12 15l3.5 6"/></svg></button>
  <button class="lang" id="lang" lang="sw">Kiswahili</button>
  <a class="btn give-top" href="give.html">{t("Donate", "Changia")}</a>
  <button class="icon burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
 </div>
</header>'''

FOOTER = f'''<footer>
 <blockquote>{t("Learn to do right; seek justice. Defend the oppressed. Take up the cause of the fatherless; plead the case of the widow.", "Jifunzeni kutenda mema; takeni hukumu na haki; wasaidieni walioonewa; mpatieni yatima haki yake; mteteeni mjane.")}<cite>{t("Isaiah 1:17", "Isaya 1:17")}</cite></blockquote>
 <div class="cols">
  <div><img src="images/logo-mark.svg" alt="MASA Elimu Kwa Neema" width="96" height="67" class="footmark"><p>{t("Education by grace, for children and families in rural Kilifi.", "Elimu kwa neema, kwa watoto na familia vijijini Kilifi.")}</p></div>
  <div><h2>{t("Talk to us", "Wasiliana nasi")}</h2>
   <p><a data-wa href="https://wa.me/254722755976">{t("Message us on WhatsApp", "Tutumie ujumbe WhatsApp")}</a><br><a href="tel:+254722755976">+254 722 755 976</a><br><a href="tel:+48794539381">+48 794 539 381</a><br><a href="mailto:masaelimukwaneema@gmail.com">masaelimukwaneema@gmail.com</a><br>Obed Edom, Syokimau, Machakos</p></div>
  <div><h2>{t("Follow and share", "Fuatilia na usambaze")}</h2>
   <p><a href="https://www.facebook.com/share/1CeLJMGQpw/">Facebook</a><br><a href="https://www.instagram.com/masaelimukwaneema">Instagram</a><br><a href="https://www.tiktok.com/@elimu.kwa.neema">TikTok</a><br><a data-share href="https://wa.me/?text=MASA%20Elimu%20Kwa%20Neema%20https%3A%2F%2Fmasaelimu.com">{t("Share MASA on WhatsApp", "Sambaza MASA kwa WhatsApp")}</a><br><a href="privacy.html">{t("Privacy policy", "Sera ya faragha")}</a></p></div>
 </div>
</footer>
<div class="dock"><a class="btn" href="give.html">{t("Donate to a child's schooling", "Changia elimu ya mtoto")}</a></div>
<dialog id="search" aria-label="Search"><form method="dialog"><button class="close">{t("Close", "Funga")}</button></form>
 <label for="q">{t("Search this website", "Tafuta kwenye tovuti")}</label><input id="q" type="search" autocomplete="off"><ul id="results" aria-live="polite"></ul></dialog>
<dialog id="access" aria-label="Accessibility"><form method="dialog"><button class="close">{t("Close", "Funga")}</button></form>
 <h2>{t("Make reading easier", "Rahisisha usomaji")}</h2>
 <button class="toggle" data-pref="big" aria-pressed="false">{t("Larger text", "Maandishi makubwa")}</button>
 <button class="toggle" data-pref="contrast" aria-pressed="false">{t("Stronger contrast", "Rangi zinazoonekana zaidi")}</button>
 <button class="toggle" data-pref="still" aria-pressed="false">{t("Stop movement", "Zima mwendo")}</button>
 <button class="toggle" data-pref="lite" aria-pressed="false">{t("Save data (hide photos)", "Okoa data (ficha picha)")}</button></dialog>
<dialog id="lightbox" aria-label="Photo"><form method="dialog"><button class="close">{t("Close", "Funga")}</button></form><img alt=""><p></p></dialog>'''

def giving_strip():
    return f'''<form class="strip" id="strip" action="give.html">
 <fieldset class="cur"><legend>{t("Give in", "Changia kwa")}</legend>
  <label><input type="radio" name="cur" value="KES" checked><span>KSh</span></label><label><input type="radio" name="cur" value="USD"><span>US$</span></label></fieldset>
 <fieldset class="amounts"><legend>{t("Choose an amount", "Chagua kiasi")}</legend><div data-amounts></div></fieldset>
 <label class="other">{t("Or type your own", "Au andika kiasi chako")}<input name="other" type="number" inputmode="numeric" min="1"></label>
 <button class="btn" data-givelabel>{t("Continue to donate", "Endelea kuchangia")}</button>
</form>'''

# --- hero: two photographs as the two pages of an open book, like the MASA mark ---
BOOK = '''<svg class="book" viewBox="0 0 1000 640" role="img" aria-label="Two photographs laid out like an open book: students with new books, and two boys in new school uniforms">
 <defs>
  <clipPath id="pl"><path d="M20 70C160 10 370 14 494 92V566C370 500 160 496 20 548Z"/></clipPath>
  <clipPath id="pr"><path d="M506 92C630 14 840 10 980 70V548C840 496 630 500 506 566Z"/></clipPath>
 </defs>
 <image href="images/group.webp" x="0" y="0" width="520" height="580" preserveAspectRatio="xMidYMid slice" clip-path="url(#pl)"/>
 <image href="images/uniforms.webp" x="480" y="0" width="520" height="580" preserveAspectRatio="xMidYMid slice" clip-path="url(#pr)"/>
 <g class="leaves" fill="none" stroke-linecap="round">
  <path d="M20 570C160 520 370 524 500 590C630 524 840 520 980 570" stroke="#fff" stroke-width="5" opacity=".85"/>
  <path d="M20 590C160 544 370 548 500 608C630 548 840 544 980 590" stroke="#fff" stroke-width="4" opacity=".5"/>
  <path d="M20 614C160 580 372 576 466 614Q500 640 534 614C628 576 840 580 980 614" stroke="#e8687d" stroke-width="10"/>
 </g>
</svg>'''

CHAIR = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true">
 <symbol id="chair" viewBox="0 0 24 32"><path style="fill:var(--chair)" d="M5 3q7-3 14 0l-1 14H6ZM4 18h16v3H4Zm1 3h2.6L6.4 31H4Zm11.4 0H19l1 10h-2.4Z"/></symbol>
 <symbol id="seated" viewBox="0 0 24 32"><path style="fill:var(--chair)" d="M5 3q7-3 14 0l-1 14H6ZM4 18h16v3H4Zm1 3h2.6L6.4 31H4Zm11.4 0H19l1 10h-2.4Z"/><circle style="fill:#4a2b20" cx="12" cy="8" r="4.6"/><path style="fill:#96102a" d="M6 22q0-10 6-10t6 10Z"/></symbol>
</svg>'''

def step(n_img, alt, title, body, give):
    return f'''<article class="step">
 <img src="images/{n_img}.webp" alt="{alt}" loading="lazy">
 <div><h3>{title}</h3><p>{body}</p>{give}</div></article>'''

def gl(purpose, en, sw):
    return f'<a class="textlink" href="give.html?for={purpose}">{t(en, sw)}</a>'

INDEX = f'''<section class="hero" id="home">
 <div class="words">
  <h1>{t("A school place, by grace and not by privilege.", "Nafasi shuleni, kwa neema wala si kwa upendeleo.")}</h1>
  <p>{t("MASA Elimu Kwa Neema keeps children from rural Kilifi learning, with school fees, uniforms, mentorship and support for their families.", "MASA Elimu Kwa Neema huwasaidia watoto wa vijijini Kilifi kuendelea kusoma, kwa karo, sare, ushauri na msaada kwa familia zao.")}</p>
 </div>
 {BOOK}
 {giving_strip()}
</section>

<section class="chairs" id="kilifi">{CHAIR}
 <h2>{t("In Kilifi, most children of secondary age are not in secondary school.", "Kilifi, watoto wengi wenye umri wa sekondari hawako shule ya sekondari.")}</h2>
 <p class="big" id="chairline" aria-live="polite"></p>
 <div class="switch" role="group" aria-label="Compare">
  <button aria-pressed="true" data-n="31" data-en="Of every 100 children of secondary school age in Kilifi, 31 are enrolled in secondary school." data-swt="Kati ya kila watoto 100 wenye umri wa sekondari Kilifi, 31 wamesajiliwa shule ya sekondari.">{t("Kilifi", "Kilifi")}</button>
  <button aria-pressed="false" data-n="54" data-en="Across Kenya, 54 of every 100 children of that age are enrolled." data-swt="Kote nchini Kenya, watoto 54 kati ya kila 100 wa umri huo wamesajiliwa.">{t("All of Kenya", "Kenya nzima")}</button>
 </div>
 <div class="room" id="room" aria-hidden="true"></div>
 <dl class="facts">
  <div><dt>{t("Move from primary to secondary", "Wanaotoka msingi kwenda sekondari")}</dt><dd><b>81%</b> {t("in Kilifi, 86% nationally (2020)", "Kilifi, 86% kitaifa (2020)")}</dd></div>
  <div><dt>{t("Average years of schooling", "Wastani wa miaka shuleni")}</dt><dd><b>6.7</b> {t("in Kilifi, 7.8 nationally (2014)", "Kilifi, 7.8 kitaifa (2014)")}</dd></div>
 </dl>
 <p class="source">{t("Source:", "Chanzo:")} <a href="https://kippra.or.ke/wp-content/uploads/2024/09/Kilifi-County-Labour-Productivity.pdf">KIPPRA Policy Brief 45/2023-2024</a>. {t("Enrolment figures are net rates for 2020; some older children are still in primary school.", "Takwimu za usajili ni viwango halisi vya 2020; baadhi ya watoto wakubwa bado wako shule ya msingi.")}</p>
</section>

<section class="work" id="work">
 <h2>{t("From the first uniform to the first job", "Kutoka sare ya kwanza hadi kazi ya kwanza")}</h2>
 {step("books", "Children holding up their new exercise books", t("We keep children in school", "Tunawaweka watoto shuleni"),
   t("School fees, uniforms and learning materials, and a place in a good secondary or vocational school.", "Karo, sare na vifaa vya masomo, pamoja na nafasi katika shule nzuri ya sekondari au ya ufundi."), gl("School fees", "Give towards school fees", "Changia karo"))}
 {step("students", "A visitor holding a baby beside two students", t("We stand with young mothers", "Tunasimama na akina mama wachanga"),
   t("Vocational training and hygiene supplies, while their children are cared for and start early learning.", "Mafunzo ya ufundi na vifaa vya usafi, huku watoto wao wakitunzwa na kuanza elimu ya awali."), gl("Young mothers", "Give towards young mothers", "Changia akina mama wachanga"))}
 {step("mentor", "A MASA team member speaking to a small group", t("We walk with them into work", "Tunaambatana nao hadi kazini"),
   t("Mentorship and coaching for vocational and university students as they move into careers.", "Ushauri na uelekezi kwa wanafunzi wa ufundi na vyuo vikuu wanapoingia kazini."), '<a class="textlink" href="#involved">' + t("Become a mentor", "Kuwa mshauri") + '</a>')}
 {step("gathering", "Families meeting under the trees", t("We strengthen the home", "Tunaimarisha familia"),
   t("Help with food and shelter, livelihood support for parents, and graduates who give back to their community.", "Msaada wa chakula na makazi, njia za kipato kwa wazazi, na wahitimu wanaorudisha kwa jamii."), gl("School meals", "Give towards meals", "Changia chakula"))}
</section>

<section class="field" id="field">
 <h2>{t("From the ground in Kilifi", "Kutoka mashinani Kilifi")}</h2>
 <div class="films" id="videos"></div>
 <div class="mosaic" id="gallery"></div>
</section>

<section class="stories" id="stories" hidden><h2>{t("In their own words", "Kwa maneno yao wenyewe")}</h2><div id="storylist"></div></section>

<section class="name" id="story">
 <p class="letters" aria-label="MA from Mary, SA from Samuel"><span><b>MA</b>ry</span><span><b>SA</b>muel</span></p>
 <div><h2>{t("Named for our parents", "Jina la wazazi wetu")}</h2>
  <p>{t("Sisters Molly and Marcella Abudho began MASA in honour of their late parents, Mary and Samuel. It started with a few students who were eager to study.", "Dada Molly na Marcella Abudho walianzisha MASA kwa heshima ya wazazi wao marehemu, Mary na Samuel. Ilianza na wanafunzi wachache waliotamani kusoma.")}</p>
  <a class="btn line" href="about.html">{t("Read our story", "Soma hadithi yetu")}</a></div>
</section>

<section class="involved" id="involved">
 <h2>{t("Give your time, skills or partnership", "Toa muda, ujuzi au ushirikiano")}</h2>
 <div class="two">
  <form class="send" data-subject="Volunteer or partner application" novalidate>
   <label>{t("Your name", "Jina lako")}<input name="name" autocomplete="name" required></label>
   <label>{t("Phone or email", "Simu au barua pepe")}<input name="contact" required></label>
   <label>{t("How would you like to help?", "Ungependa kusaidia vipi?")}<select name="help"><option value="Volunteer">{t("Volunteer", "Kujitolea")}</option><option value="Mentor a student">{t("Mentor a student", "Kumshauri mwanafunzi")}</option><option value="Partner as an organisation">{t("Partner as an organisation", "Ushirikiano wa shirika")}</option></select></label>
   <button class="btn">{t("Send my application", "Tuma maombi yangu")}</button><p class="status" role="status"></p>
  </form>
  <div>
   <h3>{t("Coming up", "Yanayokuja")}</h3><ul class="list" id="events"></ul>
   <h3>{t("Our partners", "Washirika wetu")}</h3><ul class="list" id="partners"></ul>
   <h3>{t("Hear from us", "Pata habari zetu")}</h3>
   <form class="send inline" data-subject="Newsletter sign-up" novalidate><label>{t("Your email", "Barua pepe yako")}<input name="email" type="email" autocomplete="email" required></label><button class="btn line">{t("Sign me up for updates", "Niandikishe kwa habari")}</button><p class="status" role="status"></p></form>
  </div>
 </div>
</section>

<section class="open" id="reports">
 <h2>{t("Where your money goes", "Pesa zako zinakwenda wapi")}</h2>
 <p>{t("Gifts support school fees, uniforms and stationery, school meals, and young mothers. Reports on income and spending will be listed here.", "Michango husaidia karo, sare na vifaa, chakula shuleni na akina mama wachanga. Ripoti za mapato na matumizi zitaorodheshwa hapa.")}</p>
 <ul class="list" id="reportlist"></ul>
</section>

<section class="faq" id="faq"><h2>{t("Questions people ask", "Maswali yanayoulizwa")}</h2><div id="faqlist"></div></section>

<section class="contact" id="contact">
 <div><h2>{t("Send us a message", "Tutumie ujumbe")}</h2><p>{t("Ask about a child's sponsorship, a visit, or anything else.", "Uliza kuhusu udhamini wa mtoto, ziara, au jambo lolote.")}</p></div>
 <form class="send" data-subject="Website message" novalidate>
  <label>{t("Your name", "Jina lako")}<input name="name" autocomplete="name" required></label>
  <label>{t("Phone or email", "Simu au barua pepe")}<input name="contact" required></label>
  <label>{t("Your message", "Ujumbe wako")}<textarea name="message" rows="4" required></textarea></label>
  <button class="btn">{t("Send my message", "Tuma ujumbe wangu")}</button><p class="status" role="status"></p>
 </form>
</section>'''

GIVE = f'''<section class="givepage">
 <div class="intro">
  <h1>{t("Help a child stay in school", "Msaidie mtoto abaki shuleni")}</h1>
  <p>{t("Choose an amount, add your name and email, then pay by M-Pesa or card.", "Chagua kiasi, andika jina na barua pepe, kisha lipa kwa M-Pesa au kadi.")}</p>
  <img src="images/books.webp" alt="Children holding up their new exercise books">
  <h2>{t("What happens next", "Kinachofuata")}</h2>
  <ol>
   <li>{t("A secure Paystack window opens.", "Dirisha salama la Paystack linafunguka.")}</li>
   <li>{t("For M-Pesa, approve the request on your phone. For card, enter your card in the window.", "Kwa M-Pesa, idhinisha ombi kwenye simu yako. Kwa kadi, weka kadi kwenye dirisha.")}</li>
   <li>{t("You see a confirmation here with your reference number.", "Utaona uthibitisho hapa ukiwa na nambari ya kumbukumbu.")}</li>
  </ol>
  <p><a data-wa href="https://wa.me/254722755976">{t("Trouble paying? Message us on WhatsApp", "Una tatizo la kulipa? Tutumie ujumbe WhatsApp")}</a></p>
 </div>
 <div class="panel">
  <form id="donate" novalidate>
   <fieldset class="cur"><legend>{t("Currency", "Sarafu")}</legend>
    <label><input type="radio" name="cur" value="KES" checked><span>{t("KSh: M-Pesa or card", "KSh: M-Pesa au kadi")}</span></label>
    <label><input type="radio" name="cur" value="USD"><span>{t("US$: card", "US$: kadi")}</span></label></fieldset>
   <fieldset class="amounts"><legend>{t("Amount", "Kiasi")}</legend><div data-amounts></div></fieldset>
   <label>{t("Another amount", "Kiasi kingine")}<input name="other" type="number" inputmode="numeric" min="1"></label>
   <label>{t("Use my gift for", "Tumia mchango wangu kwa")}<select name="for">
     <option value="Where most needed">{t("Where it is needed most", "Penye hitaji kubwa zaidi")}</option><option value="School fees">{t("School fees", "Karo")}</option><option value="Uniforms and stationery">{t("Uniforms and stationery", "Sare na vifaa")}</option><option value="School meals">{t("School meals", "Chakula shuleni")}</option><option value="Young mothers">{t("Young mothers", "Akina mama wachanga")}</option></select></label>
   <div id="details">
    <label>{t("Your name", "Jina lako")}<input name="name" autocomplete="name" required></label>
    <label>{t("Email for your receipt", "Barua pepe ya risiti")}<input name="email" type="email" autocomplete="email" required></label>
   </div>
   <p class="note" id="handoff" hidden>{t("For now you will finish on our Paystack page, and type your amount and details there.", "Kwa sasa utamalizia kwenye ukurasa wetu wa Paystack, na kuandika kiasi na maelezo yako hapo.")}</p>
   <button class="btn wide" data-givelabel></button>
   <p class="status" role="status"></p>
  </form>
  <div id="thanks" hidden tabindex="-1">
   <h2>{t("Thank you. Your gift went through.", "Asante. Mchango wako umefika.")}</h2>
   <p id="receipt"></p>
   <p>{t("Keep the reference number. If you have a question about this gift, send it to us with that number.", "Hifadhi nambari ya kumbukumbu. Ukiwa na swali kuhusu mchango huu, tutumie pamoja na nambari hiyo.")}</p>
   <p><a class="btn line" data-share href="https://wa.me/?text=I%20gave%20to%20MASA%20Elimu%20Kwa%20Neema%20https%3A%2F%2Fmasaelimu.com">{t("Tell a friend on WhatsApp", "Mwambie rafiki kwa WhatsApp")}</a></p>
  </div>
 </div>
</section>'''

def founder(img, name, short_en, short_sw, more):
    return f'''<article class="founder"><img src="images/{img}.webp" alt="{name}" loading="lazy">
 <div><h3>{name}</h3><p>{t(short_en, short_sw)}</p><details><summary>{t("Read more about " + name.split()[0], "Soma zaidi kuhusu " + name.split()[0])}</summary><p lang="en">{more}</p></details></div></article>'''

VALUES = [("Compassion", "Huruma", "Deep empathy and a commitment to act for the disadvantaged.", "Kujali kwa dhati na kujitolea kuwasaidia wasiojiweza."),
          ("Equity", "Usawa", "Every child has an equal chance to thrive.", "Kila mtoto ana nafasi sawa ya kustawi."),
          ("Hope", "Tumaini", "Encouraging optimism and a sense of what is possible.", "Kutia moyo na kuonyesha kinachowezekana."),
          ("Holistic Kingdom living", "Maisha kamili ya Ufalme", "Nurturing mind, spirit, dignity and purpose.", "Kulea akili, roho, heshima na kusudi.")]

ABOUT = f'''<section class="abouthead">
 <h1>{t("Every child matters in God's plan.", "Kila mtoto ni muhimu katika mpango wa Mungu.")}</h1>
 <p>{t("MASA is a Christian, community-driven initiative for children from disadvantaged backgrounds in rural Kilifi.", "MASA ni mpango wa Kikristo unaoendeshwa na jamii kwa ajili ya watoto wasiojiweza vijijini Kilifi.")}</p>
 <img src="images/outreach.webp" alt="Children and parents standing together during an outreach in Kilifi">
</section>
<section class="two purpose" id="mission">
 <div><h2>{t("Our mission", "Dhamira yetu")}</h2><p class="big">{t("To empower children through quality education and a supportive family environment, guided by holistic Kingdom living.", "Kuwawezesha watoto kupitia elimu bora na mazingira ya kifamilia yenye msaada, tukiongozwa na maisha kamili ya Ufalme.")}</p></div>
 <div><h2>{t("Our vision", "Maono yetu")}</h2><p class="big">{t("To sow the seeds of God's truth in rural communities through education and sustainable livelihood support.", "Kupanda mbegu za kweli ya Mungu katika jamii za vijijini kupitia elimu na njia endelevu za kipato.")}</p></div>
</section>
<section class="values"><h2>{t("What we hold to", "Tunachokishikilia")}</h2><dl>{"".join(f"<div><dt>{t(a, b)}</dt><dd>{t(c, d)}</dd></div>" for a, b, c, d in VALUES)}</dl></section>
<section class="people" id="founders"><h2>{t("Our founders", "Waanzilishi wetu")}</h2>
 {founder("molly", "Molly Abudho Katei", "Co-founder. Brings project planning and workforce management experience from across the Middle East and Africa.", "Mwanzilishi mwenza. Ana uzoefu wa kupanga miradi na usimamizi wa wafanyakazi Mashariki ya Kati na Afrika.", "Molly holds a Master's in Project Planning and Management from the University of Nairobi and a Bachelor's in Business Administration (Marketing) from Kenya Methodist University. She has served in senior roles at a leading global technology company, earning several Service Excellence Awards. Her leadership is grounded in faith, resilience and service.")}
 {founder("marcella", "Marcella Riwo Abudho", "Co-founder. An academic and community leader, lecturing at Pwani University and studying for a doctorate in Szczecin.", "Mwanzilishi mwenza. Msomi na kiongozi wa jamii, mhadhiri Chuo Kikuu cha Pwani na mwanafunzi wa uzamivu Szczecin.", "Marcella is a doctoral candidate in management and quality sciences at the University of Szczecin. She holds an MBA in Strategic Management and a First Class Bachelor's in Business Management and IT from Kabarak University, and has published in international journals.")}
</section>'''

def p(h, en, sw):
    return f"<h2>{h}</h2><p>{t(en, sw)}</p>"

PRIVACY = f'''<section class="prose"><h1>{t("Privacy policy", "Sera ya faragha")}</h1>
{p(t("What we collect", "Tunachokusanya"), "Your name and email when you donate; your name, phone or email and message when you write to us, apply to help or sign up for updates.", "Jina na barua pepe unapochangia; jina, simu au barua pepe na ujumbe unapotuandikia, unapoomba kusaidia au kujiandikisha kwa habari.")}
{p(t("Payments", "Malipo"), "Paystack processes every payment. Card details and M-Pesa PINs never reach this website or MASA.", "Paystack hushughulikia kila malipo. Maelezo ya kadi na PIN za M-Pesa hazifikii tovuti hii wala MASA.")}
{p(t("How we use it", "Tunavyoitumia"), "To record your gift, send your receipt and reply to you. We do not sell your details. Form messages are delivered by email through Web3Forms.", "Kurekodi mchango wako, kutuma risiti na kukujibu. Hatuuzi maelezo yako. Ujumbe wa fomu huletwa kwa barua pepe kupitia Web3Forms.")}
{p(t("On your device", "Kwenye kifaa chako"), "We remember your language and reading settings in your browser. We set no advertising cookies.", "Tunakumbuka lugha na mipangilio yako ya usomaji kwenye kivinjari. Hatuweki vidakuzi vya matangazo.")}
{p(t("Photos of children", "Picha za watoto"), "If you are a parent or guardian and want a photo removed, contact us and we will take it down.", "Ikiwa wewe ni mzazi au mlezi na unataka picha iondolewe, wasiliana nasi nasi tutaiondoa.")}
{p(t("Your choices", "Haki zako"), "Ask to see, correct or delete your details by writing to masaelimukwaneema@gmail.com.", "Omba kuona, kurekebisha au kufuta maelezo yako kwa kuandikia masaelimukwaneema@gmail.com.")}
</section>'''

PAGES = {"index.html": ("MASA Elimu Kwa Neema: education by grace in Kilifi", INDEX),
         "give.html": ("Donate | MASA Elimu Kwa Neema", GIVE),
         "about.html": ("About us | MASA Elimu Kwa Neema", ABOUT),
         "privacy.html": ("Privacy policy | MASA Elimu Kwa Neema", PRIVACY)}

content = json.loads((ROOT / "data/content.json").read_text())
fallback = json.dumps(content, ensure_ascii=False).replace("</", "<\\/")

index = []
for name, (title, body) in PAGES.items():
    for m in re.finditer(r'<section[^>]*?(?:id="([\w-]+)")?[^>]*>(.*?)</section>', body, re.S):
        sec = m.group(2)
        head = re.search(r'<h[12][^>]*><span data-sw="([^"]*)">(.*?)</span>', sec)
        if not head or m.group(1) == "stories":
            continue
        words = re.sub(r"<[^>]+>", " ", sec) + " " + " ".join(re.findall(r'data-sw="([^"]*)"', sec))
        index.append({"u": name + (f"#{m.group(1)}" if m.group(1) else ""), "en": head.group(2), "sw": html.unescape(head.group(1)),
                      "x": html.unescape(" ".join(words.split())).lower()})
(ROOT / "js/search-index.js").write_text("window.SEARCH=" + json.dumps(index, ensure_ascii=False) + ";\n")

for name, (title, body) in PAGES.items():
    (ROOT / name).write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="School fees, uniforms, mentorship and family support for children in rural Kilifi, Kenya.">
<meta property="og:title" content="{title}">
<meta property="og:image" content="https://masaelimu.com/images/group.webp">
<meta name="theme-color" content="#4d0a19">
<link rel="icon" href="images/logo-mark.svg" type="image/svg+xml">
<link rel="preload" href="fonts/young-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/style.css">
</head>
<body class="page-{name[:-5]}">
{header(name)}
<main id="main">
{body}
</main>
{FOOTER}
<script type="application/json" id="fallback">{fallback}</script>
<script src="js/search-index.js" defer></script>
<script src="js/app.js" defer></script>
</body>
</html>
''')
print("Built", ", ".join(PAGES))
