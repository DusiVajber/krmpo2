import './style.css'
import { oboji } from './boje'
import { fajlovi, GRUPE, tekstFajla, tekstZadatka, ZADACI, zaWindows, type Fajl, type Izbor, type Zadatak } from './zadaci'

const procitaj = <T>(k: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(k) || 'null') as T | null
  } catch {
    return null
  }
}
const sacuvaj = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* bez čuvanja */
  }
}

function izborZa(z: Zadatak): Izbor {
  const s = procitaj<Partial<Izbor>>('kontzad-' + z.z) ?? {}
  const izbor = { ...z.pocetno }
  for (const g of GRUPE) if (s[g.g] && g.opcije.some(([v]) => v === s[g.g])) izbor[g.g] = s[g.g]!
  return izbor
}

let aktivan = ZADACI.find((z) => z.z === procitaj<string>('kontzad-tab')) ?? ZADACI[0]
const aktivanFajl: Record<string, string> = {}

async function kopiraj(t: string, dugme: HTMLButtonElement) {
  const tekst = zaWindows(t)
  try {
    await navigator.clipboard.writeText(tekst)
  } catch {
    const a = document.createElement('textarea')
    a.value = tekst
    a.style.position = 'fixed'
    a.style.opacity = '0'
    document.body.appendChild(a)
    a.select()
    document.execCommand('copy')
    a.remove()
  }
  const natpis = dugme.querySelector('.natpis') ?? dugme
  const staro = natpis.textContent
  natpis.textContent = 'Kopirano ✓'
  dugme.classList.add('ok')
  window.setTimeout(() => {
    natpis.textContent = staro
    dugme.classList.remove('ok')
  }, 1400)
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = '') => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (html) e.innerHTML = html
  return e
}

function prikazFajla(f: Fajl): HTMLElement {
  const pre = el('pre', 'kod-telo')
  const code = el('code')
  let n = 0
  const red = (html: string, cls = '') => {
    n++
    const r = el('div', 'red' + (cls ? ' ' + cls : ''))
    r.innerHTML = `<span class="br">${n}</span><span class="tx">${html || ' '}</span>`
    code.appendChild(r)
  }
  for (const d of f.dizajner) red(d.replace(/&/g, '&amp;').replace(/</g, '&lt;'), 'dz')
  if (f.dizajner.length) red('', 'dz-kraj')
  for (const l of f.kod.split('\n')) red(oboji(l))
  pre.appendChild(code)
  return pre
}

function render() {
  const app = document.getElementById('app')!
  app.innerHTML = ''

  const top = el('header', 'top')
  top.innerHTML = `<div class="brand"><h1>Zadaci</h1><p>Windows Forms · klasa, unos, čuvanje u fajl i grafikon</p></div>`
  const sve = el('button', 'btn ghost', '<span class="natpis">Kopiraj sva 3 zadatka</span>') as HTMLButtonElement
  sve.type = 'button'
  sve.title = 'Sva tri zadatka, svaki sa izabranim kontrolama'
  sve.onclick = () => kopiraj(ZADACI.map((z) => `${z.naslov.toUpperCase()}\n\n${tekstZadatka(fajlovi(z, izborZa(z)))}`).join('\n\n\n'), sve)
  top.appendChild(sve)
  app.appendChild(top)

  const nav = el('nav', 'zadaci')
  nav.setAttribute('aria-label', 'Zadaci')
  for (const z of ZADACI) {
    const b = el('button', z === aktivan ? 'on' : '', `<b>${z.naslov}</b><span>${z.podnaslov}</span>`) as HTMLButtonElement
    b.type = 'button'
    b.setAttribute('aria-pressed', String(z === aktivan))
    b.onclick = () => {
      aktivan = z
      sacuvaj('kontzad-tab', z.z)
      render()
    }
    nav.appendChild(b)
  }
  app.appendChild(nav)

  const izbor = izborZa(aktivan)
  const fs = fajlovi(aktivan, izbor)
  const ime = fs.some((f) => f.ime === aktivanFajl[aktivan.z]) ? aktivanFajl[aktivan.z] : fs[fs.length > 1 ? 1 : 0].ime
  const fajl = fs.find((f) => f.ime === ime)!

  const radni = el('main', 'radni')
  const strana = el('aside', 'strana')
  for (const g of GRUPE) {
    const grupa = el('div', 'grupa')
    grupa.appendChild(el('span', 'oznaka', g.naziv))
    const seg = el('div', 'seg')
    seg.setAttribute('role', 'radiogroup')
    seg.setAttribute('aria-label', g.naziv)
    for (const [v, naziv] of g.opcije) {
      const b = el('button', izbor[g.g] === v ? 'on' : '', naziv) as HTMLButtonElement
      b.type = 'button'
      b.setAttribute('role', 'radio')
      b.setAttribute('aria-checked', String(izbor[g.g] === v))
      b.onclick = () => {
        sacuvaj('kontzad-' + aktivan.z, { ...izbor, [g.g]: v })
        render()
      }
      seg.appendChild(b)
    }
    grupa.appendChild(seg)
    strana.appendChild(grupa)
  }

  const ceo = el(
    'button',
    'btn primary veliko',
    `<span class="natpis">Kopiraj ceo zadatak</span><small>${fs.map((f) => f.ime).join(' · ')}</small>`,
  ) as HTMLButtonElement
  ceo.type = 'button'
  ceo.onclick = () => kopiraj(tekstZadatka(fs), ceo)
  strana.appendChild(ceo)

  const lista = el('ul', 'lista')
  for (const f of fs) {
    const li = el('li', f.ime === ime ? 'on' : '')
    const otvori = el('button', 'otvori', `<b>${f.ime}</b><span>${f.dizajner.length ? f.dizajner.length + ' podešavanja u dizajneru' : 'bez podešavanja'}</span>`) as HTMLButtonElement
    otvori.type = 'button'
    otvori.onclick = () => {
      aktivanFajl[aktivan.z] = f.ime
      render()
    }
    const kop = el('button', 'mini', '<span class="natpis">Kopiraj</span>') as HTMLButtonElement
    kop.type = 'button'
    kop.setAttribute('aria-label', `Kopiraj ${f.ime}`)
    kop.onclick = () => kopiraj(tekstFajla(f), kop)
    li.append(otvori, kop)
    lista.appendChild(li)
  }
  strana.appendChild(lista)
  radni.appendChild(strana)

  const kodSek = el('section', 'kod')
  kodSek.setAttribute('aria-label', 'Kod')
  const glava = el('div', 'kod-glava')
  const tabovi = el('div', 'kod-tabovi')
  for (const f of fs) {
    const t = el('button', f.ime === ime ? 'on' : '', f.ime) as HTMLButtonElement
    t.type = 'button'
    t.onclick = () => {
      aktivanFajl[aktivan.z] = f.ime
      render()
    }
    tabovi.appendChild(t)
  }
  const kf = el('button', 'btn small', '<span class="natpis">Kopiraj fajl</span>') as HTMLButtonElement
  kf.type = 'button'
  kf.onclick = () => kopiraj(tekstFajla(fajl), kf)
  glava.append(tabovi, kf)
  kodSek.append(glava, prikazFajla(fajl))
  radni.appendChild(kodSek)
  app.appendChild(radni)
}

render()
