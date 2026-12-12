import { mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
await mkdir('.local', { recursive: true })
const base = 'https://raw.githubusercontent.com/spMohanty/PlantVillage-Dataset/master/raw/color/'
for (const [name, path, hash] of [
  [
    'leaf',
    'Tomato___healthy/000146ff-92a4-4db6-90ad-8fce2ae4fddd___GH_HL%20Leaf%20259.1.JPG',
    'a294299b0518a50ebc275c0ec4519b022cab8b34735039f6c2a089a911f6964e',
  ],
  [
    'potato',
    'Potato___Late_blight/0051e5e8-d1c4-4a84-bf3a-a426cdad6285___RS_LB%204640.JPG',
    '96baa8bba4a2397887e94753a8908e35108a88a1c4715c7eab259a3bfae00b27',
  ],
  [
    'pepper',
    'Pepper%2C_bell___Bacterial_spot/0022d6b7-d47c-4ee2-ae9a-392a53f48647___JR_B.Spot%208964.JPG',
    'a3ff41a119c785e4e37683880c47456ae2a4c27f37538072a08f2103dde2108d',
  ],
]) {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(20000) })
  const bytes = Buffer.from(await response.arrayBuffer())
  if (!response.ok || createHash('sha256').update(bytes).digest('hex') !== hash)
    throw new Error('Unexpected image for ' + name)
  await writeFile('.local/' + name + '.jpg', bytes)
}
