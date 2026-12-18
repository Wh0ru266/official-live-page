import { SkeletonLoader, AIThinkingOrb, InlineLoader, NumberMotion, reduced } from './motion'
import { useState, useEffect, useRef } from 'react'
import { WandSparkles, RefreshCw, Pause, Play, X, MonitorPlay } from 'lucide-react'
import { Card, Heading, Tools, Link, Field, List, useApp, stamp } from './ui'
import { styles, models, village } from './profile'
import { analyze, checklist } from './risk'
import { providers, headings, spoken, documentText, request } from './writer'
const options = styles.map((k) => [k, models[k].title])
export function Prompter({ text }) {
  const dialog = useRef(),
    box = useRef()
  const [size, setSize] = useState(32),
    [speed, setSpeed] = useState(35),
    [running, run] = useState(false)
  useEffect(() => {
    if (!running) return
    let prev = performance.now(),
      pos = box.current.scrollTop,
      id
    function tick(now) {
      const b = box.current
      if (!b) return
      pos += (Math.min(100, now - prev) * speed) / 1000
      b.scrollTop = pos
      prev = now
      if (b.scrollHeight - b.clientHeight <= pos) run(false)
      else id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [speed, running])
  return (
    <>
      <button
        disabled={!text}
        onClick={() => {
          dialog.current.showModal()
          box.current.scrollTop = 0
        }}
      >
        <MonitorPlay />
        提词模式
      </button>
      <dialog ref={dialog} aria-label="智能提词" onClose={() => run(false)}>
        <div className="tele">
          <div className="between">
            <b>智能提词</b>
            <button aria-label="退出提词" onClick={() => dialog.current.close()}>
              <X />
            </button>
          </div>
          <div
            className="scroll"
            ref={box}
            onPointerDown={() => run(false)}
            onWheel={() => run(false)}
            style={{ fontSize: size }}
          >
            {text}
          </div>
          <div className="row">
            <label>
              字号 {size}
              <input
                type="range"
                min="20"
                max="68"
                value={size}
                onChange={(e) => setSize(+e.target.value)}
              />
            </label>
            <label>
              速度 {speed}
              <input
                type="range"
                min="10"
                max="110"
                value={speed}
                onChange={(e) => setSpeed(+e.target.value)}
              />
            </label>
            <button
              onClick={() => {
                const b = box.current
                if (b.scrollTop >= b.scrollHeight - b.clientHeight - 1) b.scrollTop = 0
                run(!running)
              }}
            >
              {running ? (
                <>
                  <Pause />
                  暂停
                </>
              ) : (
                <>
                  <Play />
                  播放
                </>
              )}
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
export function Studio() {
  const { state: s, patch, score, notify } = useApp()
  const [mode, choose] = useState('local'),
    [size, length] = useState('标准'),
    [busy, wait] = useState(false)
  const mounted = useRef(true),
    abort = useRef(),
    panel = useRef()
  const [stream, append] = useState(''),
    [rev, refresh] = useState({})
  useEffect(
    () => () => {
      mounted.current = false
      abort.current?.abort()
    },
    [],
  )
  const revisions = useRef(Array(10).fill(0)),
    dest = useRef()
  const f = s.form,
    parts = s.parts
  function field(k, label, select, area = false) {
    return (
      <Field
        key={k}
        name={label}
        value={f[k]}
        required={k === 'name'}
        options={select}
        area={area}
        maxLength={area ? 550 : 100}
        onChange={(v) => {
          let data = { ...f, [k]: v }
          if (k === 'main' && data.sub === (v || score.primary || 'knowledge')) data.sub = ''
          patch({ form: data })
        }}
      />
    )
  }
  function save(items, source, form = f) {
    const draft = spoken(items)
    if (items.some((x) => x.length > 1500) || draft.length > 16000)
      return notify('文稿过长，请精简后再保存')
    patch({
      parts: items,
      origin: source,
      draft,
      edited: '',
      log: [
        {
          time: Date.now(),
          form: { ...form, name: form.name || '未命名' },
          parts: items,
          origin: source,
        },
        ...s.log,
      ].slice(0, 12),
    })
  }
  async function generate(index = -1) {
    if (!f.name.trim()) return notify('请填写产品名称')
    const current = { ...f, main: f.main || score.primary || 'knowledge' }
    if (mode === 'remote' && !import.meta.env.VITE_PROXY_URL) {
      choose('local')
      return notify('未配置在线服务，已切回本地规则，请重新生成')
    }
    if (mode === 'remote' && !confirm('仅将本次填写的资料发送至已配置的模型服务，确认不含敏感信息？'))
      return
    const ctl = new AbortController()
    abort.current = ctl
    wait(true)
    append('')
    if (mode === 'remote')
      requestAnimationFrame(() => panel.current?.scrollIntoView({ block: 'center' }))
    try {
      let v = index < 0 ? 0 : ++revisions.current[index]
      const all = await providers[mode].generate(current, v, size, {
        signal: ctl.signal,
        onText: append,
      })
      if (!mounted.current || ctl.signal.aborted) return
      refresh((old) => ({ ...old, [index]: (old[index] || 0) + 1 }))
      const items = index < 0 ? all : parts.map((p, i) => (i === index ? all[i] : p))
      save(
        items,
        index < 0 ? providers[mode].label : '分段编辑（' + providers[mode].label + '）',
        current,
      )
      notify('已存入本地历史，并同步口播稿到风险诊断')
      if (index < 0)
        setTimeout(
          () => dest.current?.scrollIntoView({ behavior: reduced() ? 'instant' : 'smooth' }),
          80,
        )
    } catch (e) {
      if (!mounted.current) return
      if (ctl.signal.aborted) return notify('已取消，原稿未改动')
      notify('生成失败，' + e.message)
      choose('local')
    } finally {
      wait(false)
    }
  }
  return (
    <>
      <Heading title="话术生成" desc="填入可以核实的材料，再按场景和表达风格编排口播。" />
      <div className="split work">
        <Card>
          <h2>直播资料</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              generate()
            }}
          >
            <fieldset disabled={busy}>
              <div className="fields">
                {field('name', '农产品或项目名称')}
                {field('location', '地区')}
                {field('culture', '地域文化')}
                {field('role', '讲解身份')}
                {field('scene', '直播场景', ['农产品助销', '特色产业推介', '乡村文旅推广'])}
                {field(
                  'duration',
                  '计划时长',
                  ['1', '3', '5', '10', '15'].map((x) => [x, x + ' 分钟']),
                )}
              </div>
              {field('features', '产品特点', null, true)}
              <details>
                <summary>受众、可核验资料与风格选择</summary>
                {field('audience', '目标受众')}

                {field('facts', '可核验信息（检测、认证、价格、规格及来源）', null, true)}
                <div className="fields">
                  {field('main', '主修辞类型', [
                    ['', score.primary ? models[score.primary].title : '知识分享型（创作默认）'],
                    ...options,
                  ])}
                  {field('sub', '辅助修辞类型', [
                    ['', '不混合'],
                    ...options.filter(([k]) => k !== (f.main || score.primary || 'knowledge')),
                  ])}
                </div>
                {field('extra', '补充要求（规则模式作编导备注）', null, true)}
              </details>
              <div className="fields">
                <Field
                  name="生成方式"
                  value={mode}
                  options={Object.keys(providers).map((k) => [k, providers[k].label])}
                  onChange={choose}
                />
                <Field name="篇幅" value={size} options={['精简', '标准', '扩写']} onChange={length} />
              </div>
              <p className="hint">
                {mode === 'remote'
                  ? import.meta.env.VITE_PROXY_URL
                    ? '需连接服务端代理，资料经确认后发送。'
                    : '当前未配置在线服务，请使用本地规则。'
                  : '本地模板编排，时长含展示与互动。未提供的资质和数字不会自动补写。'}
              </p>
              <button className="btn wide" disabled={busy}>
                {busy ? <InlineLoader /> : <WandSparkles />}
                {busy ? '正在生成…' : '一键生成话术'}
              </button>
            </fieldset>
            {busy && (
              <div className="loadingPanel" ref={panel}>
                <div className="between">
                  <div className="row">
                    {mode === 'remote' && <AIThinkingOrb />}
                    <span role="status">
                      {mode === 'remote' ? (stream ? '正在接收文稿' : '等待模型响应') : '本地规则编排'}
                    </span>
                  </div>
                  <button type="button" onClick={() => abort.current?.abort()}>
                    取消生成
                  </button>
                </div>
                {stream ? (
                  <p
                    ref={(el) => {
                      if (el) el.scrollTop = el.scrollHeight
                    }}
                  >
                    {stream}
                  </p>
                ) : (
                  <SkeletonLoader />
                )}
              </div>
            )}
          </form>
        </Card>
        <div ref={dest}>
          <Card>
            <div className="between">
              <h2>我的文稿</h2>
              <small>{s.origin || '尚未生成'}</small>
            </div>
            {!parts.length ? (
              <p className="empty">填写资料后，在这里逐段编辑话术、审核风险或打开提词器。</p>
            ) : (
              <>
                <div className="row">
                  <Link to="risk">进入风险诊断</Link>
                  <Link to="live" secondary>
                    模拟直播
                  </Link>
                  <Prompter text={s.edited || s.draft} />
                </div>
                {spoken(parts) !== s.draft && (
                  <p className="warn">
                    当前提词与实训使用单独送审的文稿。点击“保存文稿”可切回下方口播稿。
                  </p>
                )}
                <p className="hint">
                  前八段用于口播，后两段只供备播。修改原稿会重置诊断修改稿。
                  {s.edited ? '提词与实训已采用修改稿。' : ''}
                </p>
                {parts.map((item, i) => (
                  <div
                    key={i + '-' + (rev[i] || 0) + '-' + (rev[-1] || 0)}
                    style={{ '--order': i }}
                    className="segment"
                  >
                    <div className="between">
                      <b>
                        {i + 1}. {headings[i]}
                      </b>
                      <button className="plain" disabled={busy} onClick={() => generate(i)}>
                        <RefreshCw />
                        换一版
                      </button>
                    </div>
                    <textarea
                      aria-label={headings[i]}
                      disabled={busy}
                      rows={Math.min(8, Math.ceil(item.length / 22) + 1)}
                      maxLength={1500}
                      value={item}
                      onChange={(e) => {
                        const a = [...parts]
                        a[i] = e.target.value
                        patch({ parts: a, draft: spoken(a), edited: '' })
                      }}
                    />
                  </div>
                ))}
                <div className="row">
                  <button
                    onClick={() => {
                      save(parts, s.origin)
                      notify('已保存')
                    }}
                  >
                    保存文稿
                  </button>
                  <Tools name="文稿" text={documentText(parts)} print={false} />
                </div>
              </>
            )}
          </Card>
          <Card>
            <h2>文稿历史</h2>
            {!s.log.length && <p>生成后自动保留最近 12 份。</p>}
            {s.log.map((it, i) => (
              <button
                key={i}
                className="history"
                onClick={() => {
                  patch({ ...it, draft: spoken(it.parts), edited: '' })
                  notify('已恢复历史文稿')
                  dest.current.scrollIntoView()
                }}
              >
                {it.form.name} · {it.origin}
                <small>{stamp(it.time)}</small>
              </button>
            ))}
          </Card>
        </div>
      </div>
    </>
  )
}
export function Risk() {
  const { state: s, score, patch, notify } = useApp()
  const [scan, run] = useState(0)
  const [proposal, revise] = useState(null)
  const [visible, set] = useState(Boolean(s.draft)),
    [note, advice] = useState(''),
    [busy, wait] = useState(false)
  const { issues, marks, result } = analyze(s.draft)
  const proposed = proposal ?? (s.edited || result)
  let start = 0
  const highlighted = marks.map((m, i) => {
    const t = s.draft.slice(start, m.start)
    start = m.end
    return (
      <span key={i}>
        {t}
        <mark style={{ '--order': Math.min(9, i) }} className={'risk' + m.level}>
          {m.raw}
        </mark>
      </span>
    )
  })
  function change(v) {
    revise(null)
    patch({ draft: v, edited: '' })
    set(false)
    advice('')
  }
  async function check() {
    if (!confirm('确认将文稿发送至配置的模型服务？请先移除敏感信息。')) return
    wait(true)
    try {
      advice((await request('audit', { script: s.draft }))[0])
    } catch (e) {
      notify(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <>
      <Heading
        title="风险诊断"
        desc="本地规则提示仅供表达优化和人工审核参考，不代表法律审查或合规认证。"
      />
      <Card>
        <div className="between">
          <h2>待审口播稿</h2>
          <button
            className="plain"
            disabled={busy}
            onClick={() =>
              change('家人们，我用县长身份担保，这是全网最低价，吃了可以治疗疾病，不买就是不支持助农！')
            }
          >
            载入风险示例
          </button>
        </div>
        {score.primary && <p>测评建议：{models[score.primary].guide[1]}</p>}
        <textarea
          aria-label="待审口播稿"
          disabled={busy}
          value={s.draft}
          placeholder="粘贴直播文稿，或从话术生成页同步…"
          rows="6"
          maxLength={16000}
          onChange={(e) => change(e.target.value)}
        />
        <div className="row">
          <button
            className="btn"
            disabled={!s.draft.trim()}
            onClick={() => {
              set(true)
              run((x) => x + 1)
              notify('规则检查完成')
            }}
          >
            开始诊断
          </button>
          <Link secondary to="write">
            返回创作
          </Link>
          {import.meta.env.VITE_PROXY_URL && (
            <button disabled={busy || !s.draft} onClick={check}>
              {busy ? '分析中…' : '在线语境建议'}
            </button>
          )}
        </div>
        {note && <blockquote>{note}</blockquote>}
      </Card>
      {visible && s.draft.trim() && (
        <>
          <Card key={scan}>
            <h2>原文与建议稿</h2>
            <div className="split">
              <div className="pre scan">
                {highlighted}
                {s.draft.slice(start)}
              </div>
              <Field
                name="修改后（可编辑）"
                area
                rows={9}
                value={proposed}
                maxLength={50000}
                onChange={revise}
              />
            </div>
            <p className="hint">
              替换仅为初稿，请核对否定、引用和上下文。确认后提词器及实训将使用修改稿。
            </p>
            <div className="row">
              <button
                className="btn"
                disabled={!proposed.trim()}
                onClick={() => {
                  patch({ edited: proposed })
                  notify('已应用到提词与实训')
                }}
              >
                应用修改稿
              </button>
              <Prompter text={proposed} />
              <button
                disabled={!proposed.trim()}
                onClick={() => {
                  patch({ edited: proposed })
                  location.hash = 'live'
                }}
              >
                用修改稿实训
              </button>
            </div>
            <Tools name="修改稿" text={proposed} print={false} />
          </Card>
          <Card>
            <h2>
              {issues.length ? (
                <>
                  发现 <NumberMotion key={scan} value={issues.length} /> 处待审内容
                </>
              ) : (
                '未命中当前规则，仍需人工复核'
              )}
            </h2>
            {issues.map((m, i) => (
              <article key={scan + '-' + i} className="riskItem" style={{ '--order': Math.min(9, i) }}>
                <b className={'risk' + m.level}>{m.level}风险</b> <strong>{m.kind}</strong>
                <p>
                  {m.raw && '“' + m.raw + '”　'}
                  {m.reason}
                </p>
                <details>
                  <summary>查看修改建议</summary>
                  <p>{m.fix}</p>
                </details>
              </article>
            ))}
            <h3>待人工核实</h3>
            <List items={checklist} />
          </Card>
        </>
      )}
    </>
  )
}
