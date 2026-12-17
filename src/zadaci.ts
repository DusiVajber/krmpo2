import data from './data.json'

type Kod = Record<string, Record<string, Record<string, number>>>
const kod = data.kod as Kod
const tekst = data.tekst as string[]

export type Grupa = 'p' | 'd' | 'r'
export type Izbor = Record<Grupa, string>

export const GRUPE: { g: Grupa; naziv: string; opcije: [string, string][] }[] = [
  { g: 'p', naziv: 'Prikaz', opcije: [['listbox', 'ListBox'], ['grid', 'DataGridView'], ['listview', 'ListView']] },
  { g: 'd', naziv: 'Datum', opcije: [['month', 'MonthCalendar'], ['picker', 'DateTimePicker'], ['masked', 'MaskedTextBox']] },
  { g: 'r', naziv: 'Forme', opcije: [['panel', 'Panel'], ['tab', 'TabControl'], ['menu', 'MenuStrip']] },
]

export type Zadatak = { z: string; klasa: string; naslov: string; podnaslov: string; stavke: string[]; pocetno: Izbor }

export const ZADACI: Zadatak[] = [
  {
    z: 'knjige',
    klasa: 'Knjiga',
    naslov: 'Knjige',
    podnaslov: 'ListaKnjiga',
    stavke: ['Nolit', 'Laguna', 'Prosveta', 'Vulkan'],
    pocetno: { p: 'listview', d: 'masked', r: 'menu' },
  },
  {
    z: 'kosarkasi',
    klasa: 'Kosarkas',
    naslov: 'Košarkaši',
    podnaslov: 'ListaKosarkasa',
    stavke: ['bek', 'krilo', 'centar', 'plejmejker'],
    pocetno: { p: 'grid', d: 'picker', r: 'tab' },
  },
  {
    z: 'automobili',
    klasa: 'Automobil',
    naslov: 'Automobili',
    podnaslov: 'ListaAutomobila',
    stavke: ['BMW', 'Zastava', 'Fiat', 'Mercedes'],
    pocetno: { p: 'listbox', d: 'month', r: 'panel' },
  },
]

export type Fajl = { ime: string; dizajner: string[]; kod: string }

const kljuc = (i: Izbor) => `${i.p}-${i.d}-${i.r}`

/** Šta mora da se podesi u dizajneru da bi ovaj kod radio — samo svojstva, bez imena dugmadi. */
export function dizajner(z: Zadatak, kod: string): string[] {
  const d: string[] = []
  if (kod.includes('listBox1.SelectedIndices')) d.push('listBox1 -> SelectionMode MultiExtended')
  if (kod.includes('listView1')) {
    const red = kod.match(/string\[\] red = \{(.*)\};/)
    const kolone = red ? [...red[1].matchAll(/\b[a-z]\.([A-Z]\w*)/g)].map((m) => m[1]) : []
    d.push('listView1 -> View Details', 'listView1 -> FullRowSelect true', `listView1 -> Edit Columns -> dodavanje: ${kolone.join(', ')}`)
  }
  if (kod.includes('dataGridView1')) d.push('dataGridView1 -> SelectionMode FullRowSelect', 'dataGridView1 -> ReadOnly true')
  if (kod.includes('monthCalendar1')) d.push('monthCalendar1 -> MaxSelectionCount 1')
  if (kod.includes('dateTimePicker1')) d.push('dateTimePicker1 -> Format Short')
  if (kod.includes('maskedTextBox1')) d.push('maskedTextBox1 -> Mask 00/00/0000')
  if (kod.includes('comboBox1')) d.push(`comboBox1 -> Items: ${z.stavke.join(', ')}`)
  if (kod.includes('numericUpDown1')) d.push('numericUpDown1 -> Minimum 1')
  if (kod.includes('chart1')) d.push('chart1 -> Series -> IsValueShownAsLabel true')
  return d
}

export function fajlovi(z: Zadatak, izbor: Izbor): Fajl[] {
  return Object.entries(kod[z.z][kljuc(izbor)]).map(([ime, i]) => {
    const k = tekst[i].replace(/\r\n/g, '\n').replace(/\n+$/, '')
    return { ime, dizajner: dizajner(z, k), kod: k }
  })
}

/** Tekst jednog fajla tačno onako kako se kopira: podešavanja za dizajner pa kod. */
export const tekstFajla = (f: Fajl) => (f.dizajner.length ? f.dizajner.join('\n') + '\n\n' : '') + f.kod + '\n'

/** Ceo zadatak: ime fajla kao običan tekst, pa njegov sadržaj. */
export const tekstZadatka = (fs: Fajl[]) => fs.map((f) => `${f.ime}\n\n${tekstFajla(f)}`).join('\n\n')

export const zaWindows = (s: string) => s.replace(/\r?\n/g, '\r\n')
