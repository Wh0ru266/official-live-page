import { collect } from './stream.js'
import { models } from './profile.js'
export const headings = [
  '直播开场',
  '身份介绍',
  '产品介绍',
  '地域文化与乡村故事',
  '产品价值说明',
  '互动问答',
  '购买引导',
  '直播结尾',
  '风险提示',
  '尚需核实的信息',
]
export const spoken = (parts) => parts.slice(0, 8).join('\n\n')
export const documentText = (parts) => parts.map((s, i) => headings[i] + '\n' + s).join('\n\n')
export function compose(f, version = 0, length = '标准') {
  const { name, location, culture, role, features, main, sub, facts, scene, audience, extra, duration } =
    f
  const alt = version % 2,
    place = location || '当地',
    travel = scene === '乡村文旅推广',
    trade = scene === '农产品助销'
  const hooks = {
    report: ['今天把能查的资料一件件讲清楚。', '今天从大家最关心的公开信息讲起。'],
    humor: ['先不忙划走，咱们来出道小题。', '今天不考大家，换大家来考我。'],
    knowledge: ['先从大家最常问的一个问题讲起。', '咱们边看边聊，一起找答案。'],
  }
  const asks = {
    report: '大家希望先核对哪项资料？',
    knowledge: '哪一步最让您困惑？咱们现场拆开讲。',
    humor: '给大家出道题，您觉得先看什么？弹幕里见。',
  }
  const short = length === '精简',
    long = length === '扩写' || (!short && +duration >= 10)
  const value = travel
    ? '出发前别忘了确认开放时间、交通和预约条件。'
    : trade
      ? '比较时请看规格、价格和运费，确认是否符合自己的需要。'
      : '想了解这条产业链，可以从原料来源、加工方式和销售渠道三个方面入手。'
  const close = travel
    ? '请在当地官方渠道查好开放安排再出发。'
    : trade
      ? '有需要的朋友请先核对商品页和售后政策，按需购买。'
      : '合作或采购请先通过公开渠道核对主体和资质。'
  const lead = main || 'knowledge'
  const segments = [
    (audience || '直播间的朋友') +
      (alt ? '，各位好！' : '，大家好！') +
      '欢迎来到' +
      place +
      '的' +
      scene +
      '现场。' +
      hooks[lead][alt],
    (alt ? '这次由我来介绍' : '我是' + (role || '本场讲解员') + '，今天跟大家聊聊') +
      name +
      '。' +
      (short ? '' : '我负责讲解，具体服务由经营方提供。'),
    (alt ? '关于' + name + '，请先看这里。' : '先看看' + name + '。') +
      (features || '先了解来源，再核对具体信息。') +
      (long ? ' 大家可以暂停画面，把想问的细节记下来。' : ''),
    (alt ? '说起' + place + '，' : '聊到' + name + '，也想听听' + place + '的朋友说说，') +
      (culture || '当地生活') +
      '让您想起什么？' +
      (short ? '' : '欢迎分享亲身经历，故事的出处我们会再核对。'),
    (alt ? '请先做个对照。' : '值不值得选，得看具体情况。') +
      (facts ? '您可以核对这些信息：' + facts + '。' : '') +
      value,
    asks[sub || lead] +
      (alt ? '没查到的，我记下后再回复。' : '现场不能确定的，我先登记再核实。') +
      (long ? ' 请不要在评论里留下联系方式。' : ''),
    (alt ? '不用着急做决定。' : '') + close,
    (alt ? '今天先聊到这儿。' : '感谢大家了解' + name + '。') +
      (short ? '再见！' : '还有哪些问题，欢迎留言。下次见！'),
    (alt ? '上播前复核。' : '审核提醒。') +
      '身份只用于说明职责。' +
      (travel ? '请核实天气及出行条件。' : '不作功效、销量或最低价保证。') +
      (extra ? ' 编导要求（不上播）：' + extra : ''),
    (alt ? '请再确认' : '请核实') +
      (travel ? '路线、开放时间、票价及退订规则。' : '产地、规格、价格、资质、批次报告及售后渠道。') +
      (facts ? '所填资料尚未经平台核验。' : '当前缺少一手资料，不补写数字。'),
  ]
  return segments
}
export const providers = {
  local: { label: '本地规则', generate: async (f, v, l) => compose(f, v, l) },
  demo: {
    label: '演示样稿（规则）',
    generate: async (f, v, l) => compose({ ...f, extra: '示范用途，播前需人工核对。' }, v, l),
  },
  remote: {
    label: '在线大模型',
    generate: async (f, v, l, options) =>
      request(
        'write',
        {
          ...f,
          main: models[f.main]?.title,
          sub: models[f.sub]?.title,
          length: l,
          revision: v,
          headings,
        },
        options,
      ),
  },
}
export async function request(task, input, { signal, onText } = {}) {
  const base = import.meta.env?.VITE_PROXY_URL
  if (!base) throw Error('未配置服务端代理，请使用本地规则')
  const response = await fetch(base, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: onText ? 'text/event-stream' : 'application/json',
    },
    body: JSON.stringify({ task, input }),
    signal: signal || AbortSignal.timeout(35000),
    redirect: 'error',
  })
  if (!response.ok) throw Error('代理不可用，请检查服务配置或切换本地规则')
  const result =
    onText && response.headers.get('content-type')?.includes('text/event-stream')
      ? await collect(response.body, onText)
      : (await response.json()).result
  if (
    !Array.isArray(result) ||
    result.length !== (task === 'write' ? 10 : 1) ||
    !result.every((s) => typeof s === 'string' && s.trim() && s.length <= 1500)
  )
    throw Error('返回格式异常，未改动文稿')
  return result
}
