import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState } from 'react'
import {
  CircleUserRound,
  House,
  Feather,
  Radio,
  ClipboardCheck,
  Menu,
  X,
  History,
  BookOpen,
  ShieldCheck,
  Compass,
  Layers,
  MapPin,
} from 'lucide-react'
import { fresh, parse, key } from './store'
import { score } from './profile'
import { Context } from './ui'
import { Home } from './Landscape'
import { Mark, BrandLoader, SuccessMotion, ErrorMotion, useRoutes } from './motion'
import { Research, Data, Cases } from './pages'
import { Models, Quiz, Guide } from './assessment'
import { Studio, Risk } from './studio'
import { Live } from './live'
import './base.css'
import './style.css'
import './ink.css'
const nav = {
  home: ['平台首页', House, Home],
  types: ['修辞模型', Layers, Models],
  test: ['智能测评', ClipboardCheck, Quiz],
  write: ['话术生成', Feather, Studio],
  risk: ['风险诊断', ShieldCheck, Risk],
  live: ['直播实训', Radio, Live],
  cases: ['乡村案例', MapPin, Cases],
  research: ['研究成果', BookOpen, Research],
  guide: ['行为指南', Compass, Guide],
  data: ['我的记录', CircleUserRound, Data],
}
function route() {
  const page = location.hash.slice(1)
  return Object.hasOwn(nav, page) ? page : 'home'
}
let storageError = false
function boot() {
  try {
    const raw = localStorage.getItem(key)
    return raw ? parse(raw) : fresh()
  } catch (err) {
    console.error('本地记录读取失败', err.name)
    storageError = true
    return fresh()
  }
}
function App() {
  const [page, go] = useState(route),
    [s, set] = useState(boot),
    [message, say] = useState(''),
    [warning, warn] = useState(storageError)
  const timer = useRef(),
    dialog = useRef()
  function notify(t) {
    say(t)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => say(''), 3400)
  }
  useRoutes(
    page,
    () => go(route()),
    () => {
      dialog.current?.close()
      say('')
    },
  )
  useEffect(() => () => clearTimeout(timer.current), [])
  const order = ['home', 'test', 'write', 'live', 'data']
  const active = order.indexOf(page)
  function store(v) {
    set(v)
    try {
      if (!storageError) localStorage.setItem(key, JSON.stringify(v))
    } catch (e) {
      console.warn('未能持久保存', e.name)
      warn(true)
    }
  }
  function patch(delta) {
    store({ ...s, ...delta })
  }
  function replace(next) {
    try {
      if (!next) localStorage.removeItem(key)
      else localStorage.setItem(key, JSON.stringify(next))
      storageError = false
      warn(false)
      set(next || fresh())
      notify(next ? '已恢复备份' : '已清除本机记录')
    } catch (e) {
      notify('存储不可用，请先导出备份')
    }
  }
  const Screen = nav[page][2]
  function link(k, short = '') {
    const [label, Icon] = nav[k]
    return (
      <a
        key={k}
        aria-current={page === k ? 'page' : undefined}
        href={'#' + k}
        onClick={() => dialog.current.close()}
      >
        <Icon />
        {short || label}
      </a>
    )
  }
  return (
    <Context.Provider value={{ state: s, patch, replace, score: score(s.answers), notify }}>
      <BrandLoader />
      <header className="top">
        <div className="wrap bar">
          <a className="brand" href="#home">
            <Mark />
            <div>
              乡音智播<small>XIANGYIN AI</small>
            </div>{' '}
          </a>
          <nav>
            {Object.keys(nav)
              .slice(0, 8)
              .map((k) => link(k))}
          </nav>
          <div className="row">
            <a className="round" href="#data" aria-label="我的记录">
              <CircleUserRound />
            </a>
            <button aria-label="全部功能" className="round" onClick={() => dialog.current.showModal()}>
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <dialog className="menu" aria-label="全部功能" ref={dialog}>
        <div className="between">
          <h2>全部功能</h2>
          <button aria-label="关闭菜单" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </div>
        <nav>{Object.keys(nav).map((k) => link(k))}</nav>
      </dialog>
      <main key={page} className={'wrap page-' + page}>
        {warning && (
          <a className="warn" href="#data">
            本地记录读取或保存失败，请导出备份后检查存储。
          </a>
        )}
        <Screen key={page} />
      </main>
      <footer>
        地方官员直播语言修辞智能辅助系统
        <br />
        陕西师范大学　乡村振兴研究项目
      </footer>
      <nav aria-label="快捷导航" className="bottom" style={{ '--slot': Math.max(0, active) }}>
        {active >= 0 && <i aria-hidden="true" />}
        {[
          ['home', '首页'],
          ['test', '测评'],
          ['write', '创作'],
          ['live', '实训'],
          ['data', '我的'],
        ].map(([k, v]) => link(k, v))}
      </nav>
      {message && (
        <div role="status" className="notice">
          {/失败|无法|未配置|不可用|过长|请填写/.test(message) ? <ErrorMotion /> : <SuccessMotion />}
          {message}
        </div>
      )}
    </Context.Provider>
  )
}
createRoot(document.getElementById('root')).render(<App />)
