// Writes one page per language from content/texts.json: node build.mjs
// GitHub Pages publishes this branch as it is, so the written pages belong in the commit.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const SITE = 'https://sc-library.biio.dev'
const texts = JSON.parse(readFileSync('content/texts.json', 'utf8'))
const LANGS = [
  { id: 'ku-sorani', path: '/', tag: 'ckb', search: 'ku', name: 'سۆرانی', dir: 'rtl', theme: 'ڕووناک یان تاریک', choose: 'زمان', skip: 'بڕۆ بۆ ناوەڕۆک', still: 'ڕاگرتنی گۆڕینی وێنەکان' },
  { id: 'ku-badini', path: '/badini/', tag: 'kmr-Arab', name: 'بادینی', dir: 'rtl', theme: 'ڕوون یان تاری', choose: 'زمان', skip: 'هەڕە ناڤەڕۆکێ', still: 'ڕاوەستاندنا وێنەیان' },
  { id: 'ku-badini-lat', path: '/badini-latin/', tag: 'kmr-Latn', search: 'ku-Latn', name: 'Badînî', dir: 'ltr', theme: 'Ronî an tarî', choose: 'Ziman', skip: 'Here naverokê', still: 'Rawestandina wêneyan' },
  { id: 'ku-hawrami', path: '/hawrami/', tag: 'hac', name: 'هەورامی', dir: 'rtl', theme: 'ڕووناک یان تاریک', choose: 'زوان', skip: 'بچۆ بۆ ناوەڕۆک', still: 'ڕاگرتنی وێنەکان' },
  { id: 'en', path: '/en/', tag: 'en', search: 'en', name: 'English', dir: 'ltr', theme: 'Light or dark', choose: 'Language', skip: 'Skip to the content', still: 'Stop the pictures from changing' },
  { id: 'ar', path: '/ar/', tag: 'ar', search: 'ar', name: 'العربية', dir: 'rtl', theme: 'فاتح أو داكن', choose: 'اللغة', skip: 'انتقل إلى المحتوى', still: 'إيقاف تبديل الصور' },
  { id: 'fa', path: '/fa/', tag: 'fa', search: 'fa', name: 'فارسی', dir: 'rtl', theme: 'روشن یا تیره', choose: 'زبان', skip: 'رفتن به محتوا', still: 'توقف تغییر تصویرها' },
  { id: 'tr', path: '/tr/', tag: 'tr', search: 'tr', name: 'Türkçe', dir: 'ltr', theme: 'Açık veya koyu', choose: 'Dil', skip: 'İçeriğe geç', still: 'Resimlerin değişmesini durdur' },
]
const CONTACT = [
  ['Telegram', 'https://t.me/mahmod_faqe'],
  ['Facebook', 'https://www.facebook.com/Mahmod.Faqe'],
  ['WhatsApp', 'https://wa.me/9647704692000'],
  ['Snapchat', 'https://snapchat.com/add/mahmod.faqe'],
  ['TikTok', 'https://www.tiktok.com/@mahmod.faqe'],
  ['0750 708 7901', 'tel:+9647507087901'],
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const stamp = (file) => `/${file}?v=${createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8)}`
const STYLE = stamp('style.css')
const SCRIPT = stamp('app.js')
const p = (list) => list.map((x) => `<p>${esc(x)}</p>`).join('\n')
const out = 'target="_blank" rel="noopener"'
const photo = (n, sizes, more = 'loading="lazy"') =>
  `<img src="/file/image${n}-s.webp" srcset="/file/image${n}-s.webp 720w, /file/image${n}.webp 1440w" sizes="${sizes}" width="1440" height="960" alt="" ${more}>`
const ARROW = '<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

function page(l) {
  const t = texts[l.id]
  const title = `${t.title} | ${t.university}`
  const url = SITE + l.path
  const data = {
    '@context': 'https://schema.org', '@type': 'Library', name: t.title, url, description: t.lead, image: `${SITE}/file/image2.jpg`, logo: `${SITE}/icon.png`,
    parentOrganization: { '@type': 'CollegeOrUniversity', name: t.university },
  }
  return `<!doctype html>
<html lang="${l.tag}" dir="${l.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(t.lead)}">
<link rel="canonical" href="${url}">
${LANGS.filter((x) => x.search).map((x) => `<link rel="alternate" hreflang="${x.search}" href="${SITE}${x.path}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<link rel="icon" type="image/png" sizes="96x96" href="/icon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(t.lead)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/file/image2.jpg">
<meta property="og:image:width" content="1440">
<meta property="og:image:height" content="960">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2a0b10">
<link rel="preload" href="/fonts/${l.dir === 'rtl' ? 'kufi' : 'geist'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${STYLE}">
<script>try{const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch{}</script>
<script type="application/ld+json">${JSON.stringify(data)}</script>
</head>
<body>
<a class="skip" href="#main">${esc(l.skip)}</a>
<header class="top">
<div class="rail"><div class="wrap">
  <b>${esc(t.university)}</b>
  <ul>${LANGS.map((x) => `<li><a href="${x.path}" lang="${x.tag}" dir="${x.dir}"${x === l ? ' aria-current="page"' : ''}>${esc(x.name)}</a></li>`).join('')}</ul>
</div></div>
<div class="bar"><div class="wrap">
  <details class="langs"><summary aria-label="${esc(l.choose)}: ${esc(l.name)}">${esc(l.name)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
    <ul>${LANGS.map((x) => `<li><a href="${x.path}" lang="${x.tag}" dir="${x.dir}"${x === l ? ' aria-current="page"' : ''}>${esc(x.name)}</a></li>`).join('')}</ul>
  </details>
  <nav class="side start"><a href="#departments">${esc(t.departments.title)}</a><a href="#introduction">${esc(t.intro.title)}</a></nav>
  <a class="crest" href="${l.path}" aria-label="${esc(t.title)}"><img src="/file/uor-logo.webp" width="173" height="176" alt=""></a>
  <nav class="side end"><a href="#history">${esc(t.history.title)}</a><a href="#about">${esc(t.about.title)}</a></nav>
  <button type="button" class="theme" aria-label="${esc(l.theme)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/><path class="sun" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg></button>
</div></div>
</header>
<main id="main">
<section class="first">
  <div class="stage">
    <div class="photos-behind" aria-hidden="true">${[2, 3, 4, 1].map((n, i) => (i ? `<img data-src="/file/image${n}.webp" alt="">` : `<img class="on" src="/file/image${n}.webp" srcset="/file/image${n}-s.webp 720w, /file/image${n}.webp 1440w" sizes="100vw" alt="" fetchpriority="high">`)).join('')}</div>
    <div class="wrap words">
      <h1><small>${esc(t.welcome)}</small> ${esc(t.title)}</h1>
      <p class="of">${esc(t.university)}</p>
      <p>${esc(t.lead)}</p>
    </div>
    <button type="button" class="still" aria-label="${esc(l.still)}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pause" d="M9 7v10M15 7v10"/><path class="play" d="M9 6.5v11l8.5-5.5z"/></svg></button>
  </div>
  <div class="band"><div class="wrap">
    <h2>${esc(t.main.title)}</h2>
${t.main.links.map(([text, to], i) => `    <a class="door${i ? ' second' : ''}" href="${to}" ${out}>${esc(text)}${ARROW}</a>`).join('\n')}
  </div></div>
</section>
<section class="wrap" id="departments">
<h2>${esc(t.departments.title)}</h2>
<ul class="shelves">
${t.departments.list.map(([name, about, to]) => `<li><a href="${to}" ${out}><b>${esc(name)}</b><span>${esc(about)}</span><em>${esc(t.departments.enter)}${ARROW}</em></a></li>`).join('\n')}
</ul>
</section>
<section class="wrap pair" id="introduction">
<div class="prose"><h2>${esc(t.intro.title)}</h2>
${p(t.intro.text)}</div>
${photo(3, '(min-width: 900px) 440px, 100vw')}
</section>
<section class="wrap two">
<div><h2>${esc(t.goalsTitle)}</h2>
<ul class="goals">
${t.goals.map(([a, link, b]) => `<li>${esc(a)}${link ? ` <a href="https://qr.biio.dev/" ${out}>${esc(link)}</a>${b ? ` ${esc(b)}` : ''}` : ''}</li>`).join('\n')}
</ul></div>
<div id="team"><h2>${esc(t.peopleTitle)}</h2>
<ul class="people">
${t.people.map(([name, role], i) => `<li><b>${esc(name)}</b><span>${esc(role)}</span>${i === 2 ? `<nav class="contact" aria-label="${esc(name)}">${CONTACT.map(([n, to]) => `<a href="${to}" dir="ltr"${to.startsWith('http') ? ` ${out}` : ''}>${n}</a>`).join('')}</nav>` : ''}</li>`).join('\n')}
</ul></div>
</section>
<section class="wrap" id="history">
<div class="photos">${photo(1, '(min-width: 760px) 540px, 100vw')}${photo(4, '(min-width: 760px) 540px, 100vw')}</div>
<div class="prose"><h2>${esc(t.history.title)}</h2>
${p(t.history.text)}</div>
</section>
<section class="about"><div class="wrap two" id="about">
<div><h2>${esc(t.about.title)}</h2><p>${esc(t.about.text)}</p><p>${esc(t.about.note)}</p></div>
<div><h2>${esc(t.about.goalTitle)}</h2><p class="goal">${esc(t.about.goal)}</p></div>
</div></section>
</main>
<footer><div class="wrap"><p>${esc(t.title)}، ${esc(t.university)}</p><p>${esc(t.rights)} <span id="year">2026</span></p><p id="visits" hidden>${esc(t.visits)}: <b></b></p></div>
<div class="maker"><a href="https://biio.dev" target="_blank" rel="noopener" title="biio.dev"><svg viewBox="0 0 64 64" width="24" height="24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="bracket" d="M25 17 12.5 32 25 47M39 17 51.5 32 39 47" stroke-width="5.5"/><path stroke="currentColor" stroke-width="4.6" d="M27.5 21.5C41 29 23 35 36.5 42.5"/><path stroke="currentColor" stroke-width="4.6" opacity=".5" d="M36.5 21.5C23 29 41 35 27.5 42.5"/></svg><b dir="ltr">Bio<span>Dev</span></b></a><a href="tel:+9647704692000" dir="ltr">0770 469 2000</a></div></footer>
<script src="${SCRIPT}" defer></script>
<script data-goatcounter="https://mahmodfaqe.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
`.replace(`${esc(t.title)}، `, l.dir === 'ltr' ? `${esc(t.title)}, ` : `${esc(t.title)}، `)
}

for (const l of LANGS) {
  if (l.path !== '/') mkdirSync(`.${l.path}`, { recursive: true })
  writeFileSync(`.${l.path}index.html`, page(l))
}
// GitHub Pages shows this file for every address that does not exist.
writeFileSync('404.html', page(LANGS[0]).replace('<title>', '<meta name="robots" content="noindex">\n<title>'))
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${LANGS.map((l) => `  <url><loc>${SITE}${l.path}</loc></url>`).join('\n')}
</urlset>
`)
console.log(`${LANGS.length} pages`)
