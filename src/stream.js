// 仅处理 OpenAI 兼容的事件流。收到完整终止帧后才能落盘。
export async function readEvents(stream, handle) {
  const reader = stream.getReader(),
    decoder = new TextDecoder()
  let buffer = '',
    bytes = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) throw Error('输出流中断，未改动文稿')
      bytes += value.byteLength
      if (bytes > 4000000) throw Error('输出超出限制')
      buffer += decoder.decode(value, { stream: true })
      let at
      while ((at = buffer.search(/\r?\n\r?\n/)) >= 0) {
        const event = buffer.slice(0, at)
        buffer = buffer.slice(at).replace(/^\r?\n\r?\n/, '')
        const data = event
          .split(/\r?\n/)
          .filter((l) => l.startsWith('data:'))
          .map((l) => l.slice(5).trimStart())
          .join('\n')
        if (!data) continue
        if (data.trim() === '[DONE]') return
        const packet = JSON.parse(data)
        if (packet.error) throw Error('在线服务返回异常')
        handle(packet)
      }
    }
  } finally {
    await reader.cancel()
  }
}
export async function collect(stream, onText) {
  let source = ''
  await readEvents(stream, (packet) => {
    const delta = packet.choices?.[0]?.delta?.content
    if (typeof delta !== 'string' || !delta) return
    source += delta
    if (source.length > 35000) throw Error('返回文稿过长')
    onText(
      source
        .replace(/^\s*\[\s*"/, '')
        .replace(/"\s*,\s*"/g, '\n\n')
        .replace(/"\s*\]\s*$/, '')
        .replace(/\\n/g, '\n'),
    )
  })
  return JSON.parse(source)
}
