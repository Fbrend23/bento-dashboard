import { describe, expect, it } from 'vitest'
import { parseBans } from '../src/main/monitors/bans'
import { banRows } from '../src/shared/bans'

const report = JSON.stringify({
  generatedAt: 1000,
  jails: [{ name: 'npm-scan', banned: 2, last24h: 3 }],
  recent: [{ at: 990, jail: 'npm-scan', ip: '192.0.2.1' }]
})

describe('parseBans', () => {
  it('reads a fresh report', () => {
    const bans = parseBans(`1100\n${report}\n`)
    expect(bans?.stale).toBe(false)
    expect(banRows(bans!)).toEqual([
      { label: 'Bans npm-scan', value: '3 sur 24 h · 2 en cours' },
      { label: 'Dernier ban', value: '192.0.2.1 (npm-scan)' }
    ])
  })

  it('flags an old report instead of showing its figures', () => {
    expect(banRows(parseBans(`5000\n${report}\n`)!)).toEqual([
      { label: 'Bans fail2ban', value: 'Données périmées' }
    ])
  })

  it.each(['', '1100\n', '1100\nnot json', '1100\nnull', '1100\n{"generatedAt":1,"jails":[{}]}'])(
    'ignores unreadable output %j',
    (output) => {
      expect(parseBans(output)).toBeUndefined()
    }
  )
})
