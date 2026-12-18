import { useState, useEffect, useRef } from 'react'
import { ProgressIndicator, NumberMotion } from './motion'
import { Cover } from './Landscape'
import { Radio, Send, Clock3, Users, PackageOpen } from 'lucide-react'
import { Card, Tools, Radar, Field, Link, useApp, stamp } from './ui'
import { levels, rounds, review, averages, axes, drills } from './training'
import { models, extremes, village } from './profile'
import { Prompter } from './studio'
function Result({ row }) {
  return (
    <div className="result">
      <h3>本轮反馈</h3>
      {axes.map((a, i) => (
        <div className="line" key={a}>
          <strong>
            {a} <NumberMotion value={row.numbers[i]} />
          </strong>
          <span>{row.reasons[i]}</span>
        </div>
      ))}
      <p>亮点：{row.strength}</p>
      <p>可改进：{row.weak}</p>
      {row.high.length > 0 && <p className="warn">高风险：{row.high.join('、')}</p>}
      <blockquote>
        参考回答　
        {Array.from(row.example).map((ch, i) => (
          <span key={i} style={{ '--order': Math.min(70, i) }}>
            {ch}
          </span>
        ))}
      </blockquote>
    </div>
  )
}
function Report({ record }) {
  const values = averages(record.rows),
    [best, worst] = extremes(values),
    avg = Math.round(values.reduce((a, b) => a + b) / 5)
  const high = record.rows.flatMap((r) => r.high)
  const summary =
    record.form.name +
    ' · ' +
    levels[record.level] +
    ' · ' +
    record.rows.length +
    ' 轮 · ' +
    record.elapsed +
    ' 秒'
  const results = [
    '综合得分 ' + avg + ' / 100',
    '优势：' +
      axes[best] +
      '。' +
      (values[best] === values[worst] ? '各项同分。' : '优先练习' + axes[worst] + '。'),
    drills[worst] + '。',
    '高风险表达：' + (high.join('、') || '未命中高风险词'),
  ]
  return (
    <Card className="portrait">
      <h2>实训报告</h2>
      <small>{summary}</small>
      <div className="split">
        <Radar labels={axes} values={values} />
        <div>
          {results.map((s) => (
            <p key={s}>{s}</p>
          ))}
          <Link to="guide">查看个性化指南</Link>
        </div>
      </div>
      <Tools
        name="训练报告"
        text={[
          '规则训练，仅检查表达线索，不验证事实',
          summary,
          ...results,
          ...axes.map((a, i) => a + ' ' + values[i]),
          ...record.rows.map((x) => [x.q, x.line, x.strength, x.weak, x.example].join('\n')),
        ].join('\n')}
      />
      {record.rows.map((r, i) => (
        <details key={i} open={i === record.rows.length - 1}>
          <summary>
            {i + 1}. {r.q}
          </summary>
          <p>我的回答：{r.line}</p>
          <Result row={r} />
        </details>
      ))}
    </Card>
  )
}
function Room({ game }) {
  const { state: s, patch } = useApp(),
    [text, write] = useState(''),
    [elapsed, tick] = useState(game.elapsed),
    bottom = useRef()
  const { level, form, rows, waiting } = game,
    deck = rounds(form, level),
    step = rows.length,
    focus = deck[step - (waiting ? 1 : 0)]
  useEffect(() => {
    let id
    function timer() {
      clearInterval(id)
      if (!document.hidden) id = setInterval(() => tick((t) => t + 1), 1000)
    }
    timer()
    document.addEventListener('visibilitychange', timer)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', timer)
    }
  }, [])
  useEffect(() => {
    if (bottom.current) bottom.current.scrollTop = bottom.current.scrollHeight
  }, [step, waiting])
  const messages = [
    '想看看包装细节',
    '能讲慢一点吗？',
    '在哪儿看具体信息？',
    '想了解当地的故事',
    '刚进来，正在介绍什么？',
    '我更关心售后',
  ]
  const seconds = String(elapsed % 60).padStart(2, '0')
  function send(e) {
    e.preventDefault()
    if (!text.trim() || waiting) return
    const next = {
      ...game,
      rows: [...rows, review(text.trim(), focus, form.main)],
      waiting: true,
      elapsed,
    }
    if (next.rows.length === deck.length)
      patch({ current: null, sessions: [next, ...s.sessions].slice(0, 12) })
    else patch({ current: next })
    write('')
    window.scrollTo(0, 0)
  }
  return (
    <div className="split training">
      <div className="stage">
        <div className="between">
          <b>
            <i className="pulse" /> 模拟直播中
          </b>
          <span>
            <Clock3 /> {Math.floor(elapsed / 60)}:{seconds}
          </span>
        </div>
        <h2>
          {form.name} · {form.scene}
        </h2>
        <p>
          {form.location}　{form.role}
        </p>
        <details className="goods" open={window.innerWidth > 760}>
          <summary>
            <PackageOpen /> 查看直播资料
          </summary>
          <div>
            <p>{form.features || '产品资料待补充'}</p>
            <p>{form.facts || '批次与价格待核实'}</p>
          </div>
        </details>
        <div className="between">
          <small>
            <Users /> 模拟在线 {28 + step * 6 + (Math.floor(elapsed / 5) % 9)} 人
          </small>
          <small>模拟弹幕</small>
        </div>
        <div className="comments" role="log" ref={bottom}>
          {[2, 1, 0].map((v) => {
            const i = Math.floor(elapsed / 5) + step + 2 - v
            return (
              <p key={i}>
                <b>观众 {(i % 9) + 1}</b>　{messages[i % messages.length]}
              </p>
            )
          })}
        </div>
        {game.script && <Prompter text={game.script} />}
      </div>
      <Card>
        <div className="between">
          <small>
            {levels[level]} · {models[form.main]?.title || '自由表达'}
          </small>
          <b>
            已答 {step}/{deck.length}
          </b>
        </div>
        <ProgressIndicator label="实训进度" max={deck.length} value={step} />
        <div key={step + '-' + waiting} className="question">
          <div className="between">
            <small>{focus.role}</small>
            {!waiting && <small>建议用时 {Math.max(0, 60 - elapsed + game.elapsed)} 秒</small>}
          </div>
          <h2>{focus.q}</h2>
        </div>
        {waiting ? (
          <>
            <p>你的回答：{rows.at(-1).line}</p>
            <Result row={rows.at(-1)} />
            <button
              className="btn wide"
              onClick={() => {
                patch({ current: { ...game, waiting: false, elapsed } })
                window.scrollTo(0, 0)
              }}
            >
              下一轮
            </button>
          </>
        ) : (
          <form onSubmit={send}>
            <Field
              name="我的回答"
              area
              placeholder="不确定时说明核实渠道，不随意承诺。"
              maxLength={600}
              rows={3}
              value={text}
              onChange={write}
            />
            <button disabled={!text.trim()} className="btn wide">
              <Send />
              {step === deck.length - 1 ? '提交并生成报告' : '提交回答'}
            </button>
          </form>
        )}
        <button
          className="plain"
          onClick={() => {
            if (confirm('结束并放弃当前未完成的训练？')) patch({ current: null })
          }}
        >
          放弃本次实训
        </button>
      </Card>
    </div>
  )
}
export function Live() {
  const { state: s, patch, score } = useApp(),
    [level, set] = useState('0')
  function start() {
    patch({
      current: {
        level: +level,
        form: {
          ...s.form,
          name: s.form.name.trim() || village.name,
          main: s.form.main || score.primary || '',
        },
        rows: [],
        waiting: false,
        time: Date.now(),
        elapsed: 0,
        script: s.edited || s.draft,
      },
    })
    window.scrollTo(0, 0)
  }
  return (
    <>
      {s.current ? (
        <p className="roomNote">规则实训 · 观众与弹幕为模拟数据，评分不核验事实</p>
      ) : (
        <Cover
          kind="live"
          tag="情景演练  /  文字互动"
          title="直播实训"
          desc="规则训练模式。观众与弹幕均为模拟数据，信息准确性评分只检查核实线索，不验证事实。"
        />
      )}
      {s.current ? (
        <Room game={s.current} />
      ) : (
        <>
          {s.sessions.length > 0 && <Report record={s.sessions[0]} />}
          <Card>
            <h2>
              {s.form.name || village.name} · {s.form.scene}
            </h2>
            <p>
              {s.form.location}　{s.form.role}
            </p>
            <p>
              {s.edited ? '已同步修改稿' : s.draft ? '已同步口播稿' : '可直接答题，也可先生成话术。'}
            </p>
            <Field
              name="选择难度"
              value={level}
              onChange={set}
              options={levels.map((v, i) => [
                i,
                v +
                  ' · ' +
                  [3, 5, 8][i] +
                  ' 轮 · ' +
                  ['选购与质量', '追加功效与文化', '追加身份、售后及舆情'][i],
              ])}
            />
            <div className="row">
              <button className="btn" onClick={start}>
                <Radio />
                开始实训
              </button>
              <Link secondary to="write">
                调整直播资料
              </Link>
            </div>
          </Card>
          {s.sessions.slice(1).map((t, i) => (
            <details key={i}>
              <summary>
                {t.form.name}　{stamp(t.time)}
              </summary>
              <Report record={t} />
            </details>
          ))}
        </>
      )}
      <details>
        <summary>规则评分说明</summary>
        <p>
          五项分别检查修辞线索、礼貌回应、核实渠道、针对问题的关键词和风险词。命中正向线索得 85 分，达到
          15 字再加 10 分，未命中得 35 分。风险控制项每处风险另扣 10 分，最低 0
          分。各轮各维度等权平均后取整。
        </p>
      </details>
    </>
  )
}
