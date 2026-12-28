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

let lang = store.get('lang') === 'sw' ? 'sw' : 'en';
let data = JSON.parse($('#fallback').textContent);
const L = (en, sw) => (lang === 'sw' ? sw : en);
const pick = (o, k) => (lang === 'sw' && o[k + '_sw']) || o[k] || '';

/* ---------- language ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-sw]').forEach(n => {
    if (n.dataset.enText === undefined) n.dataset.enText = n.innerHTML;
    if (lang === 'sw') n.textContent = n.dataset.sw; else n.innerHTML = n.dataset.enText;
  });
  $$('[data-sw-label]').forEach(n => {
    if (!n.dataset.enLabel) n.dataset.enLabel = n.getAttribute('aria-label');
    n.setAttribute('aria-label', lang === 'sw' ? n.dataset.swLabel : n.dataset.enLabel);
  });
  const b = $('#lang');
  b.textContent = L('Kiswahili', 'English');
  b.lang = L('sw', 'en');
  render(); chairs(); giveLabels();
}
$('#lang').onclick = () => { lang = lang === 'en' ? 'sw' : 'en'; store.set('lang', lang); applyLang(); };

/* ---------- menu, dialogs, reading settings ---------- */
const burger = $('#burger'), menu = $('#menu');
const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.onclick = () => setMenu(!menu.classList.contains('open'));
menu.onclick = e => e.target.closest('a') && setMenu(false);
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
$$('[data-open]').forEach(b => b.onclick = () => $('#' + b.dataset.open).showModal());
$$('[data-pref]').forEach(b => {
  const k = b.dataset.pref;
  const set = on => { document.documentElement.classList.toggle(k, on); b.setAttribute('aria-pressed', on); };
  set(store.get(k) === '1');
  b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; set(on); store.set(k, on ? '1' : '0'); };
});

/* ---------- search ---------- */
$('#q').oninput = e => {
  const norm = v => v.toLowerCase().replaceAll('-', '');
  const q = norm(e.target.value.trim()), list = $('#results');
  list.textContent = '';
  if (q.length < 2) return;
  const faq = data.faq.map(f => ({ u: 'index.html#faq', en: f.q, sw: f.q_sw || f.q, x: [f.q, f.a, f.q_sw, f.a_sw].join(' ').toLowerCase() }));
  const hits = [...(window.SEARCH || []), ...faq].filter(i => q.split(/\s+/).every(w => norm(i.x).includes(w))).slice(0, 8);
  hits.forEach(h => list.append(el('li', {}, el('a', { href: h.u, textContent: lang === 'sw' ? h.sw : h.en, onclick: () => $('#search').close() }))));
  if (!hits.length) list.append(el('li', { textContent: L('Nothing found. Try "fees", "volunteer" or "M-Pesa".', 'Hakuna matokeo. Jaribu "karo", "kujitolea" au "M-Pesa".') }));
};

/* ---------- editable content ---------- */
const empty = (ul, en, sw) => ul.append(el('li', { textContent: L(en, sw) }));
function fill(id, fn) { const n = $('#' + id); if (n) { n.textContent = ''; fn(n); } }
function render() {
  fill('gallery', box => data.gallery.forEach(g => {
    const alt = pick(g, 'alt');
    box.append(el('button', { type: 'button', onclick: () => { const d = $('#lightbox'); $('img', d).src = g.image; $('img', d).alt = alt; $('p', d).textContent = alt; d.showModal(); } },
      el('img', { src: g.image, alt, loading: 'lazy' })));
  }));
  fill('videos', box => data.videos.forEach(v => {
    const card = el('div', { className: 'film' });
    const play = el('button', { type: 'button' },
      el('img', { src: v.cover, alt: '', loading: 'lazy' }), el('i'),
      el('span', { className: 'cap', textContent: L('Play video: ', 'Cheza video: ') + pick(v, 'title') }));
    play.onclick = () => { const vid = el('video', { src: v.file, controls: true, autoplay: true, playsInline: true, poster: v.cover }); card.replaceChildren(vid); vid.focus(); };
    card.append(play); box.append(card);
  }));
  const stories = data.stories.filter(s => s.show);
  if ($('#stories')) $('#stories').hidden = !stories.length;
  fill('storylist', box => stories.forEach(s => box.append(el('blockquote', { textContent: pick(s, 'quote') }, el('cite', { textContent: s.name + ', ' + pick(s, 'role') })))));
  fill('faqlist', box => data.faq.forEach(f => box.append(el('details', {}, el('summary', { textContent: pick(f, 'q') }), el('p', { textContent: pick(f, 'a') })))));
  fill('events', ul => {
    const today = new Date().toISOString().slice(0, 10);
    const next = data.events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    next.forEach(e => {
      const day = e.date.replaceAll('-', '');
      const cal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&dates=' + day + '/' + day + '&text=' + encodeURIComponent(e.title) + '&location=' + encodeURIComponent(e.place || '');
      ul.append(el('li', {}, el('b', { textContent: new Date(e.date + 'T12:00').toLocaleDateString(L('en-KE', 'sw-KE'), { day: 'numeric', month: 'long' }) + ': ' }),
        pick(e, 'title') + (e.place ? ', ' + e.place : '') + '. ', el('a', { href: cal, textContent: L('Add to my calendar', 'Weka kwenye kalenda') })));
    });
    if (!next.length) empty(ul, 'No dates announced yet. Follow us on Facebook for news.', 'Bado hakuna tarehe. Tufuate Facebook kwa habari.');
  });
  fill('partners', ul => {
    data.partners.forEach(p => ul.append(el('li', {}, p.url ? el('a', { href: p.url, textContent: p.name }) : p.name)));
    if (!data.partners.length) empty(ul, 'Want to be the first listed? Choose "Partner as an organisation".', 'Unataka kuorodheshwa wa kwanza? Chagua "Ushirikiano wa shirika".');
  });
  fill('reportlist', ul => {
    data.reports.forEach(r => ul.append(el('li', {}, el('a', { href: r.file, textContent: r.title }))));
    if (!data.reports.length) empty(ul, 'No report is published yet. Write to us if you would like figures before you give.', 'Bado hakuna ripoti iliyochapishwa. Tuandikie ukitaka takwimu kabla ya kuchangia.');
  });
}

/* ---------- 100 chairs ---------- */
function chairs() {
  const room = $('#room'); if (!room) return;
  const b = $('.switch [aria-pressed=true]');
  if (!room.children.length) room.innerHTML = '<svg viewBox="0 0 24 32"><use href="#chair"/></svg>'.repeat(100);
  [...room.children].forEach((c, i) => {
    const full = i < +b.dataset.n;
    c.classList.toggle('full', full);
    c.firstElementChild.setAttribute('href', full ? '#seated' : '#chair');
  });
  $('#chairline').textContent = L(b.dataset.en, b.dataset.swt);
}
$$('.switch button').forEach(b => b.onclick = () => { $$('.switch button').forEach(x => x.setAttribute('aria-pressed', x === b)); chairs(); });

/* ---------- giving ---------- */
const AMOUNTS = { KES: [500, 1000, 2500, 5000], USD: [10, 25, 50, 100] };
const money = (cur, n) => (cur === 'KES' ? 'KSh ' : 'US$ ') + Number(n).toLocaleString('en-KE');
const giveForms = $$('#strip, #donate');
const chosen = f => ({ cur: f.elements.cur.value, amount: Number(f.elements.other.value || f.elements.amount?.value || 0) });
function drawAmounts(f, want) {
  const cur = f.elements.cur.value, box = $('[data-amounts]', f);
  box.textContent = '';
  AMOUNTS[cur].forEach((n, i) => box.append(el('label', {},
    el('input', { type: 'radio', name: 'amount', value: n, checked: want ? n === want : i === 1 }),
    el('span', { textContent: money(cur, n) }))));
}
function giveLabels() {
  giveForms.forEach(f => {
    const { cur, amount } = chosen(f);
    const usePopup = !!data.settings.paystack_public_key;
    const b = $('[data-givelabel]', f);
    if (f.id === 'donate') {
      $('#details').hidden = $('#details').inert = !usePopup;
      $('#handoff').hidden = usePopup;
    }
    if (f.id === 'donate' && !usePopup) b.textContent = L('Continue to Paystack', 'Endelea hadi Paystack');
    else b.textContent = amount > 0 ? L('Give ', 'Changia ') + money(cur, amount) : L('Choose an amount', 'Chagua kiasi');
  });
}
giveForms.forEach(f => {
  const q = new URLSearchParams(location.search);
  if (f.id === 'donate') {
    if (AMOUNTS[q.get('cur')]) f.elements.cur.value = q.get('cur');
    if (q.get('for')) f.elements.for.value = q.get('for');
  }
  const amt = f.id === 'donate' ? Number(q.get('amount') || q.get('other')) : 0;
  drawAmounts(f, amt);
  if (amt && !AMOUNTS[f.elements.cur.value].includes(amt)) { f.elements.other.value = amt; $$('[name=amount]', f).forEach(r => r.checked = false); }
  f.addEventListener('input', e => {
    if (e.target.name === 'cur') { f.elements.other.value = ''; drawAmounts(f); }
    if (e.target.name === 'amount') f.elements.other.value = '';
    if (e.target.name === 'other' && e.target.value) $$('[name=amount]', f).forEach(r => r.checked = false);
    e.target.removeAttribute('aria-invalid');
    giveLabels();
  });
});

function say(form, text, kind) { const s = $('.status', form); s.textContent = text; s.className = 'status ' + (kind || ''); }
function invalid(form) {
  const bad = $$('[required]', form).filter(i => !i.closest('[inert]') && (!i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value))));
  $$('[required]', form).forEach(i => i.setAttribute('aria-invalid', bad.includes(i)));
  if (bad.length) {
    bad[0].focus();
    say(form, L('Please fill in: ', 'Tafadhali jaza: ') + bad.map(i => i.closest('label').firstElementChild?.textContent || i.name).join(', '), 'bad');
  }
  return bad.length > 0;
}
const loadScript = src => new Promise((ok, no) => document.head.append(el('script', { src, onload: ok, onerror: () => { no(new Error('load')); } })));

const donate = $('#donate');
if (donate) donate.onsubmit = async e => {
  e.preventDefault();
  const s = data.settings, { cur, amount } = chosen(donate), f = donate.elements;
  if (!s.paystack_public_key) { location.href = cur === 'KES' ? s.paystack_page_kes : s.paystack_page_usd; return; }
  if (!(amount >= 1)) { say(donate, L('Choose or type an amount.', 'Chagua au andika kiasi.'), 'bad'); f.other.focus(); return; }
  if (invalid(donate)) return;
  const btn = $('[data-givelabel]', donate);
  btn.disabled = true;
  say(donate, L('Opening Paystack…', 'Inafungua Paystack…'));
  const done = () => { btn.disabled = false; };
  try {
    if (!window.PaystackPop) await loadScript('https://js.paystack.co/v2/inline.js');
    new window.PaystackPop().newTransaction({
      key: s.paystack_public_key, currency: cur, amount: Math.round(amount * 100),
      email: f.email.value.trim(), firstName: f.name.value.trim(),
      channels: cur === 'KES' ? ['mobile_money', 'card', 'apple_pay'] : ['card', 'apple_pay'],
      metadata: { custom_fields: [{ display_name: 'Gift for', variable_name: 'gift_for', value: f.for.value }] },
      onLoad: () => say(donate, ''),
      onSuccess: tx => {
        done(); donate.hidden = true;
        const box = $('#thanks'); box.hidden = false;
        $('#receipt').textContent = money(cur, amount) + ' · ' + L('Reference: ', 'Kumbukumbu: ') + tx.reference;
        box.focus(); box.scrollIntoView({ block: 'center' });
      },
      onCancel: () => { done(); say(donate, L('The payment window was closed before we got a confirmation. If M-Pesa sent you a payment message, do not pay again; message us on WhatsApp.', 'Dirisha la malipo lilifungwa kabla ya uthibitisho. Ukipata ujumbe wa M-Pesa wa malipo, usilipe tena; tutumie ujumbe WhatsApp.'), 'bad'); },
      onError: err => { done(); say(donate, L('Paystack could not start the payment: ', 'Paystack haikuweza kuanza malipo: ') + err.message, 'bad'); }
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
  const body = Object.entries(fields).map(([k, v]) => k + ': ' + v).join('\n');
  if (!s.web3forms_key) {
    location.href = 'mailto:' + s.email + '?subject=' + encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent(body);
    say(form, L('Nothing is sent yet. Your email app should open: press Send there. No email app? Write to ' + s.email + '.', 'Bado haijatumwa. Programu yako ya barua pepe itafunguka: bonyeza Tuma hapo. Huna programu? Andikia ' + s.email + '.'), 'bad');
    return;
  }
  btn.disabled = true; say(form, L('Sending…', 'Inatuma…'));
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: s.web3forms_key, subject: form.dataset.subject, ...fields }) });
    if (!(await r.json()).success) throw new Error();
    form.reset();
    say(form, L('Received. Thank you, we will be in touch.', 'Tumepokea. Asante, tutawasiliana nawe.'), 'ok');
  } catch {
    say(form, L('That did not send. Please try again, or message us on WhatsApp.', 'Haikutumwa. Jaribu tena, au tutumie ujumbe WhatsApp.'), 'bad');
  }
  btn.disabled = false;
});

/* phone donate bar stays out of the way while the giving strip is on screen */
if ($('#strip')) new IntersectionObserver(([e]) => $('.dock').classList.toggle('away', e.isIntersecting || e.boundingClientRect.top > 0)).observe($('#strip'));

/* ---------- start ---------- */
applyLang();
fetch('data/content.json', { cache: 'no-cache' })
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(d => {
    data = d; render(); giveLabels();
    if (d.settings.whatsapp) $$('[data-wa]').forEach(a => a.href = 'https://wa.me/' + d.settings.whatsapp);
  })
  .catch(() => {});
