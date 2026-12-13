const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { evaluate, parseJUnit } = require('./execution')
const dashboard = require('./dashboard')

const json = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const { requirements } = json('output/quality/coverage.json')
const matrix = process.env.BROWSER === 'ALL' || process.env.STABILITY === 'true'
const browsers = matrix ? ['chromium', 'firefox', 'webkit'] : [process.env.BROWSER || 'chromium']
const rounds = process.env.STABILITY === 'true' ? Number(process.env.STABILITY_RUNS) : 0
const smoke = !rounds && process.env.SUITE === 'smoke'
const runs = []
const issues = []
const dir = 'output/reports'
fs.mkdirSync(dir, { recursive: true })
const staging = fs.mkdtempSync('output/allure-input-')
const severity = { critical: 'critical', high: 'normal', medium: 'minor', low: 'trivial' }

function collect(folder, browser, expected, layer = 'e2e') {
  const raw = folder + '/allure-results'
  const files = fs.readdirSync(raw)
  const results = files.filter(f => f.endsWith('-result.json'))
  if (results.length !== expected) issues.push(browser + ': Allure and JUnit counts differ. Use a fresh output directory.')
  for (const file of files.filter(f => f.includes('-attachment.'))) {
    fs.copyFileSync(raw + '/' + file, staging + '/' + file)
  }
  const tests = json(folder + '/result.json').tests
  for (const file of results) {
    const data = json(raw + '/' + file)
    data.historyId += ':' + browser
    data.parameters.push({ name: 'Layer', value: layer })
    if (layer === 'e2e') data.parameters.push({ name: 'Browser', value: browser })
    data.labels.unshift({ name: 'epic', value: layer })
    data.labels.push({ name: 'suite', value: browser })
    for (const tag of data.labels.filter(l => l.name === 'tag')) {
      if (severity[tag.value]) data.labels.push({ name: 'severity', value: severity[tag.value] })
    }
    const trace = tests.find(t => t.title === data.name)?.artifacts?.trace
    if (trace) {
      const source = data.uuid + '-attachment.zip'
      const filename = path.basename(trace.replaceAll('\\', '/'))
      const match = fs.globSync('**/*.zip', { cwd: folder }).find(f => path.basename(f) === filename)
      if (match) {
        fs.copyFileSync(path.join(folder, match), staging + '/' + source)
        data.attachments.push({ name: 'Playwright trace', type: 'application/zip', source })
      }
    }
    fs.writeFileSync(staging + '/' + file, JSON.stringify(data))
  }
}

for (const layer of ['unit', 'integration']) {
  const folder = 'output/' + layer
  const run = { name: layer, layer, results: new Map() }
  runs.push(run)
  try {
    run.results = parseJUnit(fs.readFileSync(folder + '/jenkins.xml', 'utf8'))
    collect(folder, layer, run.results.size, layer)
  } catch (error) {
    issues.push(layer + ': ' + error.message)
  }
}

for (const browser of browsers) {
  const root = matrix ? 'output/' + browser : 'output'
  const folders = rounds ? fs.globSync(root + '/stability-*') : [root]
  for (let i = 1; i <= (rounds || 1); i++) {
    const run = { name: browser + (rounds ? ' #' + i : ''), results: new Map() }
    runs.push(run)
    try {
      if (folders.length !== 1) throw new Error('Expected one stability directory')
      const folder = folders[0] + (rounds ? '/' + i : '')
      run.results = parseJUnit(fs.readFileSync(folder + (rounds ? '/results.xml' : '/jenkins.xml'), 'utf8'))
      collect(folder, browser, run.results.size)
    } catch (error) {
      issues.push(run.name + ': ' + error.message)
    }
  }
}

const report = evaluate(requirements, runs, smoke)
report.suite = rounds ? 'Stability' : smoke ? 'Smoke' : 'Regression'
report.issues = issues
if (!runs.length || !report.rows.length) issues.push('Missing run or requirement data')
try {
  const cli = spawnSync(process.execPath, ['node_modules/allure/cli.js', 'generate', staging,
    '--config', 'allurerc.json', '--clean', '-o', dir + '/allure'], { stdio: 'inherit' })
  if (cli.status !== 0 || !fs.existsSync(dir + '/allure/index.html')) issues.push('Allure generation failed')
} finally {
  fs.rmSync(staging, { recursive: true, force: true })
}
if (issues.length && report.recommendation !== 'Block release') report.recommendation = 'Review required'
fs.writeFileSync(dir + '/risk.html', dashboard(report))
fs.writeFileSync(dir + '/risk.json', JSON.stringify(report, null, 2))
fs.writeFileSync(dir + '/summary.txt', report.suite + ' | ' + report.recommendation + '\n')
console.log(report.recommendation)
for (const issue of issues) console.error(issue)
if (issues.length || report.rows.some(row => ['Failed', 'Incomplete'].includes(row.status))) process.exitCode = 1
