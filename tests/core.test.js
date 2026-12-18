import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { styles, mapping, questions, score, village } from '../src/profile.js'
import { analyze } from '../src/risk.js'
import { compose, spoken, providers } from '../src/writer.js'
import { rounds, review, averages } from '../src/training.js'
import { parse, fresh } from '../src/store.js'

test('原版题目与全部选项保留，评分维度有效', () => {
  const source = readFileSync('assets/index-BF6uPYHR.js', 'utf8')
  assert.equal(questions.length, 16)
  assert.equal(new Set(questions.map((q) => q.id)).size, 16)
  questions.forEach((q, i) => {
    assert(source.includes(q.question))
    assert.deepEqual(
      q.options.map((o) => o.value),
      styles,
    )
    q.options.forEach((o, j) => {
      assert(source.includes(o.label))
      assert.match(mapping[i][j], /^[0-5]+$/)
    })
  })
})
test('未完成不下结论，完整测评可重复计算', () => {
  const a = {}
  for (const q of questions) {
    assert.equal(score(a).primary, null)
    a[q.id] = 'humor'
  }
  const p = score(a)
  assert.equal(p.primary, 'humor')
  assert.equal(p.secondary, '')
  assert.equal(p.count.humor, 16)
  assert.equal(p.values.length, 6)
  assert(p.values.every((n) => n >= 0 && n <= 100))
  assert.deepEqual(p, score({ ...a }))
  a.q1 = 'report'
  a.q2 = 'knowledge'
  assert.equal(score(a).secondary, 'report')
})
test('十二类风险、原句位置与明确否定', () => {
  const input =
    '我是县长大家必须买，我用县长身份担保，包治百病，增强免疫力，全网最低价，秒杀同行，销量达到10万件，跪求，不买就是不支持助农，家人们，穷山恶水'
  const r = analyze(input)
  assert.equal(new Set(r.issues.map((x) => x.kind)).size, 12)
  for (const m of r.marks) assert.equal(input.slice(m.start, m.end), m.raw)
  assert.equal(analyze('不能治疗疾病', false).issues.length, 0)
  assert(!r.result.includes('包治百病'))
})
test('所有场景十段生成，编辑备注不进入提词，在线缺失时可本地生成', async () => {
  for (const scene of ['农产品助销', '特色产业推介', '乡村文旅推广']) {
    const f = { ...village, scene, extra: '内部要求' }
    const a = await providers.local.generate(f)
    assert.equal(a.length, 10)
    assert(!spoken(a).includes('内部要求'))
    assert.notDeepEqual(compose(f, 1), a)
    assert(spoken(compose(f, 0, '扩写')).length > spoken(compose(f, 0, '精简')).length)
  }
  await assert.rejects(providers.remote.generate(village), /未配置/)
})
test('八类观众与风险扣分', () => {
  const bank = rounds(village, 2)
  assert.deepEqual(
    [0, 1, 2].map((i) => rounds(village, i).length),
    [3, 5, 8],
  )
  assert.equal(new Set(bank.map((q) => q.role)).size, 8)
  const poor = review('包治百病', bank[0], 'knowledge')
  const good = review('谢谢您，我们先确认包装类别，再按标签说明使用。', bank[0], 'knowledge')
  assert.equal(poor.high[0], '包治百病')
  assert(good.numbers[4] > poor.numbers[4])
  assert.equal(averages([good, poor]).length, 5)
})
test('草稿与答题记录升级，拒绝无效导入', () => {
  const s = fresh()
  s.form.name = ''
  assert.deepEqual(parse(JSON.stringify(s)), s)
  const answers = { q1: 'report' }
  assert.deepEqual(parse(JSON.stringify({ version: 1, answers })).answers, answers)
  for (const bad of [
    { version: 8, answers },
    { ...s, answers: { q2: 'invalid' } },
    { ...s, index: 22 },
    { ...s, current: { level: 999 } },
  ])
    assert.throws(() => parse(JSON.stringify(bad)))
})
test('构建包不包含服务端密钥配置和私密文件', { skip: !existsSync('dist/index.html') }, () => {
  for (const f of readdirSync('dist', { recursive: true })) {
    assert(!f.includes('.env') && !f.includes('server.mjs'))
    if (/\.(js|html|css)$/.test(f))
      assert.doesNotMatch(
        readFileSync('dist/' + f, 'utf8'),
        /LLM_KEY|sk-[a-zA-Z0-9_\-]{30,}|Authorization:Bearer/,
      )
  }
  assert.match(readFileSync('dist/index.html', 'utf8'), /\/official-live-page\/assets\//)
})
