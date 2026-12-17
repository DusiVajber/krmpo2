// Jednostavno bojenje C# koda (boje kao u Visual Studiju, tamna tema).
const KLJUCNE = new Set(
  (
    'using namespace public private protected internal partial class static void int double string bool var new return if else for foreach in ' +
    'while try catch throw this null true false get set value override base out ref break continue'
  ).split(' '),
)

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const TOKEN = /(\$?@?"(?:[^"\\\n]|\\.|"")*")|('(?:[^'\\\n]|\\.)')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)|([\s\S])/g

export function oboji(linija: string): string {
  let out = ''
  let m: RegExpExecArray | null
  let prethodna = ''
  const imeProstora = /^\s*(using|namespace)\b/.test(linija)
  TOKEN.lastIndex = 0
  while ((m = TOKEN.exec(linija))) {
    const [t, str, chr, num, id] = m
    if (str || chr) out += `<span class="s">${esc(t)}</span>`
    else if (num) out += `<span class="n">${t}</span>`
    else if (id) {
      const poziv = linija[m.index + id.length] === '('
      if (KLJUCNE.has(id)) out += `<span class="k">${id}</span>`
      else if (poziv && prethodna !== 'new' && prethodna !== 'class') out += `<span class="m">${id}</span>`
      else if (/^[A-Z]/.test(id) && !imeProstora) out += `<span class="t">${id}</span>`
      else out += esc(id)
      prethodna = id
    } else {
      out += esc(t)
      if (!/\s/.test(t)) prethodna = ''
    }
  }
  return out
}
