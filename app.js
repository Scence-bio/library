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
addEventListener('scroll', onScroll, { passive: true })
onScroll()

// The photographs behind the title change every seven seconds, unless somebody wants them still.
const photos = [...document.querySelectorAll('.photos-behind img')]
const still = $('.still')
let shown = 0
let timer = 0
function next() {
  const to = photos[(shown + 1) % photos.length]
  if (to.dataset.src) {
    to.src = to.dataset.src
    delete to.dataset.src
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
rest(matchMedia('(prefers-reduced-motion: reduce)').matches)

// The counter keeps an answer for four hours. A first day that changes every hour brings a new one.
const first = new Date(Date.UTC(2000, 0, 1 + (Math.floor(Date.now() / 36e5) % 5000))).toISOString().slice(0, 10)
fetch(`https://mahmodfaqe.goatcounter.com/counter/TOTAL.json?start=${first}`)
  .then((r) => r.json())
  .then(({ count }) => {
    const n = String(count).replace(/\D/g, '')
    if (!n) return
    $('#visits b').textContent = digits(n)
    $('#visits').hidden = false
  })
  .catch(() => {})
