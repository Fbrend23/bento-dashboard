// First step of `npm run release:win`: refuses to go on unless the code here is exactly the pushed
// version tag. It runs before `npm ci`, so it only uses Node itself.

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { planBuild } from './release-plan.mjs'

const pkg = JSON.parse(readFileSync('package.json', 'utf-8'))
const git = (...args) => execFileSync('git', args, { encoding: 'utf-8' })

const plan = planBuild({
  version: pkg.version,
  changes: git('status', '--porcelain'),
  head: git('rev-parse', 'HEAD'),
  remoteTagRefs: git('ls-remote', '--tags', 'origin')
})

if (!plan.ok) {
  console.error(`\nPublication annulée : ${plan.error}`)
  process.exit(1)
}

console.log(`Le code correspond au tag ${plan.tag}.`)
