import { readFileSync } from 'node:fs'
import { check } from './http.js'

const fields = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
const [header, ...rows] = readFileSync('server/data/crops.csv', 'utf8').trim().split(/\r?\n/)
if (header !== fields.join(',') + ',label' || rows.length !== 2200)
  throw new Error('Unexpected crop dataset')
const records = rows.map((row) => {
  const parts = row.split(',')
  const crop = parts.pop()
  return { crop, values: parts.map(Number) }
})
const crops = [...new Set(records.map((row) => row.crop))].sort()
function ranges(rows) {
  return fields.map((_, i) => {
    const values = rows.map((row) => row.values[i])
    return [Math.min(...values), Math.max(...values)]
  })
}
const bounds = ranges(records)

export function compare(input) {
  const values = fields.map((name, i) => {
    const x = input[name]
    const [low, high] = bounds[i]
    check(
      Number.isFinite(x) && x >= low && x <= high,
      name + ' must be within the dataset range of ' + low + ' to ' + high + '.',
      422,
    )
    return x
  })
  // A transparent lookup against the unmodified reference records. No fitting or export.
  const nearest = records
    .map((row) => ({
      crop: row.crop,
      distance: row.values.reduce(
        (sum, x, i) => sum + ((x - values[i]) / (bounds[i][1] - bounds[i][0])) ** 2,
        0,
      ),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 15)
  const matches = new Map()
  for (const row of nearest) matches.set(row.crop, (matches.get(row.crop) || 0) + 1)
  const [[crop, count]] = [...matches].sort((a, b) => b[1] - a[1])
  const target = input.crop ?? crop
  check(crops.includes(target), 'Unknown comparison crop.')
  const limits = ranges(records.filter((row) => row.crop === target))
  const parameters = fields.map((name, i) => {
    const [low, high] = limits[i]
    return {
      name,
      current: values[i],
      low,
      high,
      status: values[i] < low ? 'Below' : values[i] > high ? 'Above' : 'Within',
    }
  })
  return {
    crop,
    count,
    total: nearest.length,
    crops,
    target,
    parameters,
    source: 'https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset',
  }
}
