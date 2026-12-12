export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function check(condition, message, status = 400) {
  if (!condition) throw new HttpError(status, message)
}

export function place(input) {
  const value = (input ?? '').trim().normalize()
  check(/^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,59}$/u.test(value), 'Enter a city name using 2–60 characters.')
  return value
}

export async function upstream(url, options = {}, timeout = 12000) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(timeout),
    redirect: 'error',
    ...options,
  })
  check(response.ok, 'The data provider is temporarily unavailable. Please retry.', 502)
  return response
}

// Coalesce concurrent reads, including React development remounts. Never cache a rejected request.
const reads = new Map()
export function cached(key, seconds, get) {
  const now = Date.now()
  const hit = reads.get(key)
  if (hit && hit.until > now) return hit.promise
  if (reads.size >= 250) reads.delete(reads.keys().next().value)
  const promise = Promise.resolve()
    .then(get)
    .catch((error) => {
      if (reads.get(key)?.promise === promise) reads.delete(key)
      throw error
    })
  reads.set(key, { promise, until: now + seconds * 1000 })
  return promise
}

const limits = new Map()
export function limit(ip, expensive, now = Date.now()) {
  const key = (expensive ? 'post:' : 'get:') + ip
  let bucket = limits.get(key)
  if (!bucket || bucket.until <= now) {
    if (limits.size >= 5000) limits.delete(limits.keys().next().value)
    bucket = { count: 0, until: now + 60000 }
    limits.set(key, bucket)
  }
  check(++bucket.count <= (expensive ? 12 : 100), 'Too many requests. Retry in one minute.', 429)
}
