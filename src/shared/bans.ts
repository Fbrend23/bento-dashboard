import type { BanReport } from './monitors'

/** The rows shown by both the desktop app and the phone page. */
export function banRows(bans: BanReport): { label: string; value: string }[] {
  if (bans.stale) return [{ label: 'Bans fail2ban', value: 'Données périmées' }]
  const rows = bans.jails.map((jail) => ({
    label: `Bans ${jail.name}`,
    value: `${jail.last24h} sur 24 h · ${jail.banned} en cours`
  }))
  if (bans.lastBan) {
    rows.push({ label: 'Dernier ban', value: `${bans.lastBan.ip} (${bans.lastBan.jail})` })
  }
  return rows
}
