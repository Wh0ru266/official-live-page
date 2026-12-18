import { ProgressIndicator, NumberMotion } from './motion'
import { useState } from 'react'
import { Check, ChevronLeft, ChevronRight, BriefcaseBusiness, Laugh, BookOpen } from 'lucide-react'
import { Card, Link, Tools, Heading, List, Radar, useApp } from './ui'
import {
  models,
  styles,
  dimensions,
  questions,
  actions,
  extremes,
  theory,
  mapping,
  score,
} from './profile'
import { averages, drills } from './training'
export const symbols = [BriefcaseBusiness, Laugh, BookOpen]
export function Models() {
  const { state, patch } = useApp(),
    id = state.model || 'report',
    m = models[id],
    t = theory[id]
  return (
    <>
      <Heading
        title="三类直播修辞模型"
        desc="根据现场任务灵活组合表达策略。同一位讲解者可以切换多种风格。"
      />
      <div className="three">
        {styles.map((k, i) => {
          const Icon = symbols[i]
          return (
            <button
              className={'choice tone' + i}
              key={k}
              aria-pressed={id === k}
              onClick={() => patch({ model: k })}
            >
              <Icon />
              <strong>{models[k].title}</strong>
              <small>{models[k].subtitle}</small>
              <span>{theory[k][0]}</span>
            </button>
          )
        })}
      </div>
      <Card>
        <h2>{m.title}</h2>
        <div className="split">
          <div>
            <h3>表达特征</h3>
            <List items={m.features} />
            <h3>核心优势</h3>
            <p>{t[3]}</p>
            <h3>新化黄精话术示例</h3>
            <blockquote>{t[4]}</blockquote>
          </div>
          <div>
            <h3>适用场景</h3>
            <p>{t[1]}</p>
            <h3>常用修辞手法</h3>
            <p>{t[2]}</p>
            <h3>主要风险</h3>
            <List items={m.problems} />
            <h3>优化建议</h3>
            <List items={m.guide} />
          </div>
        </div>
      </Card>
      <details>
        <summary>横向对比三类修辞策略</summary>
        {['适用场景', '修辞手法', '核心优势'].map((label, i) => (
          <article key={label}>
            <h3>{label}</h3>
            {styles.map((k) => (
              <p key={k}>
                <b>{models[k].title}　</b>
                {theory[k][i + 1]}
              </p>
            ))}
          </article>
        ))}
      </details>
      <Card>
        <h2>同一场直播，怎样搭配？</h2>
        <p>
          用幽默表演型的提问吸引观众，再用知识分享型讲清黄精包装上的信息。涉及资质、价格与售后时，切换到工作汇报型，说明可核验的来源。
        </p>
        <Link to="test">测测我的倾向</Link>
      </Card>
    </>
  )
}
function GuideBody() {
  const { state: s, score: p } = useApp(),
    m = models[s.form.main || p.primary],
    last = s.sessions[0],
    weak = last ? extremes(averages(last.rows))[1] : 0
  const advice = [
    [
      '推荐定位',
      s.form.role + '，负责介绍' + s.form.location + '的' + s.form.name + '，明确自己和经营方的职责。',
    ],
    ['表达风格', m ? m.title + '，' + m.subtitle : '待测评，先从观众的实际问题讲起。'],
    [
      '开场方式',
      m
        ? {
            report: '今天跟大家介绍' + s.form.name + '，先一起核对公开资料。',
            humor: '说到' + s.form.name + '，我想先考考大家。你们最熟悉它的哪一点？',
            knowledge: '第一次了解' + s.form.name + '，应该先看什么？咱们分步说。',
          }[m.id]
        : '先问观众最关心价格、规格还是使用方法。',
    ],
    [
      '介绍方法',
      s.form.scene +
        '时，' +
        (s.form.features || '先核实产品特点') +
        '。' +
        (m?.guide[0] || '每次介绍一个重点。'),
    ],
    ['修辞手法', m ? theory[m.id][2] : '用具体物件做比较。'],
    [
      '语言节奏',
      m?.id === 'humor' ? '包袱后稍停，及时转回产品信息。' : '说完价格、规格后停顿，等观众追问。',
    ],
    ['地域文化', '从' + (s.form.culture || '当地生活') + '切入，核实出处，尊重地域差异。'],
    ['互动方式', p.primary ? actions[extremes(p.values)[1]] : '先复述一条弹幕，再逐项解答。'],
    ['禁忌表达', '避免以公职担保、夸大疗效或用助农名义施压。'],
    ['突发问题', '暂停相关推介，记录批次、联系责任方并公布核实渠道。'],
    [
      '实训反馈',
      last
        ? last.form.name +
          '最近一次建议：' +
          drills[weak] +
          '。' +
          (last.rows.some((x) => x.high.length)
            ? '重点复核实训中的高风险表述。'
            : '继续练习用证据回应质疑。')
        : '完成一次直播实训，获得针对性建议。',
    ],
    ['直播前', '核实身份、授权、产品标签和售后规则。'],
    ['直播中', '展示依据，回应疑问，登记未知事项。'],
    ['直播后', '核实未答问题，公开更正，记录实践反馈。'],
  ]
  return (
    <Card>
      <h2>个性化行为指南</h2>
      {advice.map(([k, v]) => (
        <div key={k} className="advice">
          <b>{k}</b>
          <span>{v}</span>
        </div>
      ))}
      <Tools name="行为指南" text={advice.map((a) => a.join('　')).join('\n')} />
    </Card>
  )
}
export function Guide() {
  return (
    <>
      <Heading title="我的直播指南" desc="结合当前创作场景、测评倾向与最近一次实训整理。" />
      <GuideBody />
      <div className="row">
        <Link to="cases">记录实践反馈</Link>
        <Link secondary to="test">
          查看测评
        </Link>
      </div>
    </>
  )
}
export function Quiz() {
  const { state: s, patch, score: p } = useApp(),
    [editing, edit] = useState(false)
  const q = questions[s.index],
    done = p.n === 16,
    show = done && !editing
  function reset() {
    if (confirm('重新作答？将清除当前答案和风格选择，已存文稿不变。')) {
      patch({ answers: {}, index: 0, form: { ...s.form, main: '', sub: '' } })
      edit(false)
    }
  }
  function select(v) {
    const answers = { ...s.answers, [q.id]: v },
      next = score(answers)
    patch({
      answers,
      ...(next.primary ? { form: { ...s.form, main: next.primary, sub: next.secondary } } : {}),
    })
    edit(true)
  }
  function move(i) {
    patch({ index: i })
    window.scrollTo(0, 0)
  }
  const ranked = styles.map((k) => models[k].title + ' ' + p.count[k] + '/16')
  const [a, b] = extremes(p.values)
  const tip = '侧重' + dimensions[a] + '。可继续练习' + dimensions[b] + '，' + actions[b]
  const summary = show
    ? '主倾向为' +
      models[p.primary].title +
      '，辅助倾向' +
      (p.secondary ? '为' + models[p.secondary].title : '暂不明显') +
      '。'
    : ''
  return (
    <>
      <Heading
        title={show ? '我的直播表达画像' : '智能测评'}
        desc="探索性规则测评，仅反映表达偏好，未经心理测量学验证。"
      />
      {!show ? (
        <Card className="quiz">
          <div className="between">
            <strong>
              {p.n ? (p.n === 16 ? '已全部作答' : '作答中') : '待测评'}　{p.n} / 16
            </strong>
            <button className="plain" onClick={reset}>
              重新测评
            </button>
          </div>
          <ProgressIndicator max="16" value={p.n} />
          <div className="question" key={q.id}>
            <small>第 {s.index + 1} 题</small>
            <h2>{q.question}</h2>
            {q.options.map((o, j) => (
              <button
                key={o.value}
                className="option"
                onClick={() => select(o.value)}
                aria-pressed={s.answers[q.id] === o.value}
              >
                <b>{'ABC'[j]}</b>
                {o.label}
                {s.answers[q.id] === o.value && <Check />}
              </button>
            ))}
          </div>
          <div className="between">
            <button disabled={!s.index} onClick={() => move(s.index - 1)}>
              <ChevronLeft />
              上一题
            </button>
            <button
              className="btn"
              disabled={!s.answers[q.id]}
              onClick={() => {
                if (s.index < 15) return move(s.index + 1)
                if (!done) return move(questions.findIndex((x) => !s.answers[x.id]))
                patch({ form: { ...s.form, main: p.primary, sub: p.secondary } })
                edit(false)
                window.scrollTo(0, 0)
              }}
            >
              {s.index === 15 ? '查看结果' : '下一题'}
              <ChevronRight />
            </button>
          </div>
          <p className="hint">答案自动保存在本设备。完成后可查看能力画像和行为指南。</p>
        </Card>
      ) : (
        <>
          <Card className="portrait">
            <div className="split">
              <div>
                <h2>{summary}</h2>
                {ranked.map((v, i) => (
                  <div key={v}>
                    {models[styles[i]].title} <NumberMotion value={p.count[styles[i]]} />
                    /16
                    <ProgressIndicator
                      label={models[styles[i]].title}
                      max="16"
                      value={p.count[styles[i]]}
                    />
                  </div>
                ))}
                <p>{tip}</p>
                <Tools
                  name="测评报告"
                  text={[
                    summary,
                    ...ranked,
                    ...dimensions.map((d, i) => d + ' ' + p.values[i]),
                    tip,
                    '探索性规则测评，未经心理测量学验证。',
                  ].join('\n')}
                />
              </div>
              <Radar labels={dimensions} values={p.values} />
            </div>
            <div className="row">
              <Link to="write">按画像生成话术</Link>
              <button onClick={() => edit(true)}>修改答案</button>
              <button onClick={reset}>重新测评</button>
            </div>
          </Card>
          <GuideBody />
        </>
      )}
      <details>
        <summary>评分依据与各题映射</summary>
        <p>
          每个选项为一种倾向加一分。按总分选主辅，平分依问卷选项顺序列出，零分不作辅助。六维数值为该维度命中题数除以涉及该维度的已答题数，换算为百分制。高低仅表示关注程度。
        </p>
        {questions.map((q, i) => (
          <div key={q.id}>
            <b>
              {i + 1}. {q.question}
            </b>
            {q.options.map((o, j) => (
              <p key={j}>
                {models[o.value].title}：{[...mapping[i][j]].map((k) => dimensions[k]).join('、')}
              </p>
            ))}
          </div>
        ))}
      </details>
    </>
  )
}
