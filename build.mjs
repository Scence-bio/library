// Writes one page per language from content/texts.json: node build.mjs
// GitHub Pages publishes this branch as it is, so the written pages belong in the commit.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const SITE = 'https://sc-library.biio.dev'
const texts = JSON.parse(readFileSync('content/texts.json', 'utf8'))
const books = JSON.parse(readFileSync('content/books.json', 'utf8'))
/** Shelves without a folder of their own: books chosen from the others, with their full titles. */
const every = new Map(Object.values(books).flat().map((b) => [b[0], b]))
for (const [name, list] of Object.entries(JSON.parse(readFileSync('content/picks.json', 'utf8')))) {
  books[name] = list.filter(([id]) => every.has(id) || console.log(`no longer there: ${name}, ${id}`)).map(([id, title]) => [id, title, every.get(id)[2], '', every.get(id)[4]])
}
/** In the order of texts.json. */
const DEPARTMENTS = ['biology', 'chemistry', 'physics', 'medical-laboratory', 'biotechnology', 'civil-engineering', 'software-engineering']
const SHELVES = [...DEPARTMENTS, 'general']
/** The general library holds every book once, under its subject. The two folders it consists of come first. */
const SUBJECT_OF = { biology: 'بایۆلۆجی', chemistry: 'کیمیا', physics: 'فیزیا', 'medical-laboratory': 'زانستی تاقیگەی پزیشکی', 'civil-engineering': 'ئەندازیاری شارستانی' }
const once = new Map()
for (const name of ['general-1', 'general-2', ...Object.keys(SUBJECT_OF)]) {
  for (const [id, title, lang, subject, kind] of books[name]) if (!once.has(id)) once.set(id, [id, title, lang, subject || SUBJECT_OF[name], kind])
}
books.general = [...once.values()]
const TONGUES = { ckb: 'کوردی', ar: 'العربية', en: 'English', fa: 'فارسی', tr: 'Türkçe' }
const WORDS = {
  'ku-sorani': { search: 'گەڕان', hint: 'ناوی کتێب', subject: 'بابەت', language: 'زمانی کتێب', all: 'هەموو', several: 'چەند زمان', books: 'کتێب', none: 'هیچ کتێبێک نەدۆزرایەوە', drive: 'فۆڵدەرەکە لە Google Drive', source: 'سەرچاوەی ئەم کتێبانە' },
  'ku-badini': { search: 'گەڕیان', hint: 'ناڤێ پرتوکێ', subject: 'بابەت', language: 'زمانێ پرتوکێ', all: 'هەمی', several: 'چەند زمان', books: 'پرتوک', none: 'چ پرتوک نەهاتنە دیتن', drive: 'فۆلدەر ل Google Drive', source: 'ژێدەرێ ڤان پرتوکان' },
  'ku-badini-lat': { search: 'Lêgerîn', hint: 'Navê pirtûkê', subject: 'Babet', language: 'Zimanê pirtûkê', all: 'Hemû', several: 'Çend ziman', books: 'pirtûk', none: 'Tu pirtûk nehat dîtin', drive: 'Peldank li Google Drive', source: 'Çavkaniya van pirtûkan' },
  'ku-hawrami': { search: 'گەڕان', hint: 'ناوی کتێب', subject: 'بابەت', language: 'زمانی کتێب', all: 'هەموو', several: 'چەند زمان', books: 'کتێب', none: 'هیچ کتێبێک نەدۆزرایەوە', drive: 'فۆڵدەرەکە لە Google Drive', source: 'سەرچاوەی ئەم کتێبانە' },
  en: { search: 'Search', hint: 'Title of the book', subject: 'Subject', language: 'Language of the book', all: 'All', several: 'Several languages', books: 'books', none: 'No book found', drive: 'The folder at Google Drive', source: 'Where these books come from' },
  ar: { search: 'بحث', hint: 'عنوان الكتاب', subject: 'الموضوع', language: 'لغة الكتاب', all: 'الكل', several: 'عدة لغات', books: 'كتاب', none: 'لم يُعثر على كتاب', drive: 'المجلد في Google Drive', source: 'مصدر هذه الكتب' },
  fa: { search: 'جستجو', hint: 'نام کتاب', subject: 'موضوع', language: 'زبان کتاب', all: 'همه', several: 'چند زبان', books: 'کتاب', none: 'کتابی پیدا نشد', drive: 'پوشه در Google Drive', source: 'منبع این کتاب‌ها' },
  tr: { search: 'Ara', hint: 'Kitabın adı', subject: 'Konu', language: 'Kitabın dili', all: 'Tümü', several: 'Birden çok dil', books: 'kitap', none: 'Kitap bulunamadı', drive: "Google Drive'daki klasör", source: 'Bu kitapların kaynağı' },
}
/** The folders have Kurdish names. Whoever reads another language gets the subject in it. */
const SUBJECT_LANGS = ['en', 'ar', 'fa', 'tr', 'ku-badini-lat']
const SUBJECTS = {
  'بایۆلۆجی': ['Biology', 'علوم الحياة', 'زیست‌شناسی', 'Biyoloji', 'Biyolojî'],
  'کیمیا': ['Chemistry', 'الكيمياء', 'شیمی', 'Kimya', 'Kîmya'],
  'فیزیا': ['Physics', 'الفيزياء', 'فیزیک', 'Fizik', 'Fîzîk'],
  'زانستی تاقیگەی پزیشکی': ['Medical laboratory science', 'علوم المختبرات الطبية', 'علوم آزمایشگاهی پزشکی', 'Tıbbi laboratuvar bilimi', 'Zanista laboratuwara bijîşkî'],
  'پەرستاری': ['Nursing', 'التمريض', 'پرستاری', 'Hemşirelik', 'Hemşîretî'],
  'دەرمانسازی': ['Pharmacy', 'الصيدلة', 'داروسازی', 'Eczacılık', 'Dermansazî'],
  'بابەتی پزیشکی': ['Medicine', 'الطب', 'پزشکی', 'Tıp', 'Bijîşkî'],
  'ڕێگاکانی توێژینەوە': ['Research methods', 'مناهج البحث', 'روش تحقیق', 'Araştırma yöntemleri', 'Rêbazên lêkolînê'],
  'وەرزشی': ['Sports', 'الرياضة', 'ورزش', 'Spor', 'Werziş'],
  'بیرکاری': ['Mathematics', 'الرياضيات', 'ریاضی', 'Matematik', 'Matematîk'],
  'فێربوونی زمان': ['Language learning', 'تعلم اللغات', 'یادگیری زبان', 'Dil öğrenimi', 'Fêrbûna ziman'],
  'ئاینی': ['Religion', 'الدين', 'دین', 'Din', 'Ol'],
  'هۆنراوە و ئەدەبیات': ['Poetry and literature', 'الشعر والأدب', 'شعر و ادبیات', 'Şiir ve edebiyat', 'Helbest û wêje'],
  'ئابووری': ['Economics', 'الاقتصاد', 'اقتصاد', 'Ekonomi', 'Aborî'],
  'ئەندازیاری شارستانی': ['Civil engineering', 'الهندسة المدنية', 'مهندسی عمران', 'İnşaat mühendisliği', 'Endezyariya sivîl'],
  'ئەندازیاری': ['Engineering', 'الهندسة', 'مهندسی', 'Mühendislik', 'Endezyarî'],
  'تەکنەلۆجیای زانیاری': ['Information technology', 'تكنولوجيا المعلومات', 'فناوری اطلاعات', 'Bilgi teknolojisi', 'Teknolojiya agahiyê'],
  'جوگرافیا': ['Geography', 'الجغرافيا', 'جغرافیا', 'Coğrafya', 'Erdnîgarî'],
  'مێژوو': ['History', 'التاريخ', 'تاریخ', 'Tarih', 'Dîrok'],
  'پەروەردەیی': ['Education', 'التربية', 'آموزش و پرورش', 'Eğitim', 'Perwerde'],
  'ڕۆمان و چیرۆک': ['Novels and stories', 'الروايات والقصص', 'رمان و داستان', 'Roman ve öykü', 'Roman û çîrok'],
  'بابەتی جۆراوجۆری تر': ['Other subjects', 'مواضيع أخرى', 'موضوع‌های دیگر', 'Diğer konular', 'Babetên din'],
  'فریاگوزاری': ['First aid', 'الإسعافات الأولية', 'کمک‌های اولیه', 'İlk yardım', 'Alîkariya yekem'],
  'زاراوەزانی': ['Terminology', 'المصطلحات', 'اصطلاح‌شناسی', 'Terminoloji', 'Termînolojî'],
}
const number = (l, n) => (['en', 'tr', 'kmr-Latn'].includes(l.tag) ? String(n) : String(n).replace(/\d/g, (d) => (l.tag === 'fa' ? '۰۱۲۳۴۵۶۷۸۹' : '٠١٢٣٤٥٦٧٨٩')[d]))
const LANGS = [
  { id: 'ku-sorani', path: '/', tag: 'ckb', search: 'ku', name: 'سۆرانی', dir: 'rtl', theme: 'ڕووناک یان تاریک', choose: 'زمان', skip: 'بڕۆ بۆ ناوەڕۆک', still: 'ڕاگرتنی گۆڕینی وێنەکان', history: 'مێژووی کتێبخانە' },
  { id: 'ku-badini', path: '/badini/', tag: 'kmr-Arab', name: 'بادینی', dir: 'rtl', theme: 'ڕوون یان تاری', choose: 'زمان', skip: 'هەڕە ناڤەڕۆکێ', still: 'ڕاوەستاندنا وێنەیان', history: 'مێژوویا کتێبخانێ' },
  { id: 'ku-badini-lat', path: '/badini-latin/', tag: 'kmr-Latn', search: 'ku-Latn', name: 'Badînî', dir: 'ltr', theme: 'Ronî an tarî', choose: 'Ziman', skip: 'Here naverokê', still: 'Rawestandina wêneyan', history: 'Dîroka kitêbxaneyê' },
  { id: 'ku-hawrami', path: '/hawrami/', tag: 'hac', name: 'هەورامی', dir: 'rtl', theme: 'ڕووناک یان تاریک', choose: 'زوان', skip: 'بچۆ بۆ ناوەڕۆک', still: 'ڕاگرتنی وێنەکان', history: 'مێژووی کتێبخانە' },
  { id: 'en', path: '/en/', tag: 'en', search: 'en', name: 'English', dir: 'ltr', theme: 'Light or dark', choose: 'Language', skip: 'Skip to the content', still: 'Stop the pictures from changing', history: 'Library History' },
  { id: 'ar', path: '/ar/', tag: 'ar', search: 'ar', name: 'العربية', dir: 'rtl', theme: 'فاتح أو داكن', choose: 'اللغة', skip: 'انتقل إلى المحتوى', still: 'إيقاف تبديل الصور', history: 'تاريخ المكتبة' },
  { id: 'fa', path: '/fa/', tag: 'fa', search: 'fa', name: 'فارسی', dir: 'rtl', theme: 'روشن یا تیره', choose: 'زبان', skip: 'رفتن به محتوا', still: 'توقف تغییر تصویرها', history: 'تاریخ کتابخانه' },
  { id: 'tr', path: '/tr/', tag: 'tr', search: 'tr', name: 'Türkçe', dir: 'ltr', theme: 'Açık veya koyu', choose: 'Dil', skip: 'İçeriğe geç', still: 'Resimlerin değişmesini durdur', history: 'Kütüphane Tarihi' },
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
const sizesOf = (n, type) => [720, 1080, 1440].map((w) => `/file/image${n}-${w}.${type} ${w}w`).join(', ')
const photo = (n, sizes, more = 'loading="lazy"') =>
  `<picture><source type="image/avif" srcset="${sizesOf(n, 'avif')}" sizes="${sizes}"><img src="/file/image${n}-720.webp" srcset="${sizesOf(n, 'webp')}" sizes="${sizes}" width="1440" height="960" alt="" ${more}></picture>`
/** A photograph behind the title that waits for its turn; app.js asks for it. */
const later = (n) => `<picture><source type="image/avif" data-srcset="${sizesOf(n, 'avif')}" sizes="100vw"><img data-srcset="${sizesOf(n, 'webp')}" sizes="100vw" alt=""></picture>`
/** Google draws the first page as a JPEG in the size asked for, seven times lighter than its usual PNG. */
const cover = (id, w) => `https://lh3.googleusercontent.com/d/${id}=w${w}-rj-l60`
const ARROW = '<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

/** What stands on every page. path is the part behind the language: '' or 'books/biology/'. */
function frame(l, { path, title, text, data, body }) {
  const t = texts[l.id]
  const url = SITE + l.path + path
  const home = path ? l.path : ''

  return `<!doctype html>
<html lang="${l.tag}" dir="${l.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(text)}">
<link rel="canonical" href="${url}">
${LANGS.filter((x) => x.search).map((x) => `<link rel="alternate" hreflang="${x.search}" href="${SITE}${x.path}${path}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}/${path}">
<link rel="icon" type="image/png" sizes="96x96" href="/icon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(text)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/file/image2.jpg">
<meta property="og:image:width" content="1440">
<meta property="og:image:height" content="960">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2a0b10">
<link rel="preload" href="/fonts/${l.dir === 'rtl' ? 'kufi' : 'geist'}.woff2" as="font" type="font/woff2" crossorigin>
${path ? '<link rel="preconnect" href="https://lh3.googleusercontent.com">\n' : ''}<link rel="stylesheet" href="${STYLE}">
<script>try{const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch{}</script>
<script type="application/ld+json">${JSON.stringify(data)}</script>
</head>
<body>
<a class="skip" href="#main">${esc(l.skip)}</a>
<header class="top${path ? ' solid' : ''}">
<div class="rail"><div class="wrap">
  <b>${esc(t.university)}</b>
  <ul>${LANGS.map((x) => `<li><a href="${x.path}${path}" lang="${x.tag}" dir="${x.dir}"${x === l ? ' aria-current="page"' : ''}>${esc(x.name)}</a></li>`).join('')}</ul>
</div></div>
<div class="bar"><div class="wrap">
  <details class="langs"><summary aria-label="${esc(l.choose)}: ${esc(l.name)}">${esc(l.name)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
    <ul>${LANGS.map((x) => `<li><a href="${x.path}${path}" lang="${x.tag}" dir="${x.dir}"${x === l ? ' aria-current="page"' : ''}>${esc(x.name)}</a></li>`).join('')}</ul>
  </details>
  <nav class="side start"><a href="${home}#departments">${esc(t.departments.title)}</a><a href="${home}#introduction">${esc(t.intro.title)}</a></nav>
  <a class="crest" href="${l.path}" aria-label="${esc(t.title)}"><img src="/file/uor-logo.webp" width="173" height="176" alt=""></a>
  <nav class="side end"><a href="${home}#history">${esc(l.history)}</a><a href="${home}#about">${esc(t.about.title)}</a></nav>
  <button type="button" class="theme" aria-label="${esc(l.theme)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/><path class="sun" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg></button>
</div></div>
</header>
<main id="main">
${body}</main>
<footer><div class="wrap"><p>${esc(t.title)}، ${esc(t.university)}</p><p>${esc(t.rights)} <span id="year">2026</span></p><p id="visits" hidden>${esc(t.visits)}: <b></b></p></div>
<div class="maker"><a href="https://biio.dev" target="_blank" rel="noopener" title="biio.dev"><svg viewBox="0 0 64 64" width="24" height="24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="bracket" d="M25 17 12.5 32 25 47M39 17 51.5 32 39 47" stroke-width="5.5"/><path stroke="currentColor" stroke-width="4.6" d="M27.5 21.5C41 29 23 35 36.5 42.5"/><path stroke="currentColor" stroke-width="4.6" opacity=".5" d="M36.5 21.5C23 29 41 35 27.5 42.5"/></svg><b dir="ltr">Bio<span>Dev</span></b></a><a href="https://wa.me/9647704692000" target="_blank" rel="noopener" dir="ltr">0770 469 2000</a></div></footer>
<script src="${SCRIPT}" defer></script>
<script data-goatcounter="https://mahmodfaqe.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
`.replace(`${esc(t.title)}، `, l.dir === 'ltr' ? `${esc(t.title)}, ` : `${esc(t.title)}، `)
}

function homePage(l) {
  const t = texts[l.id]
  const data = {
    '@context': 'https://schema.org', '@type': 'Library', name: t.title, url: SITE + l.path, description: t.lead, image: `${SITE}/file/image2.jpg`, logo: `${SITE}/icon.png`,
    parentOrganization: { '@type': 'CollegeOrUniversity', name: t.university },
  }
  const body = `<section class="first">
  <div class="stage">
    <div class="photos-behind" aria-hidden="true">${photo(2, '100vw', 'class="on" fetchpriority="high"')}${[3, 4, 1].map(later).join('')}</div>
    <div class="wrap words">
      <h1><small>${esc(t.welcome)}</small> ${esc(t.title)}</h1>
      <p class="of">${esc(t.university)}</p>
      <p>${esc(t.lead)}</p>
    </div>
    <button type="button" class="still" aria-label="${esc(l.still)}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pause" d="M9 7v10M15 7v10"/><path class="play" d="M9 6.5v11l8.5-5.5z"/></svg></button>
  </div>
  <div class="band"><div class="wrap">
    <h2>${esc(t.main.title)}</h2>
    <p>${esc(t.main.text)}</p>
    <a class="door" href="${l.path}books/general/">${esc(t.main.enter)}${ARROW}</a>
  </div></div>
</section>
<section class="wrap" id="departments">
<h2>${esc(t.departments.title)}</h2>
<ul class="shelves">
${t.departments.list.map(([name, about], i) => `<li><a href="${l.path}books/${DEPARTMENTS[i]}/"><b>${esc(name)}</b><span>${esc(about)}</span><em>${esc(t.departments.enter)}${ARROW}</em></a></li>`).join('\n')}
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
`
  return frame(l, { path: '', title: `${t.title} | ${t.university}`, text: t.lead, data, body })
}

/** One shelf: all books of a department or of a general library, with their covers from Google Drive. */
function shelfPage(l, name) {
  const t = texts[l.id]
  const w = WORDS[l.id]
  const list = books[name]
  const at = DEPARTMENTS.indexOf(name)
  const [title, about, drive] = at >= 0 ? t.departments.list[at] : [t.main.name, t.main.text, '']
  const subjects = [...new Set(list.map((b) => b[3]).filter(Boolean))]
  const langs = [...new Set(list.map((b) => b[2]))]
  const said = (subject) => (SUBJECTS[subject] ?? [])[SUBJECT_LANGS.indexOf(l.id)] ?? subject
  const body = `<section class="wrap shelf">
<h1>${esc(title)}</h1>
<p class="lead">${esc(about)}</p>
<div class="find" data-none="${esc(w.none)}">
  <label class="q"><span>${esc(w.search)}</span><input type="search" id="q" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="${esc(w.hint)}"></label>
${subjects.length ? `  <label><span>${esc(w.subject)}</span><select id="subject"><option value="">${esc(w.all)}</option>${subjects.map((x, i) => `<option value="${i}">${esc(said(x))}</option>`).join('')}</select></label>\n` : ''}${langs.length > 1 ? `  <label><span>${esc(w.language)}</span><select id="tongue"><option value="">${esc(w.all)}</option>${langs.map((x) => `<option value="${x}">${esc(x === 'mul' ? w.several : TONGUES[x])}</option>`).join('')}</select></label>\n` : ''}</div>
<p class="sum"><span id="sum" role="status"><b>${number(l, list.length)}</b> ${esc(w.books)}</span>${drive ? `<a href="${drive}" ${out}>${esc(name === 'civil-engineering' ? w.source : w.drive)}</a>` : at < 0 ? `<span class="folders">Google Drive: ${t.main.folders.map((to, i) => `<a href="${to}" ${out}>${number(l, i + 1)}</a>`).join(' ')}</span>` : ''}</p>
<ul class="books" id="books">
${list.map(([id, n, tongue, subject, kind], i) => `<li data-l="${tongue}"${subject ? ` data-s="${subjects.indexOf(subject)}"` : ''}><a href="https://drive.google.com/file/d/${id}/view" ${out}>${kind ? `<i dir="auto">${esc(n || title)}</i>` : `<img src="${cover(id, 320)}" srcset="${cover(id, 200)} 200w, ${cover(id, 320)} 320w, ${cover(id, 480)} 480w" sizes="(max-width: 480px) 34vw, 160px" alt="" ${i < 6 ? 'fetchpriority="high"' : 'loading="lazy" fetchpriority="low"'} decoding="async" referrerpolicy="no-referrer">`}<span dir="auto">${esc(n || title)}</span></a></li>`).join('\n')}
</ul>
</section>
`
  const data = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url: `${SITE}${l.path}books/${name}/`, description: about, numberOfItems: list.length, isPartOf: { '@type': 'Library', name: t.title, url: SITE + l.path } }
  return frame(l, { path: `books/${name}/`, title: `${title} | ${t.title}`, text: about, data, body })
}

for (const l of LANGS) {
  mkdirSync(`.${l.path}`, { recursive: true })
  writeFileSync(`.${l.path}index.html`, homePage(l))
  for (const name of SHELVES) {
    mkdirSync(`.${l.path}books/${name}`, { recursive: true })
    writeFileSync(`.${l.path}books/${name}/index.html`, shelfPage(l, name))
  }
}
// There were two general libraries for a few hours on 31 December 2026.
for (const l of LANGS) for (const old of ['general-1', 'general-2']) {
  const to = `${l.path}books/general/`
  mkdirSync(`.${l.path}books/${old}`, { recursive: true })
  writeFileSync(`.${l.path}books/${old}/index.html`, `<!doctype html>\n<html lang="${l.tag}">\n<meta charset="utf-8">\n<title>${esc(texts[l.id].main.name)}</title>\n<link rel="canonical" href="${SITE}${to}">\n<meta http-equiv="refresh" content="0; url=${to}">\n<a href="${to}">${esc(texts[l.id].main.name)}</a>\n</html>\n`)
}
// GitHub Pages shows this file for every address that does not exist.
writeFileSync('404.html', homePage(LANGS[0]).replace('<title>', '<meta name="robots" content="noindex">\n<title>'))
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${LANGS.flatMap((l) => ['', ...SHELVES.map((name) => `books/${name}/`)].map((path) => `  <url><loc>${SITE}${l.path}${path}</loc></url>`)).join('\n')}
</urlset>
`)
console.log(`${LANGS.length * (1 + SHELVES.length)} pages, ${new Set(Object.values(books).flat().map((b) => b[0])).size} books`)
