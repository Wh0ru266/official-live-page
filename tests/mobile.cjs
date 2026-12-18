const { chromium } = require('playwright')
const assert = require('node:assert/strict')
require('node:fs').mkdirSync('.test', { recursive: true })
const url = 'http://127.0.0.1:4173/official-live-page/'
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const c = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      permissions: ['clipboard-read', 'clipboard-write'],
    })
    const p = await c.newPage(),
      errors = []
    p.setDefaultTimeout(4000)
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push([r.status(), r.url()])
    })
    const go = async (id) => {
      await p.goto(url + '#' + id)
      await p.waitForSelector('.page-' + id)
    }
    const shot = async (name) => p.screenshot({ path: '.test/' + name + '.png' })
    const check = async (name) => {
      const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert(d <= 1, name + '溢出' + d)
    }
    const btn = (name) => p.getByRole('button', { name, exact: true }).first().click()
    const click = async (s) => p.getByText(s, { exact: true }).first().click()
    const save = async (name) => {
      const wait = p.waitForEvent('download')
      await btn(name)
      const dl = await wait
      await dl.saveAs('.test/' + name)
      return dl.suggestedFilename()
    }
    const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('xiangyin-v2')))
    await go('home')
    await shot('home')
    p.on('dialog', async (d) => {
      await d.accept()
    })
    await btn('全部功能')
    for (const k of [
      'home',
      'test',
      'types',
      'write',
      'risk',
      'live',
      'cases',
      'research',
      'data',
      'guide',
    ]) {
      const a = p.locator('dialog.menu a[href="#' + k + '"]')
      await a.click()
      await p.waitForSelector('.page-' + k)
      await check(k)
      await btn('全部功能')
    }
    await btn('关闭菜单')
    await go('test')
    assert.equal(await p.locator('figure').count(), 0)
    for (let i = 0; i < 16; i++) {
      await p
        .locator('button.option')
        .nth(i % 3)
        .click()
      if (i === 2) {
        await p.reload()
        await p.waitForSelector('.quiz')
        assert.equal(Object.keys((await read()).answers).length, 3)
      }
      await btn(i === 15 ? '查看结果' : '下一题')
    }
    await p.waitForSelector('figure')
    await shot('profile')
    const state = await read()
    assert.equal(state.form.main, 'report')
    assert.equal(state.form.sub, 'humor')
    await check('报告')
    await save('导出测评报告')
    await btn('复制')
    assert((await p.evaluate(() => navigator.clipboard.readText())).includes('工作汇报型 6/16'))
    await p.emulateMedia({ media: 'print' })
    const file = await p.pdf({ path: '.test/report.pdf', format: 'A4' })
    assert(file.length > 3000)
    await p.emulateMedia({ media: 'screen' })
    await click('按画像生成话术')
    await p.waitForSelector('.page-write')
    await shot('write')
    await p.getByLabel('生成方式').selectOption('remote')
    await btn('一键生成话术')
    await p.getByRole('status').filter({ hasText: '已切回本地规则' }).waitFor()
    await btn('一键生成话术')
    await p.waitForSelector('.segment')
    assert.equal((await read()).parts.length, 10)
    const before = (await read()).parts
    await btn('换一版')
    assert.notEqual((await read()).parts[0], before[0])
    await check('生成')
    await save('导出文稿')
    await click('进入风险诊断')
    assert.equal(await p.getByLabel('待审口播稿').inputValue(), (await read()).draft)
    await btn('载入风险示例')
    await btn('开始诊断')
    await p.waitForSelector('mark')
    assert((await p.locator('mark').count()) >= 4)
    await check('风险')
    await shot('risk')
    await btn('应用修改稿')
    await btn('提词模式')
    await btn('播放')
    await p.waitForTimeout(420)
    await btn('暂停')
    assert(await p.locator('.scroll').evaluate((b) => b.scrollTop > 0))
    await btn('退出提词')
    await btn('用修改稿实训')
    await btn('开始实训')
    assert.equal((await read()).current.script, (await read()).edited)
    await shot('room')
    assert(
      await p
        .getByRole('button', { name: '提交回答' })
        .evaluate(
          (b) =>
            b.getBoundingClientRect().bottom <=
            document.querySelector('.bottom').getBoundingClientRect().top,
        ),
    )
    for (let i = 0; i < 3; i++) {
      await p
        .getByLabel('我的回答')
        .fill(
          [
            '我用县长身份担保，包治百病！',
            '谢谢您，请先核对价格和净含量，再了解具体规格。',
            '谢谢，我会联系商家提供检测报告，核实批次。',
          ][i],
        )
      await btn(i === 2 ? '提交并生成报告' : '提交回答')
      if (i === 0) {
        await p.reload()
        await p.waitForSelector('.result')
        await check('实训反馈')
      }
      if (i < 2) await btn('下一轮')
    }
    await p.waitForSelector('figure')
    await shot('report')
    assert.equal((await read()).sessions[0].rows.length, 3)
    await save('导出训练报告')
    await click('查看个性化指南')
    await p.waitForSelector('.advice')
    assert((await p.locator('.advice').allTextContents()).join('').includes('高风险表述'))
    await save('导出行为指南')
    await click('记录实践反馈')
    await p.getByLabel('记录现场问题与改进建议').fill('线下实践未核实')
    await btn('保存反馈')
    await go('data')
    await save('导出 JSON')
    await btn('清除数据')
    assert.equal(await read(), null)
    await p.locator('input[type=file]').setInputFiles('.test/导出 JSON')
    await p.waitForFunction(() => localStorage.getItem('xiangyin-v2') !== null)
    assert.equal((await read()).sessions.length, 1)
    await p.reload()
    await p.waitForSelector('.history')
    assert.equal((await read()).feedback.length, 1)
    for (const w of [320, 360, 412, 768, 1024, 1366]) {
      await p.setViewportSize({ width: w, height: 768 })
      for (const k of [
        'home',
        'types',
        'test',
        'write',
        'risk',
        'live',
        'guide',
        'research',
        'cases',
        'data',
      ]) {
        await go(k)
        await check(w + k)
        if (k === 'home' && w === 1366) await shot('desktop')
      }
    }
    assert.deepEqual(errors, [])
    console.log('通过')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e.message.slice(0, 450))
  process.exitCode = 1
})
