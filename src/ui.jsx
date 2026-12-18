import { createContext, useContext } from 'react'
import { ArrowRight, Copy, Download, Printer } from 'lucide-react'
import { download } from './store.js'
export const Context = createContext(null)
export const useApp = () => useContext(Context)
export function Heading({ title, desc, eyebrow }) {
  return (
    <header className="heading">
      {eyebrow && <small>{eyebrow}</small>}
      <h1>{title}</h1>
      {desc && <p>{desc}</p>}
    </header>
  )
}
export function Card({ children, className = '' }) {
  return <section className={'card ' + className}>{children}</section>
}
export function Link({ to, children, secondary = false }) {
  return (
    <a className={secondary ? 'btn soft' : 'btn'} href={'#' + to}>
      {children}
      <ArrowRight size={17} />
    </a>
  )
}
export function Field({ name, value, onChange, options, area = false, ...attrs }) {
  const Tag = options ? 'select' : area ? 'textarea' : 'input'
  return (
    <label className="field">
      {name}
      <Tag value={value} onChange={(e) => onChange(e.target.value)} {...attrs}>
        {options?.map((o) => (
          <option key={Array.isArray(o) ? o[0] : o} value={Array.isArray(o) ? o[0] : o}>
            {Array.isArray(o) ? o[1] : o}
          </option>
        ))}
      </Tag>
    </label>
  )
}
export function Tools({ name, text, print = true }) {
  const { notify } = useApp()
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      notify('已复制到剪贴板')
    } catch (err) {
      console.warn('剪贴板不可用', err.name)
      const node = document.createElement('textarea')
      node.value = text
      document.body.append(node)
      node.select()
      try {
        notify(document.execCommand('copy') ? '已复制到剪贴板' : '请使用导出保存')
      } finally {
        node.remove()
      }
    }
  }
  return (
    <div className="row tools">
      <button onClick={copy}>
        <Copy />
        复制
      </button>
      <button onClick={() => download(name, text)}>
        <Download />
        导出{name}
      </button>
      {print && (
        <button onClick={() => window.print()}>
          <Printer />
          打印
        </button>
      )}
    </div>
  )
}
export function Radar({ labels, values }) {
  const xy = (i, r) => [
    170 + Math.sin((2 * Math.PI * i) / labels.length) * r,
    125 - Math.cos((2 * Math.PI * i) / labels.length) * r,
  ]
  const path = (arr) => arr.map((v, i) => xy(i, v).join(',')).join(' ')
  return (
    <figure>
      <svg role="img" aria-label={labels.map((l, i) => l + values[i]).join('，')} viewBox="0 0 340 260">
        {[1, 0.75, 0.5, 0.25].map((t) => (
          <polygon key={t} points={path(labels.map(() => t * 86))} fill="#eff8f4" stroke="#b9d9cc" />
        ))}
        {labels.map((l, i) => {
          let [x, y] = xy(i, 86),
            [a, b] = xy(i, 112)
          return (
            <g key={l}>
              <line x1={170} y1={125} x2={x} y2={y} stroke="#c0ddcf" />
              <text x={a} y={b} fontSize={13} fill="#1d4640" textAnchor="middle">
                {l}
                <tspan x={a} dy="16" fill="#00775b" fontWeight="600">
                  {values[i]}
                </tspan>
              </text>
            </g>
          )
        })}
        <polygon
          className="shape"
          fill="#648a7045"
          stroke="#356651"
          strokeWidth="2.5"
          points={path(values.map((n) => n * 0.86))}
        />
      </svg>
    </figure>
  )
}
export function List({ items }) {
  return (
    <ul>
      {items.map((a, i) => (
        <li key={i}>{a}</li>
      ))}
    </ul>
  )
}
export const stamp = (t) => new Date(t).toLocaleString('zh-CN', { hour12: false })
