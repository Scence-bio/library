// Reads the names of the books from the public folders: node books.mjs, then node build.mjs.
// Run it after books were added, renamed or taken away. The books and their covers stay at Google Drive.
import { writeFileSync } from 'node:fs'

const FOLDERS = {
  'general-1': '12PipzBzMVgfr1tFSy-4bplnVMnNHTy4d',
  'general-2': '1KkvwcZdKCZzV7gjExlnOdl1JnCELHCkC',
  biology: '1daH4QdXeR7IglIiKeTNzjozlrqaRMXiN',
  chemistry: '18Bng-T1WJS7s_WQVKWqsCTFfsdFMFAqh',
  physics: '1BrvmaZTBXwCzPWpp-lFqAxOFXX-NBByW',
  'medical-laboratory': '1tR1dwkEy9M4yM3CBiwajDRQ4-lCtp13i',
}
const CIVIL = 'https://bio.site/civil.engineer'

const plain = (s) => s.replace(/<[^>]*>/g, '').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
const D = '0-9٠-٩۰-۹'
const tidy = (s) =>
  plain(s)
    .normalize('NFKC')
    .replace(/\.(pdf|docx?|pptx?|epub)\s*$/i, '')
    .replace(new RegExp(`^\\s*[${D}]{1,3}\\s*[-–_.)]+\\s*`), '')
    .replace(new RegExp(`\\s*[-–]\\s*[٠-٩۰-۹]{1,3}\\s*$`), '')
    .replace(/_+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–.]+|[\s\-–.،,]+$/g, '')
/** What the folders of the languages are called there, in several spellings. */
const language = (name) =>
  /-.*-/.test(name) ? 'mul' : /english/i.test(name) ? 'en' : /t.rk.e/i.test(name) ? 'tr' : /فارس/.test(name) ? 'fa' : /کورد|كورد/.test(name) ? 'ckb' : 'ar'
const byLetters = (name) => (/[A-Za-z]{3}/.test(name) ? 'en' : /[ەێۆڕڵڤژپچگ]/.test(name) ? 'ckb' : 'ar')

async function text(url) {
  for (let i = 1; ; i++) {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } }).catch(() => null)
    if (r?.ok) return r.text()
    if (i === 4) throw new Error(`no answer from ${url}`)
    await new Promise((go) => setTimeout(go, i * 2000))
  }
}

async function walk(id, path = []) {
  const page = await text(`https://drive.google.com/embeddedfolderview?id=${id}#list`)
  const entries = [...page.matchAll(/<div class="flip-entry" id="entry-([^"]+)".*?<a href="([^"]+)".*?<div class="flip-entry-title">(.*?)<\/div>/gs)]
  if (!entries.length) throw new Error(`empty folder ${path.join('/')}`)
  const out = []
  for (const [, entry, href, name] of entries) {
    if (href.includes('/folders/')) out.push(...(await walk(entry, [...path, plain(name).trim()])))
    else out.push({ id: entry, name: /\p{L}/u.test(tidy(name)) ? tidy(name) : '', order: parseInt(plain(name).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10) || 9999, lang: language(path.at(-1)), ...(path.length > 1 ? { subject: tidy(path[0]) } : {}) })
  }
  return out
}

const shelves = {}
await Promise.all(Object.entries(FOLDERS).map(async ([name, id]) => {
  shelves[name] = await walk(id)
}))
const civil = await text(CIVIL)
shelves['civil-engineering'] = [...civil.matchAll(/href="https:\/\/drive\.google\.com\/file\/d\/([\w-]+)[^"]*"[^>]*><img[^>]*?alt="([^"]*) thumbnail"/g)]
  .map(([, id, name], order) => ({ id, name: tidy(name), order, lang: byLetters(name) }))
  .filter((b, i, all) => all.findIndex((x) => x.id === b.id) === i)
if (!shelves['civil-engineering'].length) throw new Error('no books on the page of civil engineering')

/** 'cover', 'plain' for a book without a picture of its first page, or 'closed' when visitors cannot open it. */
async function state(id) {
  for (let i = 1; i < 4; i++) {
    try {
      const picture = await fetch(`https://lh3.googleusercontent.com/d/${id}=w32`)
      const isPicture = picture.ok && picture.headers.get('content-type')?.startsWith('image/')
      await picture.arrayBuffer()
      if (isPicture) return 'cover'
      const view = await fetch(`https://drive.google.com/file/d/${id}/view`, { headers: { 'user-agent': 'Mozilla/5.0' } })
      await view.arrayBuffer()
      if (view.status < 429) return view.ok && !view.url.includes('accounts.google.com') ? 'plain' : 'closed'
    } catch {
      // once more
    }
    await new Promise((go) => setTimeout(go, i * 3000))
  }
  throw new Error(`no answer about ${id}`)
}
const states = new Map()
const waiting = [...new Set(Object.values(shelves).flat().map((b) => b.id))]
await Promise.all(Array.from({ length: 12 }, async () => {
  for (let id = waiting.pop(); id; id = waiting.pop()) states.set(id, await state(id))
}))
for (const [name, list] of Object.entries(shelves)) {
  for (const b of list) if (states.get(b.id) === 'closed') console.log('closed:', name, b.name, b.id)
  shelves[name] = list.filter((b) => states.get(b.id) !== 'closed')
}

const RANK = ['ckb', 'ar', 'en', 'fa', 'tr', 'mul']
const line = ({ id, name, lang, subject }) => JSON.stringify([id, name, lang, subject ?? '', ...(states.get(id) === 'plain' ? ['plain'] : [])])
const order = [...Object.keys(FOLDERS), 'civil-engineering']
writeFileSync('content/books.json', `{\n${order.map((k) => {
  const subjects = [...new Set(shelves[k].map((b) => b.subject))]
  const list = shelves[k].sort((a, b) => subjects.indexOf(a.subject) - subjects.indexOf(b.subject) || RANK.indexOf(a.lang) - RANK.indexOf(b.lang) || a.order - b.order)
  return `${JSON.stringify(k)}: [\n${list.map(line).join(',\n')}\n]`
}).join(',\n')}\n}\n`)
console.log([...states.values()].filter((x) => x === 'plain').length, 'without a cover')
console.log(Object.fromEntries(order.map((k) => [k, shelves[k].length])))
