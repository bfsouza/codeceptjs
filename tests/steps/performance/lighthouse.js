const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { metrics, evaluate } = require('../../../scripts/performance')

const root = path.resolve('output/performance')
const summary = []
let results

function publish() {
  const lines = ['## Lighthouse CI - median of three runs', '',
    '| Page | Profile | Metric | Median | Budget | Status |', '|---|---|---|---:|---:|---|']
  for (const row of summary) {
    for (const metric of row.metrics) {
      const limit = metric.max == null ? '>= ' + metric.min : '<= ' + metric.max
      lines.push('| ' + [row.page, row.profile, metric.name, Number(metric.median.toFixed(3)), limit, metric.status].join(' | ') + ' |')
    }
    if (row.error) lines.push('| ' + row.page + ' | ' + row.profile + ' | Collection | - | - | error |')
  }
  fs.writeFileSync(path.join(root, 'summary.json'), JSON.stringify(summary, null, 2))
  fs.writeFileSync(path.join(root, 'summary.md'), lines.join('\n') + '\n')
}

When('Lighthouse measures {string} on {string} three times', (page, profile) => {
  if (!['index.html', 'group.html'].includes(page) || !['desktop', 'mobile'].includes(profile)) {
    throw new Error('Unknown page or profile')
  }
  const folder = path.join(root, profile, page.replace('.html', ''))
  fs.mkdirSync(folder, { recursive: true })
  const settings = { onlyCategories: ['performance'], throttlingMethod: 'simulate' }
  if (profile === 'desktop') settings.preset = 'desktop'
  const collect = { staticDistDir: path.resolve('demo'), url: ['http://localhost/' + page], numberOfRuns: 3, settings }
  const config = path.join(folder, 'lighthouserc.json')
  fs.writeFileSync(config, JSON.stringify({ ci: { collect } }))
  const row = { page, profile, metrics: [] }
  summary.push(row)
  try {
    execFileSync(process.execPath, [require.resolve('@lhci/cli/src/cli.js'), 'collect', '--config=' + config],
      { cwd: folder, stdio: 'inherit' })
    const raw = path.join(folder, '.lighthouseci')
    const samples = fs.readdirSync(raw).filter(file => /^lhr-.*\.json$/.test(file)).sort().map((file, i) => {
      const report = JSON.parse(fs.readFileSync(path.join(raw, file), 'utf8'))
      const requests = report.audits['network-requests'].details.items
      const loaded = url => requests.some(item => item.url === url && item.statusCode === 200)
      if (report.runtimeError || report.configSettings.formFactor !== profile ||
        new URL(report.finalDisplayedUrl).pathname !== '/' + page || !loaded(report.finalDisplayedUrl) ||
        !loaded(new URL('workshop.js', report.finalDisplayedUrl).href)) {
        throw new Error('Invalid Lighthouse navigation for ' + page + ' on ' + profile)
      }
      for (const extension of ['json', 'html']) {
        fs.renameSync(path.join(raw, file.replace(/json$/, extension)), path.join(folder, 'run-' + (i + 1) + '.' + extension))
      }
      return metrics(report)
    })
    results = row.metrics = evaluate(samples)
  } catch (error) {
    row.error = error.message
    throw error
  } finally {
    publish()
  }
})

Then('the median metrics meet the blocking performance budgets', () => {
  for (const metric of results) console.log(metric.status, metric.name, metric.median)
  const failed = results.filter(metric => metric.status === 'error')
  if (failed.length) throw new Error('Performance budget exceeded: ' + failed.map(m => m.name).join(', '))
})
