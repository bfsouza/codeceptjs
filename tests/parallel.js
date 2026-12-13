const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { XMLBuilder } = require('fast-xml-parser')
const { features } = require('../scripts/quality')
const { config } = require('../codecept.conf')
const { key } = require('../scripts/execution')

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'))

function junit(expected, tests, allure) {
  const pending = new Set(expected.map(t => key(t.file, t.title)))
  if (!pending.size || pending.size !== expected.length) throw new Error('Empty or duplicate Gherkin selection')
  const results = new Map()
  for (const test of tests) {
    const id = key(test.parent.file, test.title)
    if (!pending.delete(id)) throw new Error('Unexpected or duplicate worker result: ' + id)
    results.set(id, test)
  }

  let failures = 0
  const testcase = expected.map(({ file, title }) => {
    const test = results.get(key(file, title))
    const row = {
      '@_classname': test?.parent.title || path.basename(file),
      '@_name': test?.title || title,
      '@_file': file,
      '@_time': (test?.duration || 0) / 1000
    }
    const matches = allure.filter(item => item.name === test?.title)
    let error
    if (!test) error = 'Missing worker result'
    else if (matches.length !== 1) error = 'Missing or duplicate Allure result'
    else if (test.state !== 'passed' || matches[0].status !== 'passed') {
      error = matches[0].statusDetails?.message || 'Unexpected test state: ' + test.state
    }
    if (error) {
      failures++
      row.failure = { '@_message': error, '#text': matches[0]?.statusDetails?.trace || error }
    }
    return row
  })
  const suite = { '@_name': 'CodeceptJS E2E', '@_tests': testcase.length, '@_failures': failures,
    '@_errors': 0, '@_skipped': 0, testcase }
  const xml = new XMLBuilder({ ignoreAttributes: false, format: true }).build({ testsuite: suite })
  return { xml, failures }
}

function run() {
  const workers = process.env.WORKERS ?? '2'
  if (!/^[1-4]$/.test(workers)) throw new Error('WORKERS must be 1, 2, 3 or 4')
  const suite = process.env.SUITE || 'e2e'
  if (!['smoke', 'e2e', 'regression', 'test'].includes(suite)) throw new Error('Unknown suite: ' + suite)
  const smoke = suite === 'smoke'
  const expected = features(config).filter(test => !smoke || test.tags.includes('@smoke'))
  if (!expected.length) throw new Error('No E2E scenarios selected')
  const count = Math.min(Number(workers), expected.length)
  const folder = config.output
  fs.mkdirSync(folder, { recursive: true })
  const raw = path.join(folder, 'allure-results')
  const result = path.join(folder, 'result.json')
  const report = path.join(folder, 'jenkins.xml')
  const previous = [raw, result, report].filter(file => fs.existsSync(file))
  if (previous.length) {
    const backup = fs.mkdtempSync(path.join(folder, 'previous-'))
    for (const file of previous) fs.renameSync(file, path.join(backup, path.basename(file)))
  }
  const args = count === 1 ? ['run'] : ['run-workers', String(count), '--by', 'test']
  args.push('-R', 'dot')
  if (smoke) args.push('--grep', '@smoke')
  const child = spawnSync(process.execPath, ['node_modules/codeceptjs/bin/codecept.js', ...args], { stdio: 'inherit' })
  if (child.error) throw child.error
  const data = fs.existsSync(result) ? read(result) : { tests: [] }
  const allure = fs.existsSync(raw) ? fs.readdirSync(raw).filter(f => f.endsWith('-result.json'))
    .map(f => read(path.join(raw, f))) : []
  const { xml, failures } = junit(expected, data.tests, allure)
  fs.writeFileSync(report, xml)
  console.log('Verified ' + expected.length + ' scenarios across ' + count + ' worker(s), failures: ' + failures)
  if (child.status !== 0 || data.hasFailed || failures || allure.length !== expected.length) process.exitCode = 1
}

if (require.main === module) run()
module.exports = { junit }
