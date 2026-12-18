import { village, styles, questions } from './profile.js'
import { rounds, review } from './training.js'
export const key = 'xiangyin-v2'
export function fresh() {
  return {
    version: 2,
    model: 'report',
    answers: {},
    index: 0,
    form: { ...village },
    parts: [],
    origin: '',
    draft: '',
    edited: '',
    log: [],
    sessions: [],
    feedback: [],
    current: null,
  }
}
/** @typedef {ReturnType<typeof fresh>} AppState */
function assert(ok) {
  if (!ok) throw Error('数据格式或版本不兼容，未覆盖本地记录')
}
function str(t, max = 16000) {
  assert(typeof t === 'string' && t.length <= max)
  return t
}
function list(a, max, fn) {
  assert(Array.isArray(a) && a.length <= max)
  return a.map(fn)
}
function form(o) {
  const f = { ...village }
  for (const k of Object.keys(f)) f[k] = str(o[k], 600)
  assert(
    ['农产品助销', '特色产业推介', '乡村文旅推广'].includes(f.scene) &&
      ['1', '3', '5', '10', '15'].includes(f.duration) &&
      [f.main, f.sub].every((t) => !t || styles.includes(t)),
  )
  return f
}
function parts(a) {
  assert(a.length === 10 || !a.length)
  return list(a, 10, (x) => str(x, 1500))
}
function integer(n, max) {
  assert(Number.isInteger(n) && n >= 0 && n <= max)
  return n
}
function session(o) {
  const f = form(o.form),
    level = integer(o.level, 2),
    bank = rounds(f, level)
  return {
    form: f,
    level,
    time: integer(o.time, 1e14),
    elapsed: integer(o.elapsed, 1e9),
    script: str(o.script, 50000),
    rows: list(o.rows, bank.length, (row, i) => review(str(row.line, 600), bank[i], f.main)),
    waiting: Boolean(o.waiting),
  }
}
export function parse(raw) {
  const data = JSON.parse(raw),
    s = fresh()
  assert([1, 2].includes(data?.version) && data.answers && typeof data.answers === 'object')
  for (const [id, value] of Object.entries(data.answers)) {
    assert(questions.some((q) => q.id === id) && styles.includes(value))
    s.answers[id] = value
  }
  if (data.version === 1) return s
  if (styles.includes(data.model)) s.model = data.model
  s.index = integer(data.index, 15)
  s.form = form(data.form)
  s.parts = parts(data.parts)
  s.origin = str(data.origin, 50)
  s.draft = str(data.draft)
  s.edited = str(data.edited, 50000)
  s.log = list(data.log, 12, (x) => ({
    form: form(x.form),
    parts: parts(x.parts),
    origin: str(x.origin, 50),
    time: integer(x.time, 1e14),
  }))
  s.sessions = list(data.sessions, 12, session)
  assert(s.sessions.every((a) => a.rows.length === rounds(a.form, a.level).length))
  s.feedback = list(data.feedback, 20, (x) => ({ text: str(x.text, 600), time: integer(x.time, 1e14) }))
  if (data.current) {
    s.current = session(data.current)
    assert(
      s.current.rows.length < rounds(s.current.form, s.current.level).length &&
        (!s.current.waiting || s.current.rows.length > 0),
    )
  }
  return s
}
export function download(name, text, json = false) {
  const url = URL.createObjectURL(
    new Blob([text], { type: json ? 'application/json' : 'text/plain;charset=utf-8' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = '乡音智播-' + name + (json ? '.json' : '.txt')
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
