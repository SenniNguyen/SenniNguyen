import { writeFile, rename, mkdir } from 'node:fs/promises'
import { setTimeout as sleep } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { existsSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import assert from 'node:assert/strict'
import { config, json } from './lib/utils.mjs'
import { iso, rangeStart, validateData, meaningful } from './lib/data.mjs'

const pageInfo = 'pageInfo{hasNextPage endCursor}'
const languageFields = `${pageInfo} edges{size node{name}}`
const query = `query($login:String!,$from:DateTime!,$to:DateTime!,$after:String,$first:Boolean!){
  user(login:$login){
    login
    followers @include(if:$first){totalCount}
    pinnedItems(first:6,types:[REPOSITORY]) @include(if:$first){nodes{... on Repository{nameWithOwner isPrivate}}}
    contributionsCollection(from:$from,to:$to) @include(if:$first){
      totalCommitContributions totalIssueContributions totalPullRequestContributions
      contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}
    }
    repositories(first:30,after:$after,ownerAffiliations:[OWNER],privacy:PUBLIC,orderBy:{field:NAME,direction:ASC}){
      totalCount ${pageInfo} nodes{
        name description isFork isPrivate stargazerCount primaryLanguage{name}
        repositoryTopics(first:100){nodes{topic{name}}}
        languages(first:100){${languageFields}}
      }
    }
  }
}`
const more = `query($login:String!,$name:String!,$after:String!){
  repository(owner:$login,name:$name){languages(first:100,after:$after){${languageFields}}}
}`
async function request(query, variables) {
  for (let i = 0; i < 4; i++) {
    let response, payload
    try {
      response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(30000),
        headers: {
          authorization: 'Bearer ' + process.env.GITHUB_TOKEN,
          'content-type': 'application/json',
        },
        body: JSON.stringify({ query, variables }),
      })
      payload = await response.json()
    } catch {
      await sleep(1000 * 2 ** i)
      continue
    }
    if (response.ok && !payload.errors?.length && payload.data) return payload.data
    const limited =
      response.status === 429 ||
      response.headers.get('x-ratelimit-remaining') === '0' ||
      payload.errors?.some((e) => e.type === 'RATE_LIMITED') ||
      response.headers.has('retry-after')
    if (!limited && response.status < 500)
      throw Error('GitHub rejected the GraphQL request. Check account and token access.')
    const wait =
      Number(response.headers.get('retry-after')) ||
      (limited
        ? Math.max(5, Number(response.headers.get('x-ratelimit-reset')) - Date.now() / 1000 + 2)
        : 2 ** i)
    if (wait > 90) throw Error('GitHub rate limit reached. Retry after reset.')
    await sleep(wait * 1000)
  }
  throw Error('GitHub unavailable after retries.')
}
function next(page, seen) {
  assert.equal(typeof page.hasNextPage, 'boolean')
  if (!page.hasNextPage) return null
  assert(page.endCursor && !seen.has(page.endCursor))
  seen.add(page.endCursor)
  return page.endCursor
}
export async function collect(call = request, end = iso(Date.now())) {
  const login = config.username,
    from = rangeStart(end) + 'T00:00:00Z',
    to = end + 'T23:59:59Z'
  let after = null,
    profile,
    expected
  const repositories = [],
    seen = new Set()
  do {
    const { user } = await call(query, { login, from, to, after, first: !after })
    assert.equal(user.login, login)
    const repos = user.repositories
    if (!after) {
      profile = user
      expected = repos.totalCount
    }
    for (const r of repos.nodes) {
      assert.equal(r.isPrivate, false)
      const languages = Object.create(null),
        cursors = new Set()
      let page = r.languages
      while (true) {
        for (const e of page.edges) languages[e.node.name] = e.size
        const cursor = next(page.pageInfo, cursors)
        if (!cursor) break
        page = (await call(more, { login, name: r.name, after: cursor })).repository.languages
      }
      repositories.push({
        name: r.name,
        fork: r.isFork,
        stars: r.stargazerCount,
        description: r.description,
        topics: r.repositoryTopics.nodes.map((n) => n.topic.name).sort(),
        primary: r.primaryLanguage?.name ?? null,
        languages: Object.fromEntries(Object.entries(languages).sort()),
      })
    }
    after = next(repos.pageInfo, seen)
  } while (after)
  assert.equal(repositories.length, expected)
  const c = profile.contributionsCollection,
    cal = c.contributionCalendar
  const days = cal.weeks
    .flatMap((w) => w.contributionDays)
    .filter((d) => d.date >= from.slice(0, 10) && d.date <= end)
    .map((d) => [d.date, d.contributionCount])
  assert.equal(days.at(-1)?.[0], end)
  return validateData({
    source: 'graphql',
    username: login,
    followers: profile.followers.totalCount,
    pinned: profile.pinnedItems.nodes.filter((r) => r.isPrivate === false).map((r) => r.nameWithOwner),
    commits: c.totalCommitContributions,
    prs: c.totalPullRequestContributions,
    issues: c.totalIssueContributions,
    days,
    total: cal.totalContributions,
    repositories,
  })
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.env.GITHUB_TOKEN)
    console.log(
      'No GITHUB_TOKEN. Keeping saved data. Render uses labeled samples only if the snapshot is missing.',
    )
  else
    try {
      const data = await collect()
      await mkdir('profile/data', { recursive: true })
      const file = 'profile/data/github.json'
      const scheduled = process.env.GITHUB_EVENT_NAME === 'schedule'
      if (
        scheduled &&
        existsSync(file) &&
        isDeepStrictEqual(meaningful(validateData(json(file))), meaningful(data))
      ) {
        console.log('No new or expired activity. Keeping the dated snapshot.')
      } else {
        await writeFile(file + '.tmp', JSON.stringify(data, null, 2) + '\n')
        await rename(file + '.tmp', file)
        console.log('Verified and saved public GitHub data.')
      }
    } catch (e) {
      console.error(
        e.message.startsWith('GitHub ')
          ? e.message
          : 'Invalid or incomplete response, or snapshot write failure. Existing data preserved.',
      )
      process.exitCode = 1
    }
}
