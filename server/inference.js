import * as ort from 'onnxruntime-node'
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Tokenizer } from '@huggingface/tokenizers'
import { check, HttpError } from './http.js'

const file = (name) => join(process.cwd(), 'models', name)
const json = (name) => JSON.parse(readFileSync(file(name), 'utf8'))
const sessions = new Map()
function session(name) {
  if (!sessions.has(name)) {
    const run = ort.InferenceSession.create(file(name), {
      intraOpNumThreads: 1,
      interOpNumThreads: 1,
      executionProviders: ['cpu'],
    })
    sessions.set(
      name,
      run.catch((error) => {
        sessions.delete(name)
        throw error
      }),
    )
  }
  return sessions.get(name)
}

export async function classify(image) {
  check(image && typeof image.arrayBuffer === 'function' && image.size > 0, 'Select one leaf photo.')
  check(image.size <= 4000000, 'The maximum image size is 4 MB.', 413)
  check(['image/jpeg', 'image/png'].includes(image.type), 'Use JPEG or PNG.', 415)
  const config = json('training_config.json')
  const n = config.img_size
  const input = sharp(Buffer.from(await image.arrayBuffer()), {
    limitInputPixels: 16000000,
    failOn: 'warning',
  })
  let pixels
  try {
    const meta = await input.metadata()
    check(
      image.type === 'image/' + meta.format && (meta.pages ?? 1) === 1,
      'Image format does not match its type.',
      415,
    )
    check(Math.min(meta.width, meta.height) >= 96, 'Photo must be at least 96 pixels on each side.', 422)
    const inset = (256 - n) / 2
    pixels = await input
      .rotate()
      .resize(256, 256, { fit: 'cover', position: 'centre', kernel: 'linear' })
      .extract({ top: inset, left: inset, width: n, height: n })
      .removeAlpha()
      .toColourspace('srgb')
      .raw()
      .toBuffer()
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(
      422,
      'Cannot decode the photo. Use an undamaged JPEG or PNG up to 16 megapixels.',
    )
  }
  const tensor = new Float32Array(n * n * 3)
  for (let i = 0; i < n * n; i++)
    for (let c = 0; c < 3; c++) {
      tensor[c * n * n + i] =
        (pixels[i * 3 + c] / 255 - config.normalize_mean[c]) / config.normalize_std[c]
    }
  const model = await session('model.onnx')
  const { logits } = await model.run({ input: new ort.Tensor('float32', tensor, [1, 3, n, n]) })
  const max = Math.max(...logits.data)
  const weights = Array.from(logits.data, (x) => Math.exp(x - max))
  const sum = weights.reduce((a, b) => a + b, 0)
  check(sum > 0 && weights.length === config.class_names.length, 'Invalid classifier output.', 502)
  const ranked = config.class_names
    .map((label, i) => ({
      label,
      diseaseName: label.replace(/_+/g, ' '),
      confidence: Number(((weights[i] * 100) / sum).toFixed(2)),
    }))
    .sort((a, b) => b.confidence - a.confidence)
  return { ...ranked[0], alternatives: ranked.slice(1, 3), model: 'imaflower/plantvillage-mobilenetv3' }
}

let tokenizer
export async function embed(sentence) {
  tokenizer ??= new Tokenizer(json('tokenizer.json'), json('tokenizer_config.json'))
  const { ids } = tokenizer.encode(sentence)
  check(ids.length <= 160, 'Use a shorter question.')
  const vector = (xs) => new ort.Tensor('int64', BigInt64Array.from(xs, BigInt), [1, ids.length])
  const model = await session('minilm.onnx')
  const output = await model.run({
    input_ids: vector(ids),
    attention_mask: vector(ids.map(() => 1)),
    token_type_ids: vector(ids.map(() => 0)),
  })
  const hidden = output.last_hidden_state.data
  const result = new Float32Array(384)
  for (let i = 0; i < hidden.length; i++) result[i % 384] += hidden[i]
  const length = Math.hypot(...result)
  return result.map((x) => x / length)
}
