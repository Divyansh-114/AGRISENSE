import { useEffect, useState } from 'react'

export default async function api(path, body, signal) {
  const form = body instanceof FormData
  const timeout = AbortSignal.timeout(55000)
  const res = await fetch('/api/' + path, {
    method: body ? 'POST' : 'GET',
    signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
    headers: body && !form ? { 'Content-Type': 'application/json' } : {},
    body: form ? body : JSON.stringify(body),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok || !json || !('data' in json))
    throw new Error(json?.message || 'Unable to load data. Try again shortly.')
  return json.data
}

export function useData(path) {
  const [request, setRequest] = useState({})
  const [count, retry] = useState(0)
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    const save = (state) => {
      if (!controller.signal.aborted) setRequest({ path, count, ...state })
    }
    api(path, undefined, controller.signal).then(
      (data) => save({ data }),
      (e) => save({ error: e.message }),
    )
    return () => controller.abort()
  }, [path, count])
  const ready = path && request.path === path && request.count === count
  return { ...(ready ? request : {}), loading: !!path && !ready, retry: () => retry((x) => x + 1) }
}
