import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { config, json } from './utils.mjs'

const count = (n) => Number.isSafeInteger(n) && n >= 0
const day = 86400000
export const iso = (ms) => new Date(ms).toISOString().slice(0, 10)
export const rangeStart = (end) => iso(Date.parse(end) - 364 * day)
export function validateData(d) {
  assert(['sample', 'graphql', 'github-public'].includes(d.source))
  assert(/^[a-z\d-]+$/i.test(d.username))
  assert([d.followers, d.commits, d.prs, d.issues, d.total].every(count))
  assert(Array.isArray(d.pinned) && d.pinned.every((name) => typeof name === 'string'))
  assert(Array.isArray(d.repositories))
  const names = new Set()
  for (const r of d.repositories) {
    assert(
      /^[\w.-]+$/.test(r.name) && !names.has(r.name) && typeof r.fork === 'boolean' && count(r.stars),
    )
    names.add(r.name)
    assert(
      (r.description === null || typeof r.description === 'string') &&
        (r.primary === null || typeof r.primary === 'string'),
    )
    assert(Array.isArray(r.topics) && r.topics.every((s) => typeof s === 'string'))
    assert(
      r.languages &&
        typeof r.languages === 'object' &&
        !Array.isArray(r.languages) &&
        Object.values(r.languages).every(count),
    )
  }
  assert.equal(d.days.length, 365)
  let total = 0
  for (const [i, [date, n]] of d.days.entries()) {
    assert(count(n) && date === iso(Date.parse(d.days[0][0]) + day * i))
    total += n
  }
  assert(d.days.at(-1)[0] <= iso(Date.now()), 'Future snapshot date')
  assert.equal(total, d.total)
  return d
}
export function loadData() {
  const file = 'profile/data/github.json'
  const d = validateData(json(existsSync(file) ? file : 'profile/samples/github.json'))
  if (d.source !== 'sample')
    assert.equal(d.username, config.username, 'Fetch the new account before rendering')
  return d
}
export function summary(d) {
  const owned = d.repositories.filter((r) => !r.fork)
  const bytes = new Map()
  for (const r of owned)
    for (const [lang, n] of Object.entries(r.languages)) bytes.set(lang, (bytes.get(lang) || 0) + n)
  return {
    stats: [d.commits, d.prs, d.issues, owned.reduce((v, r) => v + r.stars, 0), owned.length],
    languages: allocate([...bytes]),
  }
}
export function allocate(entries) {
  const sorted = entries.filter(([, n]) => n > 0).sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
  if (!sorted.length) return []
  const total = sorted.reduce((a, [, n]) => a + n, 0)
  if (sorted.length > 5)
    sorted.push([config.labels.other, sorted.splice(5).reduce((a, [, n]) => a + n, 0)])
  const rows = sorted.map(([name, n]) => ({
    name,
    pct: (100 * n) / total,
    cells: Math.floor((100 * n) / total),
  }))
  const left = 100 - rows.reduce((a, r) => a + r.cells, 0)
  for (const r of [...rows].sort((a, b) => b.pct - b.cells - (a.pct - a.cells)).slice(0, left)) r.cells++
  return rows
}
export function streaks(days, today = iso(Date.now())) {
  const valid = days.filter(([date]) => date <= today)
  let run = [],
    longest = []
  for (const [date, n] of valid) {
    if (n) {
      if (run.length && Date.parse(date) - Date.parse(run.at(-1)) !== day) run = []
      run.push(date)
      if (run.length > longest.length) longest = run
    } else if (date !== today) run = []
  }
  return { current: run, longest, total: valid.reduce((s, [, n]) => s + n, 0) }
}

// Keep the last dated snapshot on quiet scheduled runs. Expiring activity
// and the end of a streak still count as changes even without new events.
export function meaningful(data) {
  const { days, ...rest } = data
  return {
    ...rest,
    active: days.filter(([, n]) => n > 0),
    current: streaks(days, days.at(-1)[0]).current,
  }
}
