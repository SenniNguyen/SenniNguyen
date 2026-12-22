import { mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { canvas } from './lib/svg.mjs'
import { config, escape } from './lib/utils.mjs'
import { loadData, summary } from './lib/data.mjs'
import { header } from './components/header.mjs'
import { about, bio } from './components/about.mjs'
import { stack } from './components/stack.mjs'
import { stats } from './components/stats.mjs'
import { languages } from './components/languages.mjs'
import { streak } from './components/streak.mjs'
import { project } from './components/projects.mjs'
import { link, payment } from './components/links.mjs'
import { footer } from './components/footer.mjs'

function picture(name, width, alt, url) {
  const image = `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/dark/${name}.svg"><img src="profile/cards/light/${name}.svg" width="${width}%" alt="${escape(alt)}"></picture>`
  if (!url) return image
  if (!/^(https:\/\/|mailto:)[^\s]+$/i.test(url)) throw Error('Use https or mailto for links')
  return `<a href="${escape(url)}">${image}</a>`
}
export async function generate(data) {
  const sample = data.source === 'sample'
  const state = { ...summary(data), sample, days: data.days }
  const heading = (id) => (ctx) => [1280, 88, ctx.heading(id), config.headings[id].join(' ')]
  const sections = {
    header: [[['header', header]]],
    bio: [[['bio', bio]]],
    about: [[['about', about]]],
    payments: [],
    stack: [[['stack', stack]]],
    metrics: [
      [
        ['stats', stats],
        ['languages', languages],
      ],
    ],
    streak: [[['streak', streak]]],
    projects: [],
    links: [],
    footer: [[['footer', footer]]],
  }
  const projects = []
  for (const options of config.projects) {
    const repo = data.repositories.find((r) => !r.fork && r.name === options.name)
    if (!repo || projects.length === 4) continue
    projects.push([
      'project-' + repo.name,
      project,
      49,
      `https://github.com/${data.username}/${repo.name}`,
      { options, repo },
    ])
  }
  if (projects.length) sections.projects.push([['projects', heading('projects')]])
  while (projects.length) sections.projects.push(projects.splice(0, 2))
  const paymentContact = config.links[config.payments?.contact]
  if (paymentContact && config.payments.banks.length)
    sections.payments.push([['payments', payment, 100, paymentContact, { options: config.payments }]])
  const links = Object.entries(config.links)
    .filter(([, url]) => url)
    .slice(0, 4)
  if (links.length)
    sections.links.push(
      [['links', heading('links')]],
      links.map(([name, url]) => ['link-' + name.toLowerCase(), link, 23, url, { name }]),
    )
  const files = new Map(),
    rows = []
  let index = 0
  for (const section of config.order) {
    for (const row of sections[section]) {
      const images = []
      for (const [name, component, width, url, props] of row) {
        for (const theme of ['dark', 'light']) {
          const ctx = canvas(theme, index)
          const args = await component(ctx, { ...state, ...props })
          if (args[4]) args[3] = 'Sample data. ' + args[3]
          files.set(`profile/cards/${theme}/${name}.svg`, await ctx.svg(...args))
          if (theme === 'dark')
            images.push(picture(name, width || (row.length > 1 ? 49 : 100), args[3], url))
        }
        index++
      }
      rows.push(`<p align="center">${images.join(' ')}</p>`)
    }
  }
  files.set('README.md', rows.join('\n\n') + '\n')
  return files
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = loadData()
  const files = await generate(data)
  for (const theme of ['dark', 'light']) await mkdir('profile/cards/' + theme, { recursive: true })
  for (const [path, contents] of files) await writeFile(path, contents)
  console.log(`${files.size - 1} cards + README (${data.source})`)
}
