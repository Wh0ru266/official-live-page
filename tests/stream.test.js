import test from 'node:test'
import assert from 'node:assert/strict'
import { collect } from '../src/stream.js'
function mock(pieces, done = true) {
  const bytes = new TextEncoder().encode(
    pieces
      .map((content) => 'data: ' + JSON.stringify({ choices: [{ delta: { content } }] }) + '\r\n\r\n')
      .join('') + (done ? 'data: [DONE]\n\n' : ''),
  )
  return new ReadableStream({
    start(controller) {
      for (let i = 0; i < bytes.length; i += 5) controller.enqueue(bytes.slice(i, i + 5))
      controller.close()
    },
  })
}
test('离线模拟分块流，中文跨字节、跨事件解析与逐段更新', async () => {
  const updates = []
  assert.deepEqual(await collect(mock(['["新化', '黄精",', '"直播"]']), (v) => updates.push(v)), [
    '新化黄精',
    '直播',
  ])
  assert.equal(updates[0], '新化')
  assert.equal(updates.at(-1), '新化黄精\n\n直播')
})
test('中断与异常输出不提交', async () => {
  await assert.rejects(
    collect(mock(['["中断"]'], false), () => {}),
    /中断/,
  )
  await assert.rejects(collect(mock(['{"无效"']), () => {}))
})
