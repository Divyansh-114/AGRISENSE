import { cached, check, upstream } from './http.js'

// Read one public ThingSpeak entry. Keep provider labels and timestamps, never infer units.
export function sensor(id) {
  check(/^[1-9]\d{0,8}$/.test(id), 'Enter a numeric public ThingSpeak channel ID.')
  return cached('sensor:' + id, 60, async () => {
    const res = await upstream('https://api.thingspeak.com/channels/' + id + '/feeds.json?results=1')
    const result = await res.json()
    const { channel, feeds } = result ?? {}
    const last = feeds?.[0]
    check(
      String(channel?.id) === id && last?.created_at && Number.isFinite(Date.parse(last.created_at)),
      'No public readings available for this channel.',
      404,
    )
    const fields = Object.entries(channel)
      .filter(([name]) => /^field[1-8]$/.test(name))
      .map(([name, label]) => ({
        name,
        label: String(label).slice(0, 100),
        value: last[name]?.trim()?.slice(0, 100) || null,
      }))
    check(fields.length, 'This channel has no labeled fields.', 404)
    return {
      id,
      name: channel.name,
      lastSync: last.created_at,
      fields,
      source: 'https://thingspeak.mathworks.com/channels/' + id,
    }
  })
}
