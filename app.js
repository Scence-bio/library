const root = document.documentElement
const $ = (q) => document.querySelector(q)
const western = ['en', 'tr', 'kmr-Latn'].includes(root.lang)
const DIGITS = root.lang === 'fa' ? '۰۱۲۳۴۵۶۷۸۹' : '٠١٢٣٤٥٦٧٨٩'
const digits = (n) => (western ? String(n) : String(n).replace(/\d/g, (d) => DIGITS[d]))

$('#year').textContent = digits(new Date().getFullYear())

$('.theme').addEventListener('click', () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  root.dataset.theme = dark ? 'light' : 'dark'
  try {
    localStorage.setItem('theme', root.dataset.theme)
  } catch {
    // the choice then lasts as long as the page
  }
})

const langs = $('.langs')
document.addEventListener('click', (e) => {
  if (!langs.contains(e.target)) langs.open = false
})
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !langs.open) return
  langs.open = false
  langs.querySelector('summary').focus()
})

const header = $('.top')
const onScroll = () => header.classList.toggle('low', scrollY > 40)
const still = $('.still')
addEventListener('scroll', onScroll, { passive: true })
onScroll()

if (still) {
  // The photographs behind the title change every seven seconds, unless somebody wants them still.
  const photos = [...document.querySelectorAll('.photos-behind img')]
  let shown = 0
  let timer = 0
  function next() {
    const to = photos[(shown + 1) % photos.length]
    for (const waiting of to.parentElement.querySelectorAll('[data-srcset]')) {
      waiting.srcset = waiting.dataset.srcset
      delete waiting.dataset.srcset
    }
    to.decode().then(
      () => {
        photos[shown].classList.remove('on')
        to.classList.add('on')
        shown = photos.indexOf(to)
      },
      () => {},
    )
  }
  function rest(on) {
    clearInterval(timer)
    if (!on) timer = setInterval(() => document.hidden || next(), 7000)
    still.setAttribute('aria-pressed', on)
  }
  still.addEventListener('click', () => rest(still.getAttribute('aria-pressed') !== 'true'))
  // On a slow or costly connection the first photograph is enough, until somebody asks for the others.
  const line = navigator.connection
  rest(matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(line?.saveData) || /2g|3g/.test(line?.effectiveType ?? ''))
}

// Search and choice on the page of a shelf.
const books = $('#books')
if (books) {
  // One spelling for the letters that keyboards write differently, and one kind of digits.
  const fold = (s) =>
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u0640\u200b-\u200f]/g, '')
      .replace(/[كڪ]/g, 'ک')
      .replace(/[يىیێئ]/g, 'ی')
      .replace(/[ةەه]/g, 'ه')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/[ۆۊؤ]/g, 'و')
      .replace(/ڕ/g, 'ر')
      .replace(/ڵ/g, 'ل')
      .replace(/[٠-٩۰-۹]/g, (d) => d.charCodeAt(0) & 15)
      .replace(/ı/g, 'i')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
  const all = [...books.children].map((li) => ({ li, text: fold(li.querySelector('span').textContent), lang: li.dataset.l, subject: li.dataset.s }))
  const q = $('#q')
  const tongue = $('#tongue')
  const subject = $('#subject')
  const sum = $('#sum')
  const word = sum.lastChild.data
  const show = () => {
    const asked = fold(q.value).split(' ').filter(Boolean)
    let n = 0
    for (const b of all) {
      const on = asked.every((w) => b.text.includes(w)) && (!tongue?.value || b.lang === tongue.value) && (!subject?.value || b.subject === subject.value)
      b.li.hidden = !on
      if (on) n++
    }
    if (n) sum.replaceChildren(Object.assign(document.createElement('b'), { textContent: digits(n) }), word)
    else sum.textContent = $('.find').dataset.none
  }
  for (const field of [q, tongue, subject]) field?.addEventListener('input', show)
  // The browser fills the fields again when somebody comes back.
  addEventListener('pageshow', show)
  // Google counts the pictures a site asks for, so they are asked for without its name (referrerpolicy). If one
  // fails all the same, Drive has a second address for it, and after that the title stands in its place.
  const gone = (img) => {
    const id = img.src.match(/\/d\/([\w-]+)=/)?.[1]
    if (id) {
      img.removeAttribute('srcset')
      img.src = `https://drive.google.com/thumbnail?id=${id}&sz=w320`
      return
    }
    const title = img.nextElementSibling
    img.replaceWith(Object.assign(document.createElement('i'), { textContent: title.textContent, dir: 'auto' }))
  }
  books.addEventListener('error', (e) => gone(e.target), true)
  for (const img of books.querySelectorAll('img')) if (img.complete && img.src && !img.naturalWidth && img.currentSrc) gone(img)
}

// The counter keeps an answer for four hours. A first day that changes every five minutes, always long before
// the site existed, brings a new one.
const first = new Date(Date.UTC(2000, 0, 1 + (Math.floor(Date.now() / 3e5) % 5000))).toISOString().slice(0, 10)
fetch(`https://mahmodfaqe.goatcounter.com/counter/TOTAL.json?start=${first}`)
  .then((r) => r.json())
  .then(({ count }) => {
    const n = String(count).replace(/\D/g, '')
    if (!n) return
    $('#visits b').textContent = digits(n)
    $('#visits').hidden = false
  })
  .catch(() => {})
