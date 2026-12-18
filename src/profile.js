import models from './models.json' with { type: 'json' }
import questions from './questions.json' with { type: 'json' }
export { models, questions }
export const styles = Object.keys(models)
export const dimensions = [
  '政务权威性',
  '语言亲和力',
  '专业表达力',
  '互动应变力',
  '地域文化传播力',
  '语言风险控制力',
]
export const actions = [
  '说明身份和职责范围，把可查证的标准放在头衔之前。',
  '把长句拆成日常问答，先回应顾虑，再讲产品。',
  '展示实物标签，每次只解释一个规格或工艺。',
  '先复述问题，再给一条现场能核实的答复。',
  '用一个有出处的地名或当地生活场景带出产业。',
  '不确定的事项先登记，说明核实渠道，避免即时承诺。',
]
// 行为题序，列按原三个选项排列。数字是命中的维度下标，多选项均可命中同一维度。
export const mapping = [
  ['02', '13', '2'],
  ['0', '1', '2'],
  ['025', '13', '2'],
  ['05', '13', '25'],
  ['02', '13', '23'],
  ['025', '13', '25'],
  ['05', '1', '25'],
  ['0', '14', '2'],
  ['04', '14', '24'],
  ['035', '13', '235'],
  ['0', '13', '12'],
  ['0', '1', '2'],
  ['02', '13', '24'],
  ['04', '1', '2'],
  ['025', '13', '23'],
  ['01', '12', '23'],
]
export function score(answers) {
  const count = { report: 0, humor: 0, knowledge: 0 }
  let n = 0
  const hits = dimensions.map(() => 0),
    base = hits.slice()
  questions.forEach(({ id, options }, i) => {
    const j = options.findIndex((o) => o.value === answers[id])
    if (j < 0) return
    n++
    count[answers[id]]++
    hits.forEach((_, d) => {
      if (mapping[i].some((s) => s.includes(d))) base[d]++
      if (mapping[i][j].includes(d)) hits[d]++
    })
  })
  const ranks = styles.slice().sort((a, b) => count[b] - count[a])
  const values = hits.map((v, i) => Math.round((100 * v) / (base[i] || 1)))
  return {
    n,
    count,
    values,
    primary: n === 16 ? ranks[0] : null,
    secondary: n === 16 && count[ranks[1]] ? ranks[1] : '',
    hits,
    base,
  }
}
export const theory = {
  report: [
    '把公共身份的职责讲清楚，让观众能自己核实信息。',
    '政策解读、产地推介、质量说明',
    '列举、排比、数据对比',
    '核查路径清楚，有助于建立制度信任。',
    '大家好，今天我负责介绍新化黄精。先把包装转过来，产地、生产单位和批次，咱们一项一项核对。',
  ],
  humor: [
    '用生活化语言降低交流距离，让观众愿意参与。',
    '田间探访、节庆集市、短视频互动',
    '比喻、反差、自嘲',
    '容易活跃气氛，让地方文化更好记。',
    '我先给大家出道题，黄精的“精”是哪一个字？答对了也别急着下单，先跟我看看标签。',
  ],
  knowledge: [
    '围绕观众的实际问题，用可理解的知识解释产品差异。',
    '工艺演示、产品选购、使用答疑',
    '设问、类比、分步解说',
    '帮助消费者形成自己的判断。',
    '怎么挑新化黄精？先看产品类别，再看配料和规格。至于怎么用，得看手里这包的标签。',
  ],
}
export const village = {
  name: '新化黄精',
  location: '湖南省娄底市新化县',
  culture: '梅山文化',
  features: '从包装上的产品类别、配料和加工方式讲起',
  role: '乡村产业推荐官',
  audience: '第一次了解本地特产的朋友',
  scene: '农产品助销',
  duration: '3',
  facts: '',
  extra: '',
  main: '',
  sub: '',
}
export const cases = [
  {
    ...village,
    description:
      '从种植、加工到成品展示，串联山地物产与当地生活。具体产区、企业、工艺及检测信息需结合当批产品核验。',
    questions: ['这款黄精怎么使用？', '怎么查对应批次的报告？', '价格包含哪些规格和服务？'],
    risk: '不以药用历史推导产品疗效，不以公职身份替商家担保。',
    recommended: 'knowledge',
  },
]
export function extremes(v) {
  return [v.indexOf(Math.max(...v)), v.indexOf(Math.min(...v))]
}
