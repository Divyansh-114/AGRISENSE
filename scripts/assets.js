import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const leaf =
  'https://huggingface.co/imaflower/plantvillage-mobilenetv3/resolve/d76fe187be1c4c3a5474f835a7a70cd08c7ab085/'
const text =
  'https://huggingface.co/Xenova/all-MiniLM-L6-v2/resolve/751bff37182d3f1213fa05d7196b954e230abad9/'
const assets = [
  ['model.onnx', leaf, 'c6a962f699ddc820108231b23454b6a4e242407044c2c2514a0f6294d35428fc'],
  ['model.onnx.data', leaf, 'c03d114add89db13d850e5bbe0a7c09040cf6caf1acfbbd489c21234fa6dcb5e'],
  ['training_config.json', leaf, '01f811ac89185dda84c02001c35ff91b3107a96326644f9b3193c4579f06921d'],
  [
    'minilm.onnx',
    text,
    'afdb6f1a0e45b715d0bb9b11772f032c399babd23bfc31fed1c170afc848bdb1',
    'onnx/model_quantized.onnx',
  ],
  ['tokenizer.json', text, 'da0e79933b9ed51798a3ae27893d3c5fa4a201126cef75586296df9b4d2c62a0'],
  ['tokenizer_config.json', text, '9261e7d79b44c8195c1cada2b453e55b00aeb81e907a6664974b4d7776172ab3'],
]
const digest = (data) => createHash('sha256').update(data).digest('hex')
await mkdir('models', { recursive: true })
await Promise.all(
  assets.map(async ([name, base, hash, remote = name]) => {
    const path = 'models/' + name
    const existing = await readFile(path).catch(() => null)
    if (existing && digest(existing) === hash) return
    for (let i = 0; i < 3; i++) {
      try {
        const response = await fetch(base + remote, { signal: AbortSignal.timeout(60000) })
        if (!response.ok) throw new Error(name + ' fetch returned ' + response.status)
        const data = Buffer.from(await response.arrayBuffer())
        if (digest(data) !== hash) throw new Error(name + ' checksum mismatch')
        await writeFile(path, data)
        return
      } catch (error) {
        if (i === 2) throw error
        await new Promise((resolve) => setTimeout(resolve, 1500 * (i + 1)))
      }
    }
  }),
)
