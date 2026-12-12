const { spawnSync } = require('node:child_process')
const { mkdtempSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs')
const path = require('node:path')

const runs = Number(process.argv[2] ?? 3)
if (!Number.isSafeInteger(runs) || runs < 1) throw new Error('Use npm run stability -- 3')

mkdirSync('output', { recursive: true })
const root = mkdtempSync('output/stability-')
const failed = new Set()
const history = new Map()
for (let i = 1; i <= runs; i++) {
  const output = path.join(root, String(i))
  console.log(`Run ${i}/${runs} — ${output}`)
  const result = spawnSync(process.execPath, [
    'node_modules/codeceptjs/bin/codecept.js', 'run', '--shuffle',
    '-R', 'xunit', '-O', 'output=' + path.join(output, 'results.xml')
  ], {
    stdio: 'inherit',
    env: { ...process.env, SHOW: '0', TRACE: '1', CODECEPT_OUTPUT: output }
  })
  if (result.error) throw result.error
  try {
    const report = JSON.parse(readFileSync(path.join(output, 'result.json'), 'utf8'))
    if (!report.tests.length) throw new Error('No scenarios executed')
    if (result.status !== 0 || report.hasFailed) failed.add(i)
    for (const test of report.tests) {
      const name = [test.parent?.title, test.title].filter(Boolean).join(' / ').trim()
      if (!history.has(name)) history.set(name, Array(runs).fill('missing'))
      history.get(name)[i - 1] = test.state
    }
  } catch (error) {
    failed.add(i)
    console.error(`Run ${i}: ${error.message}`)
  }
}
const scenarios = Array.from(history, ([name, states]) => ({
  name, states, intermittent: states.includes('passed') && states.includes('failed'),
  failures: states.filter(state => state === 'failed').length
}))
for (const { states } of scenarios) {
  states.forEach((state, index) => {
    if (state !== 'passed') failed.add(index + 1)
  })
}
const intermittent = scenarios.filter(test => test.intermittent)
for (const test of intermittent) console.warn('Possible flake:', test.name, test.states)
console.log(`Mixed results: ${intermittent.length}/${scenarios.length} scenarios`)
const browser = process.env.BROWSER || 'chromium'
const failedRuns = [...failed].sort((a, b) => a - b)
const summary = { browser, runs, failed: failedRuns, mixed: intermittent.length, scenarios }
writeFileSync(path.join(root, 'summary.json'), JSON.stringify(summary, null, 2))
writeFileSync(path.join(root, 'summary.txt'),
  `${browser}: ${intermittent.length}/${scenarios.length} mixed, ${failed.size}/${runs} failed runs`)
console.log(`Failed runs: ${failed.size}/${runs}. Reports: ${root}`)
if (failed.size) {
  console.error('Check runs:', failedRuns.join(', '))
  process.exitCode = 1
}
