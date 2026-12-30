// Builds dist/index.html from src/template.html and content/*.json.
// A mistake in the content stops the build, so the version already online stays online.
import fs from 'fs';
const read = n => { try { return JSON.parse(fs.readFileSync(`content/${n}.json`, 'utf8')); } catch (e) { throw Error(`content/${n}.json: ${e.message}`); } };
const C = Object.fromEntries(['settings', 'page', 'promotions', 'packages', 'workshops', 'addons', 'details'].map(n => [n, read(n)]));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// *text* is italic, **text** is bold
const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
const plain = s => String(s ?? '').replace(/\*/g, '');
const list = (o, k = 'items') => o?.[k] ?? [];
const img = src => {
  if (!src) throw Error('An image is missing in the content.');
  if (/^https?:/.test(src)) return esc(src);
  const p = '/' + src.replace(/^\/+/, '');
  if (!fs.existsSync('.' + decodeURI(p))) throw Error(`Image not found: ${p}`);
  return esc(p);
};
const pos = p => p ? ` style="object-position:${esc(p)}"` : '';
const { settings: S, page: P } = C;

const html = {
  description: P.seo.description ? `\n<meta name="description" content="${esc(P.seo.description)}">` : '',
  email_js: JSON.stringify(S.email).replace(/</g, '\\u003c'),
  analytics: '',
  promotions: list(C.promotions).filter(p => p.enabled).map(p => `<aside class="promo" aria-label="Current offer" data-start="${esc(p.start)}" data-end="${esc(p.end)}" hidden><div class="wrap"><b>${fmt(p.title)}</b>${p.text ? `<span>${fmt(p.text)}</span>` : ''}${p.button_text ? `<a href="#${esc(p.button_link || 'enquire')}">${esc(p.button_text)}</a>` : ''}</div></aside>`).join('\n'),
  stay_photos: list(P.stay, 'photos').slice(0, 3).map((f, i) => `<figure class="lux-${'abc'[i]}"><img src="${img(f.image)}" alt="${esc(f.alt)}" loading="lazy"><figcaption>${fmt(f.caption)}</figcaption></figure>`).join('\n  '),
  hosts: list(P.hosts).map(h => `\n  <div><h3>${fmt(h.title)}</h3><p>${fmt(h.text)}</p></div>`).join(''),
  workshops: list(C.workshops).map((w, i) => `<article class="ch fade ${i % 2 ? 'flip' : ''}"><div class="media${w.image2 ? ' duo' : ''}"><img class="ph" src="${img(w.image)}" alt="" loading="lazy">${w.image2 ? `<img class="ph" src="${img(w.image2)}" alt="${esc(w.image2_alt)}" loading="lazy">` : ''}</div><div><p class="no">${fmt(w.place)}</p><h3>${fmt(w.title)}</h3><p class="lead">${fmt(w.text)}</p></div></article>`).join('')
    + `<div class="wide fade"><div class="frame"><img src="${img(P.lantern.image)}" alt="Hoi An Ancient Town at night, lantern boats beneath the bridge" style="object-position:50% 78%" loading="lazy"><div class="cap"><p class="kicker">${fmt(P.lantern.kicker)}</p><h3 style="font-size:clamp(28px,3.2vw,44px);margin:6px 0 12px">${fmt(P.lantern.title)}</h3><p class="lead">${fmt(P.lantern.text)}</p></div></div></div>`,
  addons: list(C.addons).map(a => `\n  <article><img class="ph" src="${img(a.image)}" alt="${esc(a.image_alt)}" loading="lazy"${pos(a.image_position)}>\n   <h3>${fmt(a.title)}</h3>\n   <p>${fmt(a.text)}</p>\n   <p class="addon"><b>${fmt(a.price)}</b>${a.duration ? ` · ${fmt(a.duration)}` : ''}</p></article>`).join(''),
  packages: list(C.packages).map((p, i) => `<div class="pk fade ${i % 2 ? 'dark' : ''}"><div class="pk-media"><img class="ph" src="${img(p.image)}" alt="" loading="lazy">${p.tag ? `<span class="pk-tag">${fmt(p.tag)}</span>` : ''}</div><div class="pk-body"><h3>${fmt(p.name)}</h3><p class="rec">${fmt(p.audience)}</p><p class="sub">${fmt(p.duration_stay)}</p><p class="desc">${fmt(p.description)}</p><ul class="pk-hi">${list(p, 'highlights').map(x => `<li>${fmt(x)}</li>`).join('')}</ul><div class="price"><b>From, per person</b><span>${fmt(p.price)}</span></div><div class="pk-ctas"><a class="btn pk-cta" href="#enquire" data-pk="${esc(plain(p.name))}">Request this journey</a><a class="pk-link" href="#plan-${i}">See the itinerary</a></div></div></div>`).join(''),
  plans: list(C.packages).map((p, i) => `<div class="plan fade ${i % 2 ? 'dark' : ''}" id="plan-${i}"><div class="plan-head"><div><p class="kicker">${fmt(p.name)} · ${fmt(p.duration_stay)} · from ${fmt(p.price)}</p><h3>${fmt(p.itinerary_title)}</h3></div><p class="lead">${fmt(p.itinerary_intro)}</p></div><p class="swipe">Swipe through the days</p><div class="pl" style="--n:${list(p, 'days').length || 1}">${list(p, 'days').map(d => `<div class="pd"><p class="pd-n">${fmt(d.day)}</p><h4>${fmt(d.title)}</h4><p class="pd-place">${fmt(d.place)}</p>${list(d, 'activities').map(a => `<p><b>${fmt(a.time)}</b>${fmt(a.text)}</p>`).join('')}</div>`).join('')}</div>${p.itinerary_note ? `<p class="pl-foot">${fmt(p.itinerary_note)}</p>` : ''}</div>`).join(''),
  package_options: [...list(C.packages).map(p => plain(p.name)), 'Not sure yet'].map(n => `<option>${esc(n)}</option>`).join(''),
  months: list(P.enquiry, 'months').map(m => `<option>${esc(m)}</option>`).join(''),
  details: list(C.details, 'columns').map(c => {
    const l = [...(c.lines ?? [])];
    // Add-on prices come from content/addons.json, so a price is typed once
    if (c.show_addon_prices) l.splice(1, 0, ...list(C.addons).map(a => `${plain(a.short_name || a.title)} · ${a.price}`));
    return `<div class="fade"><h3>${fmt(c.title)}</h3><ul>${l.map(x => `<li>${fmt(x)}</li>`).join('')}</ul></div>`;
  }).join(''),
};
if (S.ga_id) {
  const id = S.ga_id.trim();
  if (!/^G-[A-Z0-9]+$/.test(id)) throw Error(`The Google Analytics ID should look like G-XXXXXXXXXX, not "${id}".`);
  html.analytics = `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');</script>\n`;
}
P.hero.image_mobile ||= P.hero.image;

const out = fs.readFileSync('src/template.html', 'utf8').replace(/\{\{([\w.]+)\}\}/g, (_, path) => {
  const [root, ...rest] = path.split('.');
  if (root === 'html') { if (!(rest[0] in html)) throw Error(`Unknown block ${path}`); return html[rest[0]]; }
  const v = rest.reduce((o, k) => o?.[k], C[root]);
  if (v === undefined || v === null) throw Error(`Missing content: ${path}`);
  if (/^image/.test(rest.at(-1))) return img(v);
  return root === 'settings' || rest[0] === 'seo' ? esc(v) : fmt(v);
});
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');
fs.writeFileSync('dist/index.html', out);
fs.cpSync('img', 'dist/img', { recursive: true });
for (const f of ['favicon.ico', 'favicon.png', 'apple-touch-icon.png']) fs.copyFileSync(f, `dist/${f}`);
console.log('Built dist/index.html');
