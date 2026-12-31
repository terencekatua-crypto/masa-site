document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
const root = document.documentElement;
const calm = () => root.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;

const LANGS = ['en', 'sw', 'pl'];
const NAMES = { en: 'English', sw: 'Kiswahili', pl: 'Polski' };
let lang = LANGS.includes(store.get('lang')) ? store.get('lang') : (/^pl\b/i.test(navigator.language || '') ? 'pl' : 'en');
let data = JSON.parse($('#fallback').textContent);
const PL = {
  'On': 'Włączone', 'Off': 'Wyłączone',
  'Link copied. Paste it anywhere to share.': 'Link skopiowany. Wklej go, gdzie chcesz.',
  'Opening WhatsApp…': 'Otwieramy WhatsApp…',
  'Opening your email app. Our address is ': 'Otwieramy pocztę. Nasz adres to ',
  'Opening your phone…': 'Otwieramy telefon…',
  'Enlarge photo: ': 'Powiększ zdjęcie: ',
  'Add to my calendar': 'Dodaj do kalendarza',
  'Loading…': 'Wczytywanie…',
  'Did not load. Try again': 'Nie wczytało się. Spróbuj ponownie',
  'Play': 'Odtwórz', 'Pause': 'Pauza', 'Watch with sound': 'Obejrzyj z dźwiękiem', 'Sound off': 'Wycisz',
  'Pause the pages': 'Zatrzymaj strony', 'Let the pages turn': 'Niech strony się przewracają',
  'Continue with ': 'Dalej z kwotą ', 'Choose an amount': 'Wybierz kwotę',
  'Continue to Paystack': 'Przejdź do Paystack', 'Give ': 'Wpłać ', 'Send this on WhatsApp: ': 'Wyślij na WhatsApp: ',
  'Type your name.': 'Wpisz imię i nazwisko.',
  'Type a phone number (9 digits or more) or an email address.': 'Wpisz numer telefonu (co najmniej 9 cyfr) lub adres e-mail.',
  'Type an email address, like name@example.com.': 'Wpisz adres e-mail, np. imie@przyklad.pl.',
  'Write your message.': 'Napisz wiadomość.',
  'Copy my message': 'Skopiuj moją wiadomość',
  'Message copied. Paste it into WhatsApp or an email.': 'Wiadomość skopiowana. Wklej ją w WhatsApp lub e-mailu.',
  'Not sent. Fix the fields marked in red.': 'Nie wysłano. Popraw pola zaznaczone na czerwono.',
  'Choose or type an amount.': 'Wybierz lub wpisz kwotę.',
  'Not sent yet. WhatsApp should open with your message written: press Send there. You have not been charged.': 'Jeszcze nie wysłano. Powinien otworzyć się WhatsApp z gotową wiadomością: naciśnij tam „Wyślij”. Nic nie pobrano.',
  'Opening Paystack…': 'Otwieramy Paystack…',
  'Reference: ': 'Numer potwierdzenia: ',
  'The payment window was closed before we got a confirmation. If M-Pesa sent you a payment message, do not pay again; message us on WhatsApp.': 'Okno płatności zamknięto, zanim dostaliśmy potwierdzenie. Jeśli przyszła wiadomość M-Pesa o płatności, nie płać ponownie; napisz do nas na WhatsApp.',
  'Paystack could not start the payment: ': 'Paystack nie mógł rozpocząć płatności: ',
  'The payment window did not load. Check your connection and press the button again.': 'Okno płatności się nie wczytało. Sprawdź internet i naciśnij przycisk jeszcze raz.',
  'Sending…': 'Wysyłanie…',
  'Sent. Thank you, we will be in touch.': 'Wysłano. Dziękujemy, odezwiemy się.',
  'Not sent. Your words are still here: press the button again, or send them on WhatsApp.': 'Nie wysłano. Twoja treść wciąż tu jest: naciśnij ponownie albo wyślij ją przez WhatsApp.',
  'Not sent: you are offline. Your words are still here. Press the button again when you are back.': 'Nie wysłano: brak internetu. Twoja treść wciąż tu jest. Naciśnij ponownie, gdy wróci połączenie.'
};
/* English, Kiswahili, Polish */
const L = (en, sw, pl) => lang === 'sw' ? sw : lang === 'pl' ? (pl ?? PL[en] ?? en) : en;
const pick = (o, k) => (lang !== 'en' && o[k + '_' + lang]) || o[k] || '';
/* anything the team has switched off in the dashboard stays off the page */
const visible = list => (list || []).filter(x => x.show !== false);

/* ---------- a short note that confirms what just happened (never used for errors) ---------- */
const toast = el('div', { id: 'toast' });
toast.setAttribute('role', 'status');
document.body.append(toast);
let toastTimer;
function note(text) {
  toast.textContent = text; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 4500);
}
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); note(done); return true; } catch { return false; }
}

/* ---------- language ---------- */
const TITLES = {
  'page-index': ['MASA Elimu Kwa Neema: education by grace in Kilifi', 'MASA Elimu Kwa Neema: elimu kwa neema Kilifi', 'MASA Elimu Kwa Neema: edukacja z łaski w Kilifi'],
  'page-give': ['Donate | MASA Elimu Kwa Neema', 'Changia | MASA Elimu Kwa Neema', 'Wesprzyj | MASA Elimu Kwa Neema'],
  'page-privacy': ['Privacy policy | MASA Elimu Kwa Neema', 'Sera ya faragha | MASA Elimu Kwa Neema', 'Polityka prywatności | MASA Elimu Kwa Neema'],
  'page-cookies': ['Cookie policy | MASA Elimu Kwa Neema', 'Sera ya vidakuzi | MASA Elimu Kwa Neema', 'Polityka plików cookie | MASA Elimu Kwa Neema']
};
function applyLang() {
  root.lang = lang;
  if (TITLES[document.body.className]) document.title = L(...TITLES[document.body.className]);
  $$('.status').forEach(x => { x.textContent = ''; x.className = 'status'; });
  if ($('#switched')) $('#switched').textContent = '';
  $$('[data-sw]').forEach(n => {
    if (n.dataset.enText === undefined) n.dataset.enText = n.innerHTML;
    if (lang === 'en') n.innerHTML = n.dataset.enText; else n.textContent = n.dataset[lang];
  });
  $$('[data-sw-label]').forEach(n => {
    if (!n.dataset.enLabel) n.dataset.enLabel = n.getAttribute('aria-label');
    n.setAttribute('aria-label', L(n.dataset.enLabel, n.dataset.swLabel, n.dataset.plLabel));
  });
  $$('img[data-alt-sw]').forEach(i => { if (!i.dataset.altEn) i.dataset.altEn = i.alt; i.alt = L(i.dataset.altEn, i.dataset.altSw, i.dataset.altPl); });
  $$('.zoom[data-cap]').forEach(z => z.dataset.shown = L(z.dataset.cap, z.dataset.capSw, z.dataset.capPl));
  $('#langname').textContent = NAMES[lang];
  $$('#langpanel [data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $$('[data-ph-sw]').forEach(i => { if (i.dataset.phEn === undefined) i.dataset.phEn = i.placeholder; i.placeholder = L(i.dataset.phEn, i.dataset.phSw, i.dataset.phPl); });
  orderCurrencies(); render(); chairLine(); giveLabels(); bookCaption(); autoLabel(); filmLabels(); prefLabels(); countyCard();
  $$('[aria-invalid=true]').forEach(i => mark(i, true));
}
const langBtn = $('#lang'), langPanel = $('#langpanel');
const setLangPanel = open => { langPanel.hidden = !open; langBtn.setAttribute('aria-expanded', open); root.classList.toggle('picking', open); };
langBtn.onclick = () => { const open = langPanel.hidden; if (open) setMenu(false); setLangPanel(open); if (open) $(`[data-lang="${lang}"]`, langPanel).focus({ preventScroll: true }); };
$$('[data-lang]', langPanel).forEach(b => b.onclick = () => {
  lang = b.dataset.lang; store.set('lang', lang); applyLang(); fade($('#main'), .2); setLangPanel(false); langBtn.focus({ preventScroll: true });
  note(L('You are now reading in English.', 'Sasa unasoma kwa Kiswahili.', 'Czytasz teraz po polsku.'));
});
/* a tap anywhere else closes it, and does nothing more */
document.addEventListener('click', e => { if (!langPanel.hidden && !e.target.closest('.langbox')) { e.preventDefault(); e.stopPropagation(); setLangPanel(false); } }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && !langPanel.hidden) { setLangPanel(false); langBtn.focus(); } });

/* ---------- menu, dialogs, reading settings ---------- */
const burger = $('#burger'), menu = $('#menu');
const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.onclick = () => { setMenu(!menu.classList.contains('open')); };
menu.addEventListener('click', e => e.target.closest('a,button') && setMenu(false));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
$$('[data-open]').forEach(b => b.onclick = e => { e.preventDefault(); $('#' + b.dataset.open).showModal(); });
$('.give-top').addEventListener('click', e => {
  if (!matchMedia('(max-width: 820px)').matches || document.body.classList.contains('page-give')) return;
  e.preventDefault(); $('#quick').showModal();
});
$$('[data-pref]').forEach(b => {
  const k = b.dataset.pref;
  b.append(el('span', { className: 'state' }));
  const set = on => { root.classList.toggle(k, on); b.setAttribute('aria-pressed', on); prefLabels(); };
  set(store.get(k) === '1');
  b.onclick = () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    set(on); store.set(k, on ? '1' : '0');
    if (on && (k === 'still' || k === 'lite')) $$('video').forEach(v => v.pause());
  };
});
function prefLabels() {
  $$('[data-pref]').forEach(b => { const s = $('.state', b); if (s) s.textContent = b.getAttribute('aria-pressed') === 'true' ? L('On', 'Imewashwa') : L('Off', 'Imezimwa'); });
}
$$('[data-share]').forEach(b => b.onclick = async () => {
  const url = new URL('index.html', location.href).href, text = 'MASA Elimu Kwa Neema';
  if (navigator.share) { try { await navigator.share({ title: text, url }); } catch {} return; }
  if (!await copy(url, L('Link copied. Paste it anywhere to share.', 'Kiungo kimenakiliwa. Kibandike popote ili kusambaza.')))
    window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
});

/* links that leave the page say where they are going */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a) return;
  const h = a.getAttribute('href');
  if (h.startsWith('https://wa.me')) note(L('Opening WhatsApp…', 'Inafungua WhatsApp…'));
  else if (h.startsWith('mailto:')) note(L('Opening your email app. Our address is ', 'Inafungua barua pepe. Anwani yetu ni ') + data.settings.email);
  else if (a.dataset.social) note(L('Opening ', 'Inafungua ', 'Otwieramy ') + a.dataset.social + '…');
  else if (h.startsWith('tel:')) note(L('Opening your phone…', 'Inafungua simu…'));
});
/* when another part of the page opens, the line under its heading draws itself, once */
function arrive() {
  const h = location.hash && document.getElementById(location.hash.slice(1))?.querySelector('h2');
  if (!h) return;
  $$('h2.arrive').forEach(o => o.classList.remove('arrive'));
  void h.offsetWidth; h.classList.add('arrive');
}

/* ---------- phone touches ---------- */
const buzz = () => { if (!calm() && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(12); };
document.addEventListener('change', e => e.target.matches('input[type=radio]') && buzz());
document.addEventListener('click', e => e.target.closest('[data-turn], .switch button, #menu a') && buzz());
/* pull the giving panel down to close it */
const quick = $('#quick');
let pull = null;
$('.grab', quick).addEventListener('pointerdown', e => { pull = e.clientY; e.target.setPointerCapture(e.pointerId); quick.style.transition = 'none'; });
$('.grab', quick).addEventListener('pointermove', e => { if (pull !== null) quick.style.transform = `translateY(${Math.max(0, e.clientY - pull)}px)`; });
const release = e => {
  if (pull === null) return;
  const far = e.clientY - pull > 90; pull = null;
  quick.style.transition = ''; quick.style.transform = '';
  if (far) quick.close();
};
$('.grab', quick).addEventListener('pointerup', release);
$('.grab', quick).addEventListener('pointercancel', release);

/* ---------- tabs: one part of the home page at a time ----------
   The page is still one page, so links and the back button keep working, and without
   this script everything simply shows. */
const onHome = !!$('main > [data-tab]');
const partOf = node => node && node.closest('main > [data-tab]');
const aimed = hash => hash && hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
function showTab(name) {
  const changed = root.dataset.tab !== name;
  root.dataset.tab = name;
  $$('[data-tablink]').forEach(a => { const on = a.dataset.tablink === name; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (name === 'about') requestAnimationFrame(startMap);
  return changed;
}
/* go to a place on the home page: its part is shown first, then the page moves to it */
function travel(hash, y) {
  const node = aimed(hash), part = partOf(node);
  if (node && !part) return;                       /* the skip link and the like */
  const changed = showTab(part ? part.dataset.tab : 'home');
  const top = !node || node === $('main > [data-tab="' + root.dataset.tab + '"]');
  const behavior = changed || calm() ? 'instant' : 'smooth';
  if (y != null) scrollTo({ top: y, behavior: 'instant' });
  else if (top) scrollTo({ top: 0, behavior });
  else node.scrollIntoView({ behavior });
  if (changed) { const main = $('#main'); main.classList.remove('turned'); void main.offsetWidth; main.classList.add('turned'); }
}
let restoreAt = null;
if (onHome) {
  history.scrollRestoration = 'manual';
  const keep = () => history.replaceState({ ...history.state, y: Math.round(scrollY) }, '');
  let still = 0;
  addEventListener('scroll', () => { clearTimeout(still); still = setTimeout(keep, 250); }, { passive: true });
  addEventListener('pagehide', keep);
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = e.target.closest('a[href]'); if (!a || a.target) return;
    const here = x => x.replace(/index\.html$/, '');
    if (a.origin !== location.origin || here(a.pathname) !== here(location.pathname)) return;
    const hash = a.hash || (a.matches('.brand') ? '#home' : '');
    if (!partOf(aimed(hash))) return;
    e.preventDefault(); clearTimeout(still); keep();
    if (hash !== location.hash) history.pushState({}, '', hash);
    const before = root.dataset.tab;
    travel(hash);
    if (root.dataset.tab !== before) arrive();
  });
  addEventListener('popstate', e => { clearTimeout(still); travel(location.hash, e.state?.y); });
  const saved = history.state?.y;
  restoreAt = saved ?? null;
  showTab(partOf(aimed(location.hash))?.dataset.tab || 'home');
  addEventListener('DOMContentLoaded', () => travel(location.hash, saved), { once: true });
}

/* ---------- content you can edit: hidden until there is something to show ---------- */
function fill(listId, boxId, items, make) {
  const list = $('#' + listId), box = $('#' + boxId);
  if (!list || !box) return;
  box.hidden = !items.length;
  list.textContent = '';
  items.forEach(i => list.append(make(i)));
}
function photo(g) {
  const alt = pick(g, 'alt');
  const b = el('button', { type: 'button', className: 'zoom' }, el('img', { src: g.image, alt, loading: 'lazy', decoding: 'async' }));
  b.dataset.shown = alt; b.setAttribute('aria-label', L('Enlarge photo: ', 'Panua picha: ') + alt);
  return b;
}
function render() {
  fill('gallery', 'photos', visible(data.gallery), photo);
  fill('storylist', 'stories', (data.stories || []).filter(s => s.show), s => el('blockquote', { textContent: pick(s, 'quote') }, el('cite', { textContent: s.name + ', ' + pick(s, 'role') })));
  renderImpact(); renderStars(); renderEvents(); renderMonth(); renderFund();
  fill('partners', 'partners-box', visible(data.partners), p => el('li', {}, /^https?:\/\//i.test(p.url || '') ? el('a', { href: p.url, textContent: p.name }) : p.name));
  fill('reportlist', 'reports', visible(data.reports), r => el('li', {}, el('a', { href: r.file, textContent: pick(r, 'title') })));
  const faq = $('#faqlist');
  if (faq) {
    faq.textContent = '';
    visible(data.faq).forEach(f => faq.append(el('details', {}, el('summary', { textContent: pick(f, 'q') }), el('p', { textContent: pick(f, 'a') }))));
  }
  ownText();
}

/* ---------- wording, figures and contacts the team changes in the dashboard ---------- */
const latest = () => visible(data.impact).filter(r => r.year).sort((a, b) => String(a.year).localeCompare(String(b.year))).pop() || {};
const asBuilt = n => lang === 'en' ? (n.dataset.enText ?? n.innerHTML) : n.dataset[lang];
const phone = d => String(d).replace(/\D/g, '').replace(/^(2\d\d|\d\d)(\d{3})(\d{3})(\d+)$/, '+$1 $2 $3 $4');
function ownText() {
  const words = data.words || {}, row = latest(), s = data.settings || {}, c = data.contacts || {};
  $$('[data-word]').forEach(n => {
    const k = n.dataset.word;
    if (words[k]) { n.dataset.own = '1'; n.textContent = pick(words, k); return; }
    if (n.dataset.own || n.hasAttribute('data-figures')) { delete n.dataset.own; if (lang === 'en') n.innerHTML = asBuilt(n); else n.textContent = asBuilt(n); }
  });
  /* the built-in sentences name 38 students and 16 schools: follow "Our numbers" when those change */
  $$('[data-figures]').forEach(n => {
    if (n.dataset.own) return;
    let text = asBuilt(n);
    if (+row.students) text = text.replace(/\b38\b/, +row.students);
    if (+row.schools) text = text.replace(/\b16\b/, +row.schools);
    if (lang === 'en') n.innerHTML = text; else n.textContent = text;
  });
  /* one leaf per student; far too many to draw, and the leaves and their line are left out */
  const box = $('[data-leaves]'), pupils = +row.students || 38;
  if (box) {
    const draw = pupils <= 152;
    box.hidden = !draw; $('[data-leafline]').hidden = !draw;
    if (draw && box.childElementCount !== pupils) box.replaceChildren(...Array.from({ length: pupils }, () => box.firstElementChild.cloneNode(true)));
  }
  $$('[data-mail]').forEach(n => { if (s.email) n.textContent = asBuilt(n).replace('masaelimukwaneema@gmail.com', s.email); });
  if (s.whatsapp) $$('[data-wa]').forEach(a => a.href = 'https://wa.me/' + String(s.whatsapp).replace(/\D/g, ''));
  $$('[data-c]').forEach(n => {
    const k = n.dataset.c;
    if (k === 'phone' && s.whatsapp) { n.textContent = phone(s.whatsapp); n.href = 'tel:+' + String(s.whatsapp).replace(/\D/g, ''); }
    if ((k === 'mpesa' || k === 'blik') && c[k]) { n.textContent = c[k]; const a = n.closest('a'); if (a) a.href = 'tel:' + c[k].replace(/[^+\d]/g, ''); }
    if ((k === 'mpesa_name' || k === 'blik_name') && c[k]) n.textContent = c[k];
    if (k === 'email' && s.email) { n.textContent = s.email; n.href = 'mailto:' + s.email; }
    if (k === 'address' && c.address) n.textContent = c.address;
  });
  $$('a[data-social]').forEach(a => { const v = c[a.dataset.social.toLowerCase()]; if (/^https:\/\//i.test(v || '')) a.href = v; });
  askToCount();
}

/* ---------- counting visits: only after a yes, and only once a counting name is saved ----------
   No outside script is loaded and no cookie is set: one tiny picture request carries the count. */
const countName = () => { const n = (data.settings && data.settings.counting) || ''; return /^[a-z0-9-]{2,60}$/i.test(n) ? n : ''; };
const counts = () => countName() && store.get('count') === 'yes' && !store.get('nocount') && !navigator.webdriver;
function hit(path, event, extra = {}) {
  if (!counts()) return false;
  const q = new URLSearchParams({ p: path, s: [screen.width, screen.height, devicePixelRatio || 1].join(','), rnd: Math.random().toString(36).slice(2, 8), ...extra });
  if (event) q.set('e', 'true');
  new Image().src = `https://${countName()}.goatcounter.com/count?${q}`;
  return true;
}
let visitSent = false;
function countVisit() {
  if (visitSent || !counts()) return;
  visitSent = true;
  const page = (document.body.className.match(/page-(\w+)/) || [])[1] || 'index';
  const from = document.referrer && new URL(document.referrer).host !== location.host ? document.referrer : '';
  hit(page === 'index' ? '/' : '/' + page, false, { t: document.title, r: from });
  hit('came', true, { r: from });
  hit('lang-' + lang, true);
}
let asking = false;
function askToCount() {
  const bar = $('#consent'); if (!bar) return;
  $$('[data-consent]').forEach(b => b.hidden = !countName());
  const show = !!countName() && !store.get('nocount') && (asking || !store.get('count'));
  bar.hidden = !show;
  root.classList.toggle('asking', show);
  countVisit();
}
$$('[data-consent]').forEach(b => b.onclick = () => { asking = true; askToCount(); $('#consent button')?.focus({ preventScroll: true }); });
$$('[data-answer]').forEach(b => b.onclick = () => {
  const yes = b.dataset.answer === 'yes';
  store.set('count', yes ? 'yes' : 'no'); asking = false; askToCount();
  note(yes ? L('Thank you. This visit is counted.', 'Asante. Ziara hii imehesabiwa.', 'Dziękujemy. Ta wizyta została policzona.')
    : L('Understood. We will not count you.', 'Sawa. Hatutakuhesabu.', 'W porządku. Nie będziemy Cię liczyć.'));
});
/* what people reach for: the donate button and WhatsApp */
document.addEventListener('click', e => {
  const x = e.target.closest('a[href^="give.html"], [data-open="quick"], [data-givelabel], a[data-wa]');
  if (x) hit(x.matches('a[data-wa]') ? 'whatsapp' : 'donate', true);
}, true);

/* ---------- impact numbers and All Stars ---------- */
const reduce = () => calm();
const NUMBERS = [
  ['students', 'students supported, from kindergarten to university', 'wanafunzi wanaosaidiwa, kuanzia chekechea hadi chuo kikuu', 'wspieranych uczniów i studentów, od przedszkola po uniwersytet'],
  ['schools', 'schools', 'shule', 'szkół'],
  ['graduates', 'students who have graduated', 'wanafunzi waliohitimu', 'absolwentów'],
  ['mothers', 'young mothers supported', 'akina mama wachanga wanaosaidiwa', 'wspieranych młodych mam'],
  ['vocational', 'vocational training graduates', 'wahitimu wa mafunzo ya ufundi', 'absolwentów szkoleń zawodowych'],
  ['communities', 'communities reached', 'jamii zilizofikiwa', 'społeczności'],
  ['programmes', 'active programmes', 'programu zinazoendelea', 'programów']
];
const ICONS = {
  health: '<path d="M6 3v6a5 5 0 0 0 10 0V3M11 14v2a4 4 0 0 0 8 0v-2"/><circle cx="19" cy="12" r="2"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5zM6 11.5V16c3 3 9 3 12 0v-4.5M22 9v6"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 21h8"/>',
  notes: '<path d="M5 3h11v18H5zM8 8h5M8 12h5M20 8v10l-1 3-1-3V8z"/>'
};
let year = '';
/* a figure counts up the first time it is seen */
const countUp = n => {
  const to = +n.dataset.to; if (reduce() || !to) return;
  const t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / 700); n.textContent = Math.round(to * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(step); };
  n.textContent = '0'; requestAnimationFrame(step);
};
const counted = new Set();
const counter = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { counter.unobserve(e.target); counted.add(e.target.dataset.key); countUp(e.target); } }), { threshold: .6 });
function renderImpact() {
  const sec = $('#impact'); if (!sec) return;
  const rows = visible(data.impact).filter(r => r.year).sort((a, b) => String(a.year).localeCompare(String(b.year)));
  const years = [...new Set(rows.map(r => String(r.year)))].sort();
  sec.hidden = !years.length;
  if (!years.length) return;
  if (!years.includes(year)) year = years[years.length - 1];
  const pickYear = $('#years');
  pickYear.hidden = years.length < 2; pickYear.textContent = '';
  years.forEach(y => {
    const b = el('button', { type: 'button', textContent: y });
    b.setAttribute('aria-pressed', y === year);
    b.onclick = () => { year = y; renderImpact(); $$('#years button').find(x => x.textContent === y)?.focus({ preventScroll: true }); };
    pickYear.append(b);
  });
  const row = rows.find(r => String(r.year) === year) || {};
  const box = $('#numbers'); box.textContent = '';
  NUMBERS.filter(([k]) => Number(row[k]) > 0).forEach(([k, en, sw, pl]) => {
    const b = el('b', { textContent: row[k] }); b.dataset.to = row[k];
    box.append(el('div', { className: k }, b, el('span', { textContent: L(en, sw, pl) })));
    b.dataset.key = k + year;
    if (!counted.has(b.dataset.key)) counter.observe(b);
  });
  const trend = rows.filter(r => Number(r.students) > 0);
  $('#trend').hidden = trend.length < 2;
  const bars = $('#trendbars'); bars.textContent = '';
  const top = Math.max(...trend.map(r => +r.students), 1);
  trend.forEach(r => {
    const i = el('i'); i.style.setProperty('--v', r.students / top);
    bars.append(el('div', { className: String(r.year) === year ? 'on' : '' }, el('span', { textContent: r.students }), i, el('small', { textContent: r.year })));
  });
}

/* ---------- All Stars: a night sky, one gold star for each achievement ---------- */
let starYear = '', starAt = 0;
const STAR = '<path d="M50 4l13.2 29.6 32.3 3.3-24.2 21.7 6.8 31.8L50 74l-28.1 16.4 6.8-31.8L4.5 36.9l32.3-3.3z"/>';
const sky = $('#stars');
function skyLines() {
  if (!sky || !sky.offsetWidth) return;
  const svg = $('.lines', sky), box = sky.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
  /* measured from the layout, not the screen, so a star that is still arriving does not bend the line */
  const points = $$('.star', sky).map(b => { const shape = $('.shape', b); return [b.offsetLeft + b.offsetWidth / 2, b.offsetTop + shape.offsetTop + shape.offsetHeight / 2]; });
  $('path', svg).setAttribute('d', points.map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join(' '));
}
function showStar(mine, i, byHand) {
  starAt = i;
  $$('.star', sky).forEach((b, n) => { b.setAttribute('aria-pressed', n === i); b.classList.remove('burst'); });
  const a = mine[i], card = $('#starcard');
  if (byHand && !calm()) { const b = $$('.star', sky)[i]; void b.offsetWidth; b.classList.add('burst'); }
  const icon = el('span', { className: 'badge' });
  icon.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[a.icon] || ICONS.trophy}</svg>`;
  const share = el('button', { type: 'button', className: 'btn pale', textContent: L('Share this good news', 'Sambaza habari hii njema', 'Podziel się dobrą wiadomością') });
  share.onclick = async () => {
    const url = new URL('index.html#nyota', location.href).href, text = 'MASA Elimu Kwa Neema: ' + pick(a, 'title') + '. ' + pick(a, 'text');
    if (navigator.share) { try { await navigator.share({ title: pick(a, 'title'), text, url }); } catch {} return; }
    if (!await copy(text + ' ' + url, L('Copied. Paste it anywhere to share.', 'Imenakiliwa. Ibandike popote ili kusambaza.', 'Skopiowano. Wklej gdziekolwiek, aby udostępnić.')))
      window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
  };
  const help = el('a', { className: 'btn', href: 'give.html?for=School%20fees', textContent: L('Help the next star', 'Saidia nyota anayefuata', 'Pomóż kolejnej gwieździe') });
  const inside = el('div', { className: 'inside' }, icon, el('h3', { textContent: pick(a, 'title') }), el('p', { textContent: pick(a, 'text') }), el('p', { className: 'actions' }, help, share));
  card.textContent = ''; card.append(inside);
}
function renderStars() {
  const sec = $('#nyota'); if (!sec || !sky) return;
  const all = visible(data.allstars).filter(a => a.title);
  sec.hidden = !all.length;
  if (!all.length) return;
  const years = [...new Set(all.map(a => String(a.year)))].sort();
  if (!years.includes(starYear)) { starYear = years[years.length - 1]; starAt = 0; }
  const pickYear = $('#staryears');
  pickYear.hidden = years.length < 2; pickYear.textContent = '';
  years.forEach(y => {
    const b = el('button', { type: 'button', textContent: y });
    b.setAttribute('aria-pressed', y === starYear);
    b.onclick = () => { starYear = y; starAt = 0; renderStars(); $$('#staryears button').find(x => x.textContent === y)?.focus({ preventScroll: true }); };
    pickYear.append(b);
  });
  $('#starsTitle').textContent = L(`Our ${starYear} All Stars`, `Nyota wetu wa ${starYear}`, `Nasze gwiazdy ${starYear}`);
  const mine = all.filter(a => String(a.year) === starYear);
  $$('.star', sky).forEach(b => b.remove());
  mine.forEach((a, i) => {
    const title = pick(a, 'title'), first = /^(\d+)(st|nd|rd|th)?\s+/.exec(a.title);
    const shown = first ? (lang === 'en' ? first[1] + (first[2] || '') : first[1]) : '';
    const shape = el('span', { className: 'shape' });
    shape.innerHTML = `<svg viewBox="0 0 100 94" aria-hidden="true">${STAR}</svg>` + (shown ? '' : `<svg class="in" viewBox="0 0 24 24" aria-hidden="true">${ICONS[a.icon] || ICONS.trophy}</svg>`);
    if (shown) shape.append(el('b', { textContent: shown }));
    for (let n = 0; n < 8; n++) { const dot = el('i'); dot.style.setProperty('--n', n); shape.append(dot); }
    const name = el('span', { className: 'name', textContent: lang === 'en' && first ? title.slice(first[0].length) : title });
    const b = el('button', { type: 'button', className: 'star' }, shape, name);
    b.setAttribute('aria-controls', 'starcard');
    b.setAttribute('aria-label', title);
    b.style.setProperty('--i', i);
    b.onclick = e => { showStar(mine, i, true); if (e.detail) b.blur(); };
    sky.append(b);
  });
  showStar(mine, Math.min(starAt, mine.length - 1), false);
  requestAnimationFrame(skyLines);
}
if (sky) {
  new ResizeObserver(skyLines).observe(sky);
  /* the stars arrive one after another the first time the sky is seen */
  if (!calm()) {
    sky.classList.add('wait');
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); sky.classList.replace('wait', 'lit'); } }, { threshold: .2 }).observe(sky);
  }
}

/* ---------- the road through Kilifi: it draws itself as each stop comes into view ---------- */
const trip = $('.trip');
if (trip) {
  const way = $('.way', trip), stops = $$('.stop', trip);
  let far = -1;
  const spot = s => { const r = $('.mark', s).getBoundingClientRect(), t = trip.getBoundingClientRect(); return [r.left + r.width / 2 - t.left, r.top + r.height / 2 - t.top]; };
  const reach = () => {
    const bed = $('.bed', way);
    /* how much of the road lies behind the furthest stop seen */
    const ys = stops.map(s => spot(s)[1]);
    const all = ys[ys.length - 1] - ys[0];
    bed.style.strokeDashoffset = far < 0 || !all ? 1 : 1 - Math.min(1, (ys[far] - ys[0]) / all);
  };
  const lay = () => {
    if (!trip.offsetWidth) return;
    const w = trip.offsetWidth, h = trip.offsetHeight, sway = w > 700 ? 52 : 10;
    way.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const points = stops.map(spot);
    const d = points.map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = points[i - 1], side = i % 2 ? sway : -sway, third = (y - py) / 3;
      return `C${px + side} ${py + third} ${x + side} ${y - third} ${x} ${y}`;
    }).join(' ');
    $$('path', way).forEach(p => p.setAttribute('d', d));
    reach();
  };
  new ResizeObserver(lay).observe(trip);
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const i = stops.indexOf(e.target.parentElement);
    stops.slice(0, i + 1).forEach(s => s.classList.add('seen'));
    if (i > far) { far = i; reach(); }
  }), { rootMargin: '0px 0px -30% 0px' });
  stops.forEach(s => seen.observe($('.mark', s)));
}

/* ---------- events ---------- */
let kind = '';
const KINDS = { 'School visit': ['Ziara ya shule', 'Wizyta w szkole'], 'Fundraising': ['Kuchangisha', 'Zbiórka'], 'Mentorship': ['Ushauri', 'Mentoring'],
  'Outreach': ['Ziara ya jamii', 'Spotkanie w terenie'], 'Graduation': ['Mahafali', 'Zakończenie nauki'], 'Volunteering': ['Kujitolea', 'Wolontariat'] };
const locale = () => L('en-KE', 'sw-KE', 'pl-PL');
const todayIs = () => new Date().toLocaleDateString('en-CA');
function eventRow(e, past) {
  const d = new Date(e.date + 'T12:00'), status = String(e.status || '').trim().toLowerCase();
  const state = status === 'postponed' ? 'post' : past ? 'done' : 'up';
  const words = { up: L('Upcoming', 'Inakuja', 'Wkrótce'), post: L('Postponed', 'Imeahirishwa', 'Przełożone'), done: L('Completed', 'Imekamilika', 'Zakończone') };
  const date = el('div', { className: 'date' }, el('b', { textContent: d.getDate() }), el('small', { textContent: d.toLocaleDateString(locale(), { month: 'short' }) + ' ' + d.getFullYear() }));
  const body = el('div', {},
    el('span', { className: 'state ' + state, textContent: words[state] }),
    el('h3', { textContent: pick(e, 'title') }),
    el('p', { textContent: [e.place, pick(e, 'description')].filter(Boolean).join('. ') }));
  if (state === 'up') {
    const link = /^https?:\/\//.test(e.link || '') ? e.link : '#contact';
    const day = e.date.replaceAll('-', '');
    const cal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&dates=' + day + '/' + day + '&text=' + encodeURIComponent(pick(e, 'title')) + '&location=' + encodeURIComponent(e.place || '');
    const join = el('a', { className: 'btn', href: link, textContent: L('Sign up to join', 'Jiandikishe kushiriki', 'Zapisz się') });
    if (link === '#contact') join.addEventListener('click', () => {
      const m = $('#contact textarea'); if (m && !m.value) m.value = L('I would like to join: ', 'Ningependa kushiriki: ', 'Chcę wziąć udział: ') + pick(e, 'title');
    });
    body.append(el('p', { className: 'acts' }, join, el('a', { href: cal, target: '_blank', rel: 'noopener', textContent: L('Add to my calendar', 'Weka kwenye kalenda', 'Dodaj do kalendarza') })));
  }
  return el('li', {}, date, body);
}
function renderEvents() {
  const box = $('#events-box'); if (!box) return;
  const all = visible(data.events).filter(e => e.date && e.title);
  box.hidden = !all.length;
  if (!all.length) return;
  const kinds = [...new Set(all.map(e => (e.category || '').trim()).filter(Boolean))];
  if (!kinds.includes(kind)) kind = '';
  const bar = $('#eventfilters'); bar.hidden = kinds.length < 2; bar.textContent = '';
  ['', ...kinds].forEach(k => {
    const other = KINDS[k];
    const b = el('button', { type: 'button', textContent: k ? (other && lang !== 'en' ? other[lang === 'sw' ? 0 : 1] : k) : L('All', 'Zote', 'Wszystkie') });
    b.setAttribute('aria-pressed', k === kind);
    b.onclick = () => { kind = k; renderEvents(); $$('#eventfilters button').find(x => x.getAttribute('aria-pressed') === 'true')?.focus({ preventScroll: true }); };
    bar.append(b);
  });
  const mine = all.filter(e => !kind || (e.category || '').trim() === kind).sort((a, b) => a.date.localeCompare(b.date));
  const over = e => String(e.status || '').trim().toLowerCase() === 'completed' || (e.date < todayIs() && String(e.status || '').trim().toLowerCase() !== 'postponed');
  const next = mine.filter(e => !over(e)), old = mine.filter(over).reverse();
  $('#events').replaceChildren(...next.map(e => eventRow(e, false)));
  $('#noevents').hidden = next.length > 0;
  $('#pastbox').hidden = !old.length;
  $('#pastevents').replaceChildren(...old.map(e => eventRow(e, true)));
}

/* ---------- story of the month ---------- */
const PATH = [['background', 'Background', 'Maisha yao', 'Skąd są'], ['challenge', 'The challenge', 'Changamoto', 'Przeszkoda'], ['help', 'How MASA helped', 'Jinsi MASA ilivyosaidia', 'Jak pomogła MASA'],
  ['journey', 'Their school journey', 'Safari yao ya masomo', 'Droga przez szkołę'], ['achievements', 'What they have achieved', 'Walichofanikisha', 'Osiągnięcia'], ['hopes', 'What they hope to be', 'Matumaini yao', 'Marzenia']];
function renderMonth() {
  const box = $('#month'); if (!box) return;
  const m = data.story_month;
  box.hidden = !(m && m.show && m.image);
  if (box.hidden) return;
  $('#monthname').textContent = /^\d{4}-\d{2}/.test(m.month || '') ? new Date(m.month.slice(0, 7) + '-15T12:00').toLocaleDateString(locale(), { month: 'long', year: 'numeric' }) : '';
  const alt = pick(m, 'alt'), shot = el('button', { type: 'button', className: 'zoom soft' }, el('img', { src: m.image, alt, loading: 'lazy', decoding: 'async' }));
  shot.dataset.shown = pick(m, 'caption') || alt; shot.setAttribute('aria-label', L('Enlarge photo: ', 'Panua picha: ') + alt);
  $('#monthphoto').replaceChildren(shot);
  $('#monthcaption').textContent = pick(m, 'caption');
  $('#monthpath').replaceChildren(...PATH.filter(([k]) => m[k]).map(([k, en, sw, pl]) => el('li', {}, el('h3', { textContent: L(en, sw, pl) }), el('p', { textContent: pick(m, k) }))));
}

/* ---------- fundraiser: the amount raised is typed in by MASA ---------- */
function renderFund() {
  const box = $('#fund'); if (!box) return;
  const f = data.fundraiser;
  box.hidden = !(f && f.show && Number(f.goal) > 0 && f.title);
  if (box.hidden) return;
  const goal = Number(f.goal), raised = Math.max(0, Number(f.raised) || 0), pct = Math.min(100, Math.round(raised / goal * 100));
  $('#fundtitle').textContent = pick(f, 'title');
  $('#fundabout').textContent = pick(f, 'about');
  $('#fundraised').textContent = money('KES', raised);
  $('#fundgoal').textContent = L(`raised of ${money('KES', goal)}`, `zimekusanywa kati ya ${money('KES', goal)}`, `zebrane z ${money('KES', goal)}`);
  const meter = $('#fundmeter');
  meter.setAttribute('aria-valuenow', pct); meter.setAttribute('aria-label', pick(f, 'title'));
  meter.style.setProperty('--v', pct / 100);
  $('#fundpct').textContent = pct + '%';
  $('#fundleft').textContent = raised >= goal ? L('Goal reached. Thank you.', 'Lengo limefikiwa. Asante.', 'Cel osiągnięty. Dziękujemy.') : L(`${money('KES', goal - raised)} to go`, `Bado ${money('KES', goal - raised)}`, `Brakuje ${money('KES', goal - raised)}`);
  $('#funddate').textContent = f.updated ? L('Last updated ', 'Ilisasishwa mwisho ', 'Ostatnia aktualizacja: ') + new Date(f.updated + 'T12:00').toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  $('#fundshare').href = 'https://wa.me/?text=' + encodeURIComponent(pick(f, 'title') + ' ' + new URL('index.html#fund', location.href).href);
}

/* ---------- the opening book ---------- */
const book = $('#book');
let spreads = [], at = 0, turning = false;
const caption = i => L(spreads[i].cap, spreads[i].capSw, spreads[i].capPl);
function bookCaption() {
  if (!book) return;
  $('#bookcap').textContent = `${caption(at)} (${at + 1} / ${spreads.length || 3})`;
  const s = spreads[at]; if (s) $('.page.l img', book).alt = L(s.alt, s.altSw, s.altPl);
}
let paused = false;
function autoLabel() {
  const b = $('#bookauto'); if (!b) return;
  b.textContent = paused ? L('Let the pages turn', 'Acha kurasa zifunguke') : L('Pause the pages', 'Simamisha kurasa');
  b.setAttribute('aria-pressed', paused);
}
const bigScreen = matchMedia('(min-width: 821px)');
const source = i => bigScreen.matches ? spreads[i].src : spreads[i].small;
if (book) {
  spreads = JSON.parse(book.dataset.pages);
  requestAnimationFrame(bookCaption);
  const [left, right] = $$('.page', book);
  const set = (page, i) => { const img = $('img', page); img.removeAttribute('srcset'); img.src = source(i); img.style.objectPosition = spreads[i].pos || ''; if (page === left) img.alt = L(spreads[i].alt, spreads[i].altSw, spreads[i].altPl); };
  const face = (side, i, back) => el('div', { className: `page ${side}${back ? ' back' : ''}` }, el('img', { src: source(i), alt: '', style: `object-position:${spreads[i].pos || ''}` }));
  const leaf = (front, back, from, to, done) => {
    turning = true;
    const f = el('div', { className: 'flip' }, front, back);
    f.style.transform = `rotateY(${from}deg)`;
    book.append(f);
    let ended = false;
    const end = () => { if (ended) return; ended = true; done(); f.remove(); turning = false; };
    if (calm()) return end();
    f.addEventListener('transitionend', end, { once: true });
    f.getBoundingClientRect();
    f.style.transform = `rotateY(${to}deg)`;
    setTimeout(end, 1000);
  };
  const turn = dir => {
    if (turning) return;
    const next = (at + dir + spreads.length) % spreads.length;
    const img = el('img', { src: source(next) });
    img.decode().catch(() => {}).then(() => {
      if (turning) return;
      if (dir > 0) {
        const front = face('r', at), back = face('l', next, true);
        set(right, next);
        leaf(front, back, 0, -180, () => set(left, next));
      } else {
        const front = face('r', next), back = face('l', at, true);
        set(left, next);
        leaf(front, back, -180, 0, () => set(right, next));
      }
      at = next; bookCaption();
    });
  };
  let timer = 0, onScreen = false, hovering = false;
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (onScreen && !paused && !hovering && !document.hidden && !calm() && !root.classList.contains('lite') && !book.parentElement.matches(':focus-within')) { $('#bookcap').setAttribute('aria-live', 'off'); turn(1); }
      schedule();
    }, 3200);
  };
  const byHand = dir => { $('#bookcap').setAttribute('aria-live', 'polite'); turn(dir); schedule(); };
  $$('[data-turn]').forEach(b => b.onclick = e => { byHand(+b.dataset.turn); if (e.detail) b.blur(); });
  const auto = $('#bookauto');
  auto.hidden = false;
  auto.onclick = e => { paused = !paused; autoLabel(); if (!paused) turn(1); schedule(); if (e.detail) auto.blur(); };
  new IntersectionObserver(es => onScreen = es[0].isIntersecting, { threshold: .4 }).observe(book);
  book.addEventListener('pointerenter', e => hovering = e.pointerType === 'mouse');
  book.addEventListener('pointerleave', () => hovering = false);
  schedule();
  let x0 = null;
  book.addEventListener('pointerdown', e => x0 = e.clientX);
  book.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const d = e.clientX - x0; x0 = null;
    if (Math.abs(d) > 40) byHand(d < 0 ? 1 : -1);
    else byHand(e.clientX - book.getBoundingClientRect().left > book.clientWidth / 2 ? 1 : -1);
  });
  /* the cover opens once when the page arrives */
  if (!calm() && !root.classList.contains('lite') && scrollY < 200) {
    const cover = el('div', { className: 'page r cover' }, el('img', { src: 'images/logo-mark.svg', alt: '' }));
    left.style.visibility = 'hidden';
    setTimeout(() => leaf(cover, face('l', 0, true), 0, -180, () => left.style.visibility = ''), 250);
  }
}

/* ---------- photos, full screen ---------- */
const box = $('#lightbox');
let shown = [], here = 0;
function show(i) {
  here = (i + shown.length) % shown.length;
  const z = shown[here], src = $('img', z), img = $('figure img', box);
  img.src = src.src; img.alt = src.alt; fade(img);
  $('figcaption', box).textContent = z.dataset.shown || src.alt;
  $('.steps > span', box).textContent = `${here + 1} / ${shown.length}`;
}
document.addEventListener('click', e => {
  const z = e.target.closest('.zoom');
  if (!z) return;
  shown = $$('main .zoom').filter(x => x.offsetParent);
  show(shown.indexOf(z)); box.showModal();
});
$$('[data-go]', box).forEach(b => b.onclick = () => show(here + +b.dataset.go));
box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(here + 1); if (e.key === 'ArrowLeft') show(here - 1); });
/* swipe sideways for the next photo, swipe down to close */
let sx = null, sy = 0;
box.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
box.addEventListener('pointerup', e => {
  if (sx === null) return;
  const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(here + (dx < 0 ? 1 : -1));
  else if (dy > 90) box.close();
});

/* ---------- opening and closing, gently ---------- */
let atOnce = false;
const stillness = () => atOnce || calm() || root.classList.contains('lite');
const EASE = 'cubic-bezier(.3,.7,.2,1)';
const SHUT = { height: '0px', minHeight: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px', borderTopWidth: '0px', borderBottomWidth: '0px', opacity: 0 };
/* show or hide a block, easing its height so nothing below it jumps */
function slide(node, show) {
  if (!node) return;
  const shown = !node.hidden && !node.dataset.leaving;
  if (show === shown) return;
  node.getAnimations().forEach(a => a.cancel()); delete node.dataset.leaving;
  const settle = () => { node.style.overflow = ''; delete node.dataset.leaving; node.hidden = !show; };
  /* nothing moves before the visitor has done something, or for those who asked for stillness */
  if (stillness() || !node.animate || navigator.userActivation?.hasBeenActive === false) return settle();
  node.hidden = false;
  if (!node.getClientRects().length) return settle();
  /* something above the screen just changes, so the page keeps its place */
  if (node.getBoundingClientRect().top + node.offsetHeight < 0) return settle();
  const cs = getComputedStyle(node);
  const full = { height: node.offsetHeight + 'px', minHeight: '0px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom, borderTopWidth: cs.borderTopWidth, borderBottomWidth: cs.borderBottomWidth, opacity: 1 };
  if (!show) node.dataset.leaving = '1';
  node.style.overflow = 'hidden';
  node.animate(show ? [SHUT, full] : [full, SHUT], { duration: 320, easing: EASE }).onfinish = settle;
}
const fade = (node, from = .25) => { if (node && !stillness() && node.animate) node.animate([{ opacity: from }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); };
/* "Read more", questions and lists: they open and fold away instead of snapping */
document.addEventListener('click', e => {
  const head = e.target.closest('summary'), box = head?.parentElement;
  if (!head || box.tagName !== 'DETAILS' || stillness() || !box.animate) return;
  e.preventDefault();
  const from = box.offsetHeight;
  box.getAnimations().forEach(a => a.cancel());
  const opening = !box.open || !!box.dataset.closing;
  delete box.dataset.closing;
  box.open = opening;
  const to = box.offsetHeight;
  if (!opening) { box.open = true; box.dataset.closing = '1'; }
  box.style.overflow = 'hidden';
  box.animate({ height: [from + 'px', to + 'px'] }, { duration: 340, easing: EASE }).onfinish = () => {
    box.style.overflow = '';
    if (box.dataset.closing) { delete box.dataset.closing; box.open = false; }
  };
});

/* ---------- photos and videos: a shimmering stand-in holds each place until it arrives ---------- */
function hold(i) {
  if (i.dataset.held || (i.complete && i.naturalWidth) || i.getAttribute('src')?.startsWith('data:')) return;
  i.dataset.held = '1'; i.classList.add('loading');
  const done = e => { i.classList.remove('loading'); delete i.dataset.held; if (e.type === 'load') i.classList.add('arrived'); };
  i.addEventListener('load', done, { once: true }); i.addEventListener('error', done, { once: true });
}
$$('img[src^="photos/"]').forEach(hold);
/* photos added later (news, the story of the month, the photo book) get the same */
new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => {
  if (n.nodeType === 1) (n.matches('img') ? [n] : $$('img', n)).forEach(hold);
}))).observe(document.body, { childList: true, subtree: true });
/* a video's still picture: the browser gives no sign when it lands, so watch the same file */
$$('video[poster]').forEach(v => {
  const still = new Image(), done = () => v.classList.remove('loading');
  still.onload = still.onerror = done; still.src = v.getAttribute('poster');
  if (!still.complete) v.classList.add('loading');
});
/* once the first screen is in, quietly get the first two photos of the other parts */
addEventListener('load', () => setTimeout(() => {
  const c = navigator.connection;
  if (root.classList.contains('lite') || (c && (c.saveData || /2g|3g/.test(c.effectiveType)))) return;
  $$('main > [data-tab]').filter(s => !s.getClientRects().length)
    .forEach(s => $$('img[loading=lazy]', s).slice(0, 2).forEach(i => { i.loading = 'eager'; }));
}, 1000));

/* ---------- videos: a light silent copy loops by itself; the button plays all of it with sound ---------- */
const mayAutoplay = () => {
  const c = navigator.connection;
  return !calm() && !root.classList.contains('lite') && !(c && (c.saveData || c.effectiveType === 'slow-2g' || c.effectiveType === '2g'));
};
const films = $$('.film').map(fig => {
  const v = $('video', fig), loop = fig.dataset.loop, whole = fig.hasAttribute('data-full') ? v.getAttribute('src') : null;
  const f = { v, loop, whole, full: false, stopped: false, visible: false, wait: 0 };
  v.controls = false; v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.loop = true;
  if (whole) v.src = loop;
  const screen = el('div', { className: 'screen' });
  v.replaceWith(screen);
  f.play = el('button', { type: 'button' });
  screen.append(v, el('div', { className: 'bar' }, f.play));
  f.go = () => v.play().catch(() => filmLabels());
  const quiet = () => {
    if (!f.full) return;
    f.full = false; v.muted = true; v.loop = true; v.src = loop;
  };
  f.quiet = quiet;
  f.play.onclick = e => { if (v.paused) { f.stopped = false; f.go(); } else { f.stopped = true; v.pause(); } if (e.detail) f.play.blur(); };
  if (whole) {
    f.sound = el('button', { type: 'button' });
    f.play.after(f.sound);
    const toggleSound = e => {
      if (!f.full) {
        films.forEach(o => { if (o !== f) { o.v.pause(); o.quiet(); } });
        f.full = true; f.stopped = false; v.loop = false; v.src = whole; v.muted = false;
        v.play().catch(() => {});
      } else { quiet(); f.go(); }
      filmLabels(); if (e.detail) f.sound.blur();
    };
    f.sound.onclick = toggleSound;
    v.onclick = toggleSound;
  } else v.onclick = () => f.play.click();
  v.addEventListener('ended', () => { quiet(); f.go(); filmLabels(); });
  v.addEventListener('play', filmLabels); v.addEventListener('pause', filmLabels); v.addEventListener('playing', filmLabels);
  v.addEventListener('waiting', () => f.play.textContent = L('Loading…', 'Inapakia…'));
  v.addEventListener('error', () => { f.play.textContent = L('Did not load. Try again', 'Haikufunguka. Jaribu tena'); f.play.onclick = () => { v.load(); f.go(); }; });
  return f;
});
function filmLabels() {
  (typeof films === 'undefined' ? [] : films).forEach(f => {
    f.play.textContent = f.v.paused ? L('Play', 'Cheza') : L('Pause', 'Simamisha');
    if (f.sound) f.sound.textContent = f.full ? L('Sound off', 'Zima sauti') : L('Watch with sound', 'Tazama na sauti');
  });
}
/* a film starts once it has stayed on screen for a moment, so flicking past never stutters */
const watcher = new IntersectionObserver(es => es.forEach(e => {
  const f = films.find(x => x.v === e.target);
  f.visible = e.intersectionRatio >= .35;
  clearTimeout(f.wait);
  if (f.visible) f.wait = setTimeout(() => { if (f.visible && !f.stopped && mayAutoplay()) f.go(); }, 180);
  else if (e.intersectionRatio < .15) { f.v.pause(); f.quiet(); filmLabels(); }
}), { threshold: [0, .15, .35, .6] });
films.forEach(f => watcher.observe(f.v));
/* start fetching a film a screen before it arrives, so it can play as soon as it is seen */
const ahead = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting || !mayAutoplay()) return;
  ahead.unobserve(e.target);
  const v = e.target;
  if (v.paused && v.readyState === 0) { v.preload = 'auto'; v.load(); }
}), { rootMargin: '700px 0px' });
films.forEach(f => ahead.observe(f.v));
/* some phones only allow video after a first touch: try again then */
const nudge = () => films.forEach(f => { if (f.visible && f.v.paused && !f.stopped && mayAutoplay()) f.go(); });
['touchend', 'click'].forEach(t => document.addEventListener(t, nudge, { once: true, passive: true }));

/* ---------- Kenya map: the whole country, or close to Kilifi ---------- */
const map = $('#kenya');
let mapReady = false, showKenya = () => {}, holdView = () => {}, county = '';
/* a map that is not on screen has no measurements, so it waits until its part is shown */
function startMap() {
  if (mapReady || !map || !map.getClientRects().length) return;
  mapReady = true;
  const full = map.getAttribute('viewBox').split(' ').map(Number);
  const k = $('#kilifi-shape').getBBox(), cx = k.x + k.width / 2, cy = k.y + k.height / 2;
  const n = $('#nairobi-shape').getBBox();
  const h = Math.max(k.width, k.height) * 2.1;
  const views = { kenya: full, kilifi: [cx - h * .62, cy - h / 2, h * 1.2, h] };
  const tk = $('#tag-kilifi'), tn = $('#tag-nairobi');
  tk.setAttribute('x', k.x + k.width * .3); tk.setAttribute('y', cy);
  tn.setAttribute('x', n.x - 4); tn.setAttribute('y', n.y + n.height);
  let now = full.slice(), raf = 0, touched = false;
  const paint = vb => {
    map.setAttribute('viewBox', vb.join(' '));
    const size = vb[3] / 19;
    [tk, tn].forEach(t => { t.style.fontSize = size + 'px'; t.style.strokeWidth = size / 4 + 'px'; });
  };
  const go = name => {
    cancelAnimationFrame(raf);
    $$('.views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === name));
    const to = views[name], from = now.slice(), t0 = performance.now(), ms = calm() ? 0 : 600;
    const step = t => {
      const p = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1, q = 1 - (1 - p) ** 3;
      now = from.map((v, i) => v + (to[i] - v) * q); paint(now);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  $$('.views button').forEach(b => b.onclick = () => { touched = true; go(b.dataset.view); });
  showKenya = () => { touched = true; go('kenya'); };
  /* a tap means the visitor is looking: no automatic zoom after it, and no county left off the screen */
  holdView = path => {
    touched = true;
    if ($('.views [data-view=kilifi]')?.getAttribute('aria-pressed') !== 'true') return;
    const b = path.getBBox(), [x, y, w, h] = views.kilifi;
    if (b.x < x || b.y < y || b.x + b.width > x + w || b.y + b.height > y + h) go('kenya');
  };
  paint(now);
  if (!calm()) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); setTimeout(() => touched || go('kilifi'), 1400); } }, { threshold: .7 }).observe(map);
}
startMap();

/* ---------- tap a county: its figure beside Kilifi's ---------- */
const counties = new Map();
if (map) $$('path', map).forEach(path => {
  const m = ($('title', path)?.textContent || '').match(/^(.*): ([\d.]+)%$/);
  if (m) counties.set(m[1], { path, rate: +m[2] });
});
function pickCounty(name) {
  if (!counties.has(name)) return;
  county = county === name ? '' : name;
  if (county) buzz();
  countyCard();
  if (!county) return;
  holdView(counties.get(county).path);
  /* scroll until the whole card can be read, without pushing its top under the header */
  const card = $('#ccard').getBoundingClientRect();
  const roof = $('header.top').getBoundingClientRect().bottom;
  const move = Math.min(card.top + $('#ccard').scrollHeight + 14 - innerHeight, card.top - roof - 8);
  if (move > 0) scrollBy({ top: move, behavior: calm() ? 'instant' : 'smooth' });
}
const barHint = () => L('Point at or tap a bar to name the county.', 'Gusa mstari kuona jina la kaunti.', 'Wskaż lub dotknij słupek, aby zobaczyć nazwę hrabstwa.');
function countyCard() {
  const card = $('#ccard'); if (!card || !map) return;
  map.classList.toggle('picking', !!county);
  counties.forEach((c, n) => c.path.classList.toggle('sel', n === county));
  $$('.bars i').forEach(i => i.classList.toggle('pick', !!county && i.dataset.t.startsWith(county + ':')));
  slide($('.maphint'), !county);
  if (!county) slide(card, false);
  const readout = $('#readout');
  if (readout) readout.textContent = $('.bars i.pick')?.dataset.t || barHint();
  if (!county) return;
  const c = counties.get(county), all = [...counties.values()], rank = all.filter(x => x.rate > c.rate).length + 1;
  c.path.parentNode.append(c.path);
  $$('text', map).forEach(t => t.parentNode.append(t));
  const rate = n => Math.round(counties.get(n)?.rate || 0);
  const row = (label, v, me) => el('div', { className: 'crow' + (me ? ' me' : '') }, el('span', { textContent: label }),
    el('span', { className: 'track' }, el('i', { style: 'width:' + v + '%' })), el('b', { textContent: v + '%' }));
  const rows = [row(county, rate(county), true)];
  if (county !== 'Kilifi') rows.push(row('Kilifi', rate('Kilifi')));
  rows.push(row(L('Kenya', 'Kenya', 'Kenia'), 40));
  if (county !== 'Nairobi') rows.push(row('Nairobi', rate('Nairobi')));
  card.replaceChildren(
    el('div', { className: 'chead' }, el('h3', { textContent: county }),
      el('button', { type: 'button', className: 'linklike', textContent: L('Close', 'Funga', 'Zamknij'), onclick: () => { county = ''; countyCard(); } })),
    el('p', { className: 'big', textContent: rate(county) + '%' }),
    el('p', { textContent: L(
      'of people live below the poverty line. Number ' + rank + ' of 47, poorest first.',
      'ya watu wanaishi chini ya mstari wa umaskini. Nambari ' + rank + ' kati ya 47, kuanzia maskini zaidi.',
      'osób żyje poniżej granicy ubóstwa. Miejsce ' + rank + ' z 47, od najbiedniejszego.') }),
    ...rows);
  slide(card, true);
}
if (map) map.addEventListener('click', e => {
  const path = e.target.closest('path'); if (!path) return;
  const hit = [...counties].find(([, c]) => c.path === path);
  if (hit) pickCounty(hit[0]);
});

/* ---------- once-only reveals: bars, leaves, chairs ---------- */
const once = (nodes, fn, threshold = .35) => {
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.unobserve(e.target); fn(e.target); } }), { threshold });
  nodes.forEach(n => o.observe(n));
};
once($$('.chart'), c => c.classList.add('seen'), .15);
once($$('.mapbox'), c => c.classList.add('seen'), .3);
once($$('.fundbox, #trend'), c => c.classList.add('seen'), .3);
once($$('.stage'), s => s.classList.add('seen'), .25);
once($$('.market'), m => m.classList.add('seen'), .2);
const bars = $('.bars');
if (bars) {
  const name = e => { const i = e.target.closest('i'); if (i) $('#readout').textContent = i.dataset.t; };
  bars.addEventListener('pointerover', name);
  bars.addEventListener('pointerleave', () => { $('#readout').textContent = $('i.pick', bars)?.dataset.t || barHint(); });
  bars.addEventListener('click', e => {
    const i = e.target.closest('i'); if (!i) return;
    name(e);
    const n = i.dataset.t.split(':')[0];
    if (county === n) return;
    /* the county box opens above the chart, so hold the chart still under the finger */
    const held = bars.getBoundingClientRect().top;
    root.style.overflowAnchor = 'none'; atOnce = true;
    showKenya(); pickCounty(n); atOnce = false;
    scrollBy({ top: bars.getBoundingClientRect().top - held, behavior: 'instant' });
    requestAnimationFrame(() => root.style.overflowAnchor = '');
  });
}
const tree = $('#tree');
if (tree) once([tree], t => t.classList.add('grown'), 0);

/* ---------- 100 chairs ---------- */
const room = $('#room');
let seating = 0;
const chosenN = () => +$('.switch [aria-pressed=true]').dataset.n;
function seat(n) {
  [...room.children].forEach((c, i) => {
    const full = i < n;
    if (c.classList.contains('full') === full) return;
    c.classList.toggle('full', full);
    c.firstElementChild.setAttribute('href', full ? '#seated' : '#chair');
  });
  $('#count').textContent = n + '%';
}
function chairLine() {
  if (!room) return;
  const b = $('.switch [aria-pressed=true]');
  $('#chairline').textContent = L(b.dataset.en, b.dataset.swt, b.dataset.plt);
}
function seatSlowly(from) {
  clearInterval(seating);
  const to = chosenN();
  if (calm()) return seat(to);
  let n = Math.min(from, to);
  seat(n);
  seating = setInterval(() => { if (n >= to) return clearInterval(seating); seat(++n); }, 45);
}
if (room) {
  room.innerHTML = '<svg viewBox="0 0 24 32"><use href="#chair"/></svg>'.repeat(100);
  seat(chosenN());
  if ((!room.getClientRects().length || room.getBoundingClientRect().top > innerHeight) && !calm()) { seat(0); once([room], () => seatSlowly(0), .1); }
  $$('.switch button').forEach(b => b.onclick = () => {
    const before = chosenN();
    $$('.switch button').forEach(x => x.setAttribute('aria-pressed', x === b));
    chairLine(); seatSlowly(before);
  });
}

/* ---------- giving ---------- */
const AMOUNTS = { KES: [50, 100, 200, 500, 1000], USD: [5, 10, 25, 50], PLN: [20, 50, 100, 200] };
const FIRST = { KES: 3, USD: 2, PLN: 2 };   /* which one starts picked */
const money = (cur, n) => (cur === 'KES' ? 'KSh ' : cur + ' ') + Number(n).toLocaleString('en-KE');
const giveForms = $$('.strip, #donate');
const chosen = f => ({ cur: f.elements.cur.value, amount: Number(f.elements.other.value || f.elements.amount?.value || 0) });
/* "closed" until giving_open is true in data/content.json and there is a key or a page to pay on */
/* Paystack does not take PLN: it goes by BLIK.
   Dollars are arranged by message until Paystack switches them on for MASA ("paystack_usd" in data/content.json). */
const abroad = f => f?.elements.cur?.value === 'PLN' || (f?.elements.cur?.value === 'USD' && data.settings.giving_open && !data.settings.paystack_usd);
const byMessage = f => abroad(f) && f.elements.cur.value !== 'PLN';
const method = f => f && byMessage(f) ? '' : f?.elements.method?.value || '';
function mode(f) {
  const s = data.settings;
  if (!s.giving_open || abroad(f)) return 'closed';
  if (/^pk_live_/.test(s.paystack_public_key || '')) return 'popup';
  return s.paystack_page_kes && s.paystack_page_usd ? 'page' : 'closed';
}
const BY = { blik: 'BLIK', mpesa: 'M-Pesa', card: 'credit or debit card' };
const wish = (cur, amount, purpose, how) => `Hello MASA, I would like to give ${money(cur, amount)}${how ? ' by ' + BY[how] : ''} for: ${purpose}. Please tell me how.`;
/* M-Pesa takes shillings only: change the other choice to match, and say so */
function match(f, changed) {
  f.dataset.cur = f.elements.cur.value;
  if (!f.elements.method) return;
  let said = '';
  if (f.elements.cur.value === 'PLN') f.elements.method.value = 'blik';
  else if (f.elements.method.value === 'blik') f.elements.method.value = f.elements.cur.value === 'KES' ? 'mpesa' : 'card';
  if (method(f) === 'mpesa' && f.elements.cur.value === 'USD') {
    if (changed === 'method') {
      f.elements.cur.value = 'KES'; f.elements.other.value = ''; drawAmounts(f);
      said = L('M-Pesa takes shillings, so we switched to KSh.', 'M-Pesa inapokea shilingi, kwa hivyo tumebadilisha kuwa KSh.', 'M-Pesa przyjmuje szylingi, więc zmieniliśmy walutę na KSh.');
    } else {
      f.elements.method.value = 'card';
      said = L('M-Pesa takes shillings only, so we switched to card.', 'M-Pesa inapokea shilingi tu, kwa hivyo tumechagua kadi.', 'M-Pesa przyjmuje tylko szylingi, więc wybraliśmy kartę.');
    }
  }
  $('#switched').textContent = said;
}
function drawAmounts(f, want) {
  const cur = f.elements.cur.value, box = $('[data-amounts]', f);
  box.textContent = '';
  AMOUNTS[cur].forEach((n, i) => box.append(el('label', {},
    el('input', { type: 'radio', name: 'amount', value: n, checked: want ? n === want : i === FIRST[cur] }),
    el('span', { textContent: money(cur, n) }))));
}
/* small moves that answer a touch: start an animation again from the beginning */
const again = (n, c) => { n.classList.remove(c); void n.offsetWidth; n.classList.add(c); };
/* leaves fall when a gift goes through */
function leaves() {
  if (calm()) return;
  for (let i = 0; i < 22; i++) {
    const l = el('i', { className: 'fall' + (i % 3 ? i % 3 === 1 ? ' sun' : ' green' : ''), ariaHidden: 'true' });
    l.style.left = (i * 41 + 7) % 100 + 'vw';
    l.style.setProperty('--x', ((i * 37) % 140 - 70) + 'px');
    l.style.setProperty('--t', 2.2 + (i % 5) * .35 + 's');
    l.style.setProperty('--d', (i % 7) * .12 + 's');
    l.onanimationend = () => l.remove();
    document.body.append(l);
  }
}
function giveLabels() {
  giveForms.forEach(f => {
    const { cur, amount } = chosen(f), m = mode(f), b = $('[data-givelabel]', f);
    f.toggleAttribute('data-off', byMessage(f));
    queueMicrotask(() => { if (b.dataset.was && b.dataset.was !== b.textContent) again(b, 'bump'); b.dataset.was = b.textContent; });
    if (f.classList.contains('strip')) {
      b.textContent = amount > 0 ? L('Continue with ', 'Endelea na ') + money(cur, amount) : L('Choose an amount', 'Chagua kiasi');
      return;
    }
    slide($('#details'), m === 'popup'); $('#details').inert = m !== 'popup';
    slide($('#handoff'), m === 'page');
    slide($('#mpesanext'), m === 'popup' && method(f) === 'mpesa');
    slide($('#closed'), !(m !== 'closed' || (data.settings.giving_open && abroad(f))));
    slide($('#abroad'), !(!(data.settings.giving_open && abroad(f))));
    /* PLN goes by BLIK from the giver's own bank app: nothing to send from here */
    const blik = cur === 'PLN';
    slide($('#blikbox'), blik);
    $('[data-blikamount]').textContent = money('PLN', amount > 0 ? amount : AMOUNTS.PLN[FIRST.PLN]);
    b.hidden = blik;
    if (blik) { slide($('#abroad'), false); slide($('#closed'), false); }
    const who = (blik && data.settings.whatsapp_pln) || data.settings.whatsapp;
    if (who) $('#waq').href = 'https://wa.me/' + String(who).replace(/\D/g, '');
    const mail = $('#bymail');
    mail.hidden = blik || m !== 'closed' || !amount;
    mail.href = 'mailto:' + data.settings.email + '?subject=' + encodeURIComponent('I would like to give') + '&body=' + encodeURIComponent(wish(cur, amount, f.elements.for.value, method(f)));
    if (m === 'page') b.textContent = L('Continue to Paystack', 'Endelea hadi Paystack');
    else if (!(amount > 0)) b.textContent = L('Choose an amount', 'Chagua kiasi');
    else b.textContent = m === 'popup' ? L('Give ', 'Changia ') + money(cur, amount) : L('Send this on WhatsApp: ', 'Tuma kwa WhatsApp: ') + money(cur, amount);
  });
}
giveForms.forEach(f => {
  const q = new URLSearchParams(location.search);
  if (f.id === 'donate') {
    if (Object.prototype.hasOwnProperty.call(AMOUNTS, q.get('cur'))) f.elements.cur.value = q.get('cur');
    if (q.get('for')) f.elements.for.value = q.get('for');
    if (f.elements.cur.value === 'USD') f.elements.method.value = 'card';
    if (q.get('cur')) f.dataset.picked = '1';
    match(f);
  }
  const amt = f.id === 'donate' ? Number(q.get('other') || q.get('amount')) : 0;
  drawAmounts(f, amt);
  if (amt && !AMOUNTS[f.elements.cur.value].includes(amt)) { f.elements.other.value = amt; $$('[name=amount]', f).forEach(r => r.checked = false); }
  f.addEventListener('input', e => {
    if (e.target.name === 'cur') { f.dataset.picked = '1'; f.elements.other.value = ''; drawAmounts(f); match(f, 'cur'); if (f.id === 'donate') say(f, ''); }
    if (e.target.name === 'method') match(f, 'method');
    if (e.target.name === 'amount') f.elements.other.value = '';
    if (e.target.name === 'other' && e.target.value) $$('[name=amount]', f).forEach(r => r.checked = false);
    e.target.removeAttribute('aria-invalid');
    giveLabels();
  });
});

/* one thing after another: after a tap, bring the next part of the form into view.
   Never while someone is typing, never for keyboard users moving through choices. */
const shownPart = n => n && !n.hidden && !n.inert && !n.dataset.leaving && n.getClientRects().length;
function onward(next) {
  if (!shownPart(next)) return;
  const head = $('header')?.getBoundingClientRect().bottom || 0, r = next.getBoundingClientRect();
  /* after M-Pesa the line and the name box should be seen together */
  const end = (next.id === 'mpesanext' && $('#details label')) || next;
  const bottom = end.getBoundingClientRect().bottom;
  if (bottom > innerHeight - 24) {
    const by = r.top - Math.max(head + 12, Math.min(innerHeight * .22, innerHeight - (bottom - r.top) - 24));
    if (by > 0) scrollBy({ top: by, behavior: calm() ? 'auto' : 'smooth' });
  }
  again(next, 'cue');
}
(() => {
  const f = $('#donate');
  if (!f) return;
  const set = n => f.elements[n][0].closest('fieldset');
  const afterHow = () => [$('#blikbox'), $('#mpesanext'), $('#details'), $('[data-givelabel]', f)].find(shownPart);
  const purpose = () => shownPart(set('for')) ? set('for') : $('.how', f);   /* BLIK has no "use my gift for" */
  let timer, downAt = 0;
  const go = (find, wait = 280) => { clearTimeout(timer); timer = setTimeout(() => onward(find()), wait); };
  document.addEventListener('pointerdown', () => downAt = Date.now(), true);
  f.addEventListener('click', e => {
    const box = e.detail && e.target.closest('fieldset');   /* detail is 0 when a key made the click */
    if (!box || !e.target.closest('label')) return;
    if (box.classList.contains('cur')) go(() => $('.amounts', f));
    else if (box.classList.contains('amounts')) go(purpose);
    else if (box.classList.contains('how')) go(afterHow, 340);
    else go(() => $('.how', f));
  });
  const after = { other: purpose, email: () => $('[data-givelabel]', f) };
  f.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    if (e.target.name === 'other') { e.preventDefault(); e.target.blur(); go(after.other, 60); }
    if (e.target.name === 'name') { e.preventDefault(); f.elements.email.focus(); }
  });
  /* "Done" on a phone keyboard: move on, unless they are already tapping something else */
  f.addEventListener('change', e => {
    const next = after[e.target.name];
    if (!next || !e.target.value) return;
    const at = Date.now();
    setTimeout(() => { if (downAt < at - 600 && document.activeElement === document.body) go(next, 0); }, 420);
  });
})();

/* Polish opens in PLN; the other languages in shillings. A choice the visitor made is left alone. */
function orderCurrencies() {
  const order = lang === 'pl' ? ['PLN', 'KES', 'USD'] : ['KES', 'USD', 'PLN'];
  giveForms.forEach(f => {
    const set = $('.cur .slide', f);
    order.forEach(v => set.append($(`[value=${v}]`, set).closest('label')));
    if (!f.dataset.picked && f.elements.cur.value !== order[0]) {
      f.elements.cur.value = order[0]; f.elements.other.value = ''; drawAmounts(f); match(f);
    }
  });
}

/* ---------- forms: a tick on each finished field ---------- */
const valid = i => {
  const v = i.value.trim();
  if (i.type === 'email') return /^\S+@\S+\.\S+$/.test(v);
  if (i.name === 'contact') return /^\S+@\S+\.\S+$/.test(v) || v.replace(/\D/g, '').length >= 9;
  return v.length > 1;
};
const HELP = {
  name: ['Type your name.', 'Andika jina lako.'],
  contact: ['Type a phone number (9 digits or more) or an email address.', 'Andika nambari ya simu (tarakimu 9 au zaidi) au barua pepe.'],
  email: ['Type an email address, like name@example.com.', 'Andika barua pepe, kama jina@mfano.com.'],
  message: ['Write your message.', 'Andika ujumbe wako.']
};
function mark(i, show) {
  const label = i.closest('label'), ok = valid(i), bad = show && !ok;
  label.classList.toggle('ok', ok);
  $('.err', label).textContent = bad ? L(...HELP[i.name]) : '';
  i.setAttribute('aria-invalid', bad);
}
$$('.send [required], #details [required]').forEach((i, n) => {
  const err = el('span', { className: 'err', id: 'err' + n });
  i.after(err); i.setAttribute('aria-describedby', err.id);
  i.addEventListener('blur', () => mark(i, i.value.trim() !== ''));
  i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') === 'true' || i.closest('label').classList.contains('ok')) mark(i, i.getAttribute('aria-invalid') === 'true'); });
  /* once every red field is put right, the "Not sent" message goes */
  i.addEventListener('input', () => { const f = i.closest('form'), st = $('.status.bad', f); if (st && !$('[aria-invalid=true]', f)) { st.textContent = ''; st.className = 'status'; } });
});
/* kinds: ok (it went), wait (one more step is yours), bad (it did not go) */
function say(form, text, kind, keep) {
  const s = $('.status', form); s.textContent = text; s.className = 'status ' + (kind || '');
  if (keep) s.append(el('button', { type: 'button', className: 'linklike', textContent: L('Copy my message', 'Nakili ujumbe wangu'),
    onclick: () => copy(keep, L('Message copied. Paste it into WhatsApp or an email.', 'Ujumbe umenakiliwa. Ubandike kwenye WhatsApp au barua pepe.')) }));
  if (text) s.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
}
function invalid(form) {
  const fields = $$('[required]', form).filter(i => !i.closest('[inert]'));
  fields.forEach(i => mark(i, true));
  const bad = fields.filter(i => !valid(i));
  if (bad.length) { bad[0].focus(); say(form, L('Not sent. Fix the fields marked in red.', 'Haijatumwa. Rekebisha sehemu zilizo na rangi nyekundu.'), 'bad'); }
  return bad.length > 0;
}
/* a working button says so and cannot be pressed twice */
function working(btn, text) { btn.disabled = true; btn.classList.add('busy'); btn.textContent = text; }
function rest(btn, html) { btn.disabled = false; btn.classList.remove('busy'); if (html !== undefined) btn.innerHTML = html; }
const loadScript = src => new Promise((ok, no) => document.head.append(el('script', { src, onload: ok, onerror: () => no(new Error('load')) })));

/* a choice on the cover picks the same choice in the form */
$$('[data-pick]').forEach(b => b.onclick = () => {
  const r = $$('#donate [name=for]').find(i => i.value === b.dataset.pick);
  if (!r) return;
  r.checked = true; r.dispatchEvent(new Event('input', { bubbles: true }));
  r.closest('fieldset').scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
});
function showPick() { const v = $('#donate')?.elements.for.value; $$('[data-pick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === v)); }
$('#donate')?.addEventListener('input', showPick); showPick();
const donate = $('#donate');
$('#copyblik')?.addEventListener('click', async e => {
  const b = e.currentTarget, shown = $('[data-c="blik"]').textContent.trim();
  const number = shown.replace(/^\+48/, '').replace(/\s/g, '');   /* Polish bank apps take the nine digits */
  try {
    await navigator.clipboard.writeText(number);
    say(donate, L('Number copied. Paste it in your bank app.', 'Nambari imenakiliwa. Ibandike kwenye programu ya benki.', 'Numer skopiowany. Wklej go w aplikacji banku.'), 'ok');
  } catch {
    say(donate, L('Copy this number: ', 'Nakili nambari hii: ', 'Skopiuj ten numer: ') + number, 'wait');
  }
});
if (donate) donate.onsubmit = async e => {
  e.preventDefault();
  const s = data.settings, { cur, amount } = chosen(donate), f = donate.elements, m = mode(donate);
  if (cur === 'PLN') return;
  if (m === 'page') { location.href = cur === 'KES' ? s.paystack_page_kes : s.paystack_page_usd; return; }
  if (!(amount >= 1)) { say(donate, L('Choose or type an amount.', 'Chagua au andika kiasi.'), 'bad'); f.other.focus(); return; }
  if (m === 'closed') {
    window.open('https://wa.me/' + s.whatsapp + '?text=' + encodeURIComponent(wish(cur, amount, f.for.value, method(donate))), '_blank', 'noopener');
    say(donate, L('Not sent yet. WhatsApp should open with your message written: press Send there. You have not been charged.', 'Bado haijatumwa. WhatsApp itafunguka na ujumbe wako: bonyeza Tuma huko. Hujatozwa.'), 'wait', wish(cur, amount, f.for.value, method(donate)));
    return;
  }
  if (invalid(donate)) return;
  const btn = $('[data-givelabel]', donate);
  working(btn, L('Opening Paystack…', 'Inafungua Paystack…'));
  say(donate, '');
  const done = () => { rest(btn); giveLabels(); };
  try {
    if (!window.PaystackPop) await loadScript('https://js.paystack.co/v2/inline.js');
    new window.PaystackPop().newTransaction({
      key: s.paystack_public_key, currency: cur, amount: Math.round(amount * 100),
      email: f.email.value.trim(), firstName: f.name.value.trim(),
      channels: method(donate) === 'mpesa' ? ['mobile_money'] : ['card', 'apple_pay'],
      metadata: { custom_fields: [{ display_name: 'Gift for', variable_name: 'gift_for', value: f.for.value }] },
      onLoad: () => say(donate, ''),
      onSuccess: tx => {
        done(); donate.hidden = true;
        const t = $('#thanks'); t.hidden = false;
        $('#receipt').textContent = money(cur, amount) + ' · ' + L('Reference: ', 'Kumbukumbu: ') + tx.reference;
        t.focus(); t.scrollIntoView({ block: 'center' });
        leaves(); navigator.vibrate?.(30);
      },
      onCancel: () => { done(); again(btn, 'shake'); say(donate, L('The payment window was closed before we got a confirmation. If M-Pesa sent you a payment message, do not pay again; message us on WhatsApp.', 'Dirisha la malipo lilifungwa kabla ya uthibitisho. Ukipata ujumbe wa M-Pesa wa malipo, usilipe tena; tutumie ujumbe WhatsApp.'), 'bad'); },
      onError: err => { done(); again(btn, 'shake'); say(donate, L('Paystack could not start the payment: ', 'Paystack haikuweza kuanza malipo: ') + err.message, 'bad'); }
    });
  } catch {
    done();
    say(donate, L('The payment window did not load. Check your connection and press the button again.', 'Dirisha la malipo halikufunguka. Angalia mtandao kisha ubonyeze tena.'), 'bad');
  }
};

/* ---------- message, application and sign-up forms ---------- */
$$('form.send').forEach(form => form.onsubmit = async e => {
  e.preventDefault();
  if (invalid(form)) return;
  const fields = Object.fromEntries(new FormData(form)), s = data.settings, btn = $('button', form);
  /* a box no person can see: only a junk-mail program fills it in */
  if (fields.botcheck) { form.reset(); return; }
  if (Date.now() - (+form.dataset.sentAt || 0) < 30000) { say(form, L('Already sent. Wait a moment before sending again.', 'Imeshatumwa. Subiri kidogo kabla ya kutuma tena.', 'Już wysłano. Poczekaj chwilę przed kolejnym wysłaniem.'), 'ok'); return; }
  const body = Object.entries(fields).map(([k, v]) => k + ': ' + v).join('\n');
  if (!s.web3forms_key) {
    location.href = 'mailto:' + s.email + '?subject=' + encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent(body);
    say(form, L('Not sent yet. Your email app should open: press Send there. No email app? Write to ' + s.email + '.', 'Bado haijatumwa. Programu ya barua pepe itafunguka: bonyeza Tuma hapo. Huna programu? Andikia ' + s.email + '.', 'Jeszcze nie wysłano. Powinna otworzyć się poczta: naciśnij tam „Wyślij”. Nie masz programu pocztowego? Napisz na ' + s.email + '.'), 'wait', body);
    return;
  }
  const label = btn.innerHTML;
  working(btn, L('Sending…', 'Inatuma…')); say(form, '');
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: s.web3forms_key, subject: form.dataset.subject, ...fields }) });
    if (!(await r.json()).success) throw new Error();
    form.reset(); $$('label', form).forEach(l => l.classList.remove('ok'));
    form.dataset.sentAt = Date.now();
    hit('message-sent', true);
    say(form, L('Sent. Thank you, we will be in touch.', 'Imetumwa. Asante, tutawasiliana nawe.'), 'ok');
  } catch {
    say(form, navigator.onLine
      ? L('Not sent. Your words are still here: press the button again, or send them on WhatsApp.', 'Haikutumwa. Maneno yako bado yako hapa: bonyeza tena, au yatume kwa WhatsApp.')
      : L('Not sent: you are offline. Your words are still here. Press the button again when you are back.', 'Haikutumwa: huna mtandao. Maneno yako bado yako hapa. Bonyeza tena ukiunganishwa.'), 'bad', body);
  }
  rest(btn, label);
});

/* ---------- a long story, read one chapter at a time: tap a number, the button, or swipe ---------- */
$$('[data-tale]').forEach(tale => {
  const chapters = $$('.chapter', tale), marks = $$('.trail button', tale);
  let at = 0;
  const show = (to, moved) => {
    const way = to > at ? 'from-right' : 'from-left';
    at = to; tale.dataset.at = at;
    chapters.forEach((c, i) => { c.hidden = i !== at; c.classList.remove('from-right', 'from-left'); if (i !== at) $$('video', c).forEach(v => v.pause()); });
    marks.forEach((m, i) => { m.parentElement.classList.toggle('done', i <= at); if (i === at) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current'); });
    $$('.turn [data-n]', tale).forEach(n => n.classList.toggle('on', +n.dataset.n === at));
    if (!moved) return;
    chapters[at].classList.add(way);
    /* start the new chapter where it can be read: at the numbers, just under the menu */
    const trail = $('.trail', tale), roof = ($('header.top')?.getBoundingClientRect().bottom || 0) + 8;
    if (trail.getBoundingClientRect().top < roof) scrollTo({ top: scrollY + trail.getBoundingClientRect().top - roof, behavior: stillness() ? 'instant' : 'smooth' });
    $('h4', chapters[at]).focus({ preventScroll: true });
  };
  marks.forEach((m, i) => m.onclick = () => { if (i !== at) show(i, true); });
  $$('[data-turn]', tale).forEach(b => b.onclick = () => show((at + +b.dataset.turn + chapters.length) % chapters.length, true));
  let x = null, y = 0;
  const box = $('.chapters', tale);
  box.addEventListener('touchstart', e => { x = e.target.closest('video,button,a') ? null : e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (x === null) return;
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y, to = at + (dx < 0 ? 1 : -1);
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy) && to >= 0 && to < chapters.length) show(to, true);
  }, { passive: true });
  show(0);
});

/* ---------- start ---------- */
applyLang();
root.classList.remove('wait-lang');
root.classList.add('ready');
const fresh = () => root.classList.add('fresh');
setTimeout(fresh, 2500);                      /* a very slow line shows the built-in words rather than gaps */
fetch('data/content.json', { cache: 'no-cache' })
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(d => {
    data = d; render(); giveLabels();
    if (restoreAt != null && Math.abs(scrollY - restoreAt) > 2) scrollTo({ top: restoreAt, behavior: 'instant' });
  })
  .catch(() => {})
  .finally(fresh);
