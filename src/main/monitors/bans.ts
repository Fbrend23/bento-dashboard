import type { BanReport } from '@shared/monitors'

/** The export runs every 5 minutes: three missed runs make it stale. */
const STALE_AFTER_S = 15 * 60

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0

/** First line: the server clock in seconds. Then the JSON of /var/lib/homelab/bans.json. */
export function parseBans(output: string): BanReport | undefined {
  const newline = output.indexOf('\n')
  const now = Number(output.slice(0, newline))
  if (newline < 0 || !Number.isFinite(now)) return undefined
  try {
    const data = JSON.parse(output.slice(newline + 1))
    if (!isCount(data?.generatedAt) || !Array.isArray(data.jails)) return undefined
    const jails: BanReport['jails'] = []
    for (const jail of data.jails) {
      if (typeof jail?.name !== 'string' || !isCount(jail.banned) || !isCount(jail.last24h)) {
        return undefined
      }
      jails.push({ name: jail.name, banned: jail.banned, last24h: jail.last24h })
    }
    const last = data.recent?.[0]
    return {
      stale: now - data.generatedAt > STALE_AFTER_S,
      jails,
      lastBan:
        typeof last?.jail === 'string' && typeof last?.ip === 'string'
          ? { jail: last.jail, ip: last.ip }
          : null
    }
  } catch {
    return undefined
  }
}
