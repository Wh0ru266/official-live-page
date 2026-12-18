import { useState } from 'react'
import { FileDown, Trash2, Upload } from 'lucide-react'
import { Cover } from './Landscape'
import { Card, Link, Heading, List, Field, stamp, useApp } from './ui'
import { models, cases, village, theory, styles } from './profile'
import { download, parse } from './store'
export function Cases() {
  const { state: s, patch, notify, score } = useApp(),
    [entry, set] = useState('')
  const c = cases[0]
  function use(to) {
    patch({
      form: { ...village, main: score.primary || c.recommended, sub: score.secondary },
      draft: '',
      edited: '',
      parts: [],
      origin: '',
    })
    location.hash = to
  }
  return (
    <>
      <Cover
        kind="cases"
        tag="乡村产业案例　/　湖南新化"
        title="从一味黄精讲起"
        desc="黄精切片示意图，非当地产品实拍。案例仅供演练。"
      />
      <Card>
        <small>
          {c.location} · {c.culture}
        </small>
        <h2>{c.name}</h2>
        <p>{c.description}</p>
        <div className="split">
          <div>
            <h3>产品讲解</h3>
            <p>{c.features}，不同批次和形态分开说明。</p>
            <h3>推荐策略 · {models[c.recommended].title}</h3>
            <blockquote>{theory[c.recommended][4]}</blockquote>
          </div>
          <div>
            <h3>常见问题</h3>
            <List items={c.questions} />
            <h3>表达风险</h3>
            <p>{c.risk}</p>
          </div>
        </div>
        <p className="hint">使用案例将替换当前草稿，已保存的历史不变。</p>
        <div className="row">
          <button className="btn" onClick={() => use('write')}>
            用案例写稿
          </button>
          <button disabled={!!s.current} onClick={() => use('live')}>
            进入案例实训
          </button>
          {s.current && <Link to="live">继续现有实训</Link>}
        </div>
      </Card>
      <Card>
        <h2>实践反馈</h2>
        <p>公开实践成果待补充。下方记录仅保存在此设备，不代表经核实的研究成果。</p>
        <Field area name="记录现场问题与改进建议" value={entry} onChange={set} maxLength={600} />
        <button
          className="btn"
          disabled={!entry.trim()}
          onClick={() => {
            patch({ feedback: [{ time: Date.now(), text: entry.trim() }, ...s.feedback].slice(0, 20) })
            set('')
            notify('已保存反馈')
          }}
        >
          保存反馈
        </button>
        {s.feedback.map((r, i) => (
          <article key={i}>
            <small>{stamp(r.time)}</small>
            <p>{r.text}</p>
          </article>
        ))}
      </Card>
    </>
  )
}
export function Research() {
  return (
    <>
      <Cover
        kind="research"
        title="研究成果"
        tag="陕西师范大学　/　乡村振兴研究"
        desc="《乡村振兴背景下地方官员直播带货语言修辞策略研究》"
      />
      <Card>
        <h2>公共身份如何走进直播间？</h2>
        <p>
          地方干部既要说清地方产业的价值，也要回应消费者的即时提问。研究关注公共身份、专业解释与互动亲和之间的平衡，帮助县域产业推广减少误解和不当承诺。
        </p>
        <h3>理论基础</h3>
        <List
          items={[
            '政治身份理论界定公职角色和信任边界，区分产业介绍与商业担保。',
            '修辞情境理论关注对象、场景与表达目的，指导三类策略的组合。',
            '新媒体传播理论解释弹幕互动与传播节奏，指导模拟问答。',
          ]}
        />
        <Link to="types">查看三类修辞模型</Link>
      </Card>
      <div className="split">
        <Card>
          <h2>研究方法与证据</h2>
          <p>
            申报书提出结合政策文本分析、多模态语料库与受众感知实验。拟按授权收集直播文本、音视频和弹幕，脱敏后标注辞格、身份与互动轮次，比较表达风格和反馈差异。
          </p>
          <p>现阶段展示分类框架与可运行工具。样本规模、测评效度和产业应用成效尚待原始材料复核。</p>
        </Card>
        <Card>
          <h2>智能辅助与应用路径</h2>
          <p>
            把三种表达策略转为可解释的测评、文稿编排和实训规则。前端在本地完成评分、风险标注与记录，在线生成和语境分析可通过服务端代理接入。
          </p>
          <p>以新化黄精为教学案例，在备播、演练和实践反馈中持续修订讲解内容。</p>
          <Link to="cases" secondary>
            查看示范案例
          </Link>
        </Card>
      </div>
    </>
  )
}
export function Data() {
  const { state: s, replace, notify } = useApp()
  async function restore(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > 3500000) throw Error('文件过大')
      const data = parse(await file.text())
      if (data.parts.length) data.origin = '导入文稿'
      data.log.forEach((item) => {
        item.origin = '导入文稿'
      })
      if (confirm('使用备份替换当前本地记录？')) replace(data)
    } catch (err) {
      notify('无法导入，请检查文件大小、格式与版本。')
      console.warn(err.message)
    }
  }
  return (
    <>
      <Heading title="我的记录" desc="数据保存在当前设备的浏览器中。清理浏览器数据前请导出备份。" />
      <Card>
        <a className="history" href="#test">
          我的测评 <b>{Object.keys(s.answers).length} / 16</b>
        </a>
        <a className="history" href="#write">
          文稿历史 <b>{s.log.length}</b>
        </a>
        <a className="history" href="#live">
          实训报告 <b>{s.sessions.length}</b>
        </a>
        <a className="history" href="#cases">
          实践反馈 <b>{s.feedback.length}</b>
        </a>
        <div className="row">
          <button onClick={() => download('备份', JSON.stringify(s), true)}>
            <FileDown />
            导出 JSON
          </button>
          <label className="file">
            <Upload />
            导入 JSON
            <input type="file" accept=".json" onChange={restore} />
          </label>
          <button
            className="warn"
            onClick={() => {
              if (confirm('确认清除本设备的乡音智播数据？此操作无法撤销。')) replace()
            }}
          >
            <Trash2 />
            清除数据
          </button>
        </div>
      </Card>
    </>
  )
}
