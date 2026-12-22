import { test } from 'node:test'
import assert from 'node:assert/strict'
import { meaningful, allocate, streaks, validateData, summary } from './lib/data.mjs'
import { collect } from './fetch.mjs'
import { config, json } from './lib/utils.mjs'
import { generate } from './render.mjs'
import { validateSvg } from './validate.mjs'
const sample = validateData(json('profile/samples/github.json'))

test('largest remainders and other group', () => {
  assert.deepEqual(allocate([]), [])
  for (let n = 1; n <= 25; n++) {
    const rows = allocate(Array.from({ length: n }, (_, i) => ['lang' + i, i + 1]))
    assert.equal(rows.length, Math.min(6, n))
    assert.equal(
      rows.reduce((s, r) => s + r.cells, 0),
      100,
    )
  }
})
test('streak ignores the future and keeps yesterday until today ends', () => {
  const days = [1, 2, 0, 4, 0, 1].map((n, i) => ['2026-01-0' + (i + 1), n])
  const s = streaks(days, '2026-01-05')
  assert.equal(s.total, 7)
  assert.deepEqual(s.current, ['2026-01-04'])
  assert.equal(s.longest.length, 2)
  assert.equal(streaks(days.slice(0, 5), '2026-01-06').current.length, 0)
  assert.equal(streaks([]).total, 0)
})
test('rejects broken snapshots', () => {
  assert.throws(() => validateData({ ...sample, days: sample.days.slice(1) }))
  assert.throws(() => validateData({ ...sample, commits: null }))
  assert.throws(() => validateData({ ...sample, total: 0 }))
})
test('GraphQL pagination, public pins, forks and language pages', async () => {
  const info = (more) => ({ hasNextPage: more, endCursor: more ? 'next' : null })
  const languages = (more) => ({
    pageInfo: info(more),
    edges: [{ node: { name: more ? 'Rust' : 'JavaScript' }, size: 13 }],
  })
  const mock = async (_, v) => {
    if (v.name) return { repository: { languages: languages(false) } }
    return {
      user: {
        login: config.username,
        followers: { totalCount: 1 },
        pinnedItems: { nodes: [{ isPrivate: true }, { nameWithOwner: 'test/b', isPrivate: false }] },
        contributionsCollection: {
          totalCommitContributions: 1,
          totalIssueContributions: 2,
          totalPullRequestContributions: 3,
          contributionCalendar: {
            totalContributions: sample.total,
            weeks: [
              {
                contributionDays: sample.days.map(([date, contributionCount]) => ({
                  date,
                  contributionCount,
                })),
              },
            ],
          },
        },
        repositories: {
          totalCount: 2,
          pageInfo: info(v.first),
          nodes: [
            {
              isPrivate: false,
              isFork: !v.first,
              name: v.first ? 'b' : 'fork',
              description: null,
              stargazerCount: 2,
              primaryLanguage: null,
              repositoryTopics: { nodes: [] },
              languages: languages(v.first),
            },
          ],
        },
      },
    }
  }
  const d = await collect(mock, sample.days.at(-1)[0])
  assert.deepEqual(d.pinned, ['test/b'])
  assert.deepEqual(summary(d).stats, [1, 3, 2, 2, 1])
  assert.deepEqual(
    summary(d).languages.map((r) => r.cells),
    [50, 50],
  )
  await assert.rejects(collect(async () => ({ user: null })))
})
test('sample renders independently, labels each data card, preserves all links', async () => {
  const files = await generate(sample)
  for (const [file, svg] of files) {
    if (!file.endsWith('.svg')) continue
    validateSvg(file, svg)
    assert.equal(
      svg.includes('>Sample data</text>'),
      /\/(stats|languages|streak|project-.*)\.svg$/.test(file),
    )
  }
})

test('scheduled refresh skips padding but keeps streak and expiry changes', () => {
  const active = ['2026-02-01', 3],
    quiet = ['2026-02-02', 0],
    next = ['2026-02-03', 0]
  const value = (...days) => meaningful({ days })
  assert.deepEqual(value(quiet), value(next))
  assert.deepEqual(value(active), value(active, quiet))
  assert.notDeepEqual(value(active, quiet), value(active, quiet, next))
  assert.notDeepEqual(value(active, quiet, next), value(quiet, next))
})
test('invalid markup or external references fail validation', async () => {
  const svg = (await generate(sample)).get('profile/cards/dark/stats.svg')
  if (!svg) return
  assert.throws(() => validateSvg('bad.svg', svg.replace('</svg>', '')))
  assert.throws(() =>
    validateSvg('remote.svg', svg.replace('</svg>', '<path fill="url(https://example.com)"/></svg>')),
  )
})
