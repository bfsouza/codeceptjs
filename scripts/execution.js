const path = require('node:path')
const { XMLParser, XMLValidator } = require('fast-xml-parser')

function key(file, title) {
  return path.basename(file.replaceAll('\\', '/')) + ':' + title.replace(/\s+@.*$/, '').trim()
}

function parseJUnit(xml) {
  if (XMLValidator.validate(xml) !== true) throw new Error('Malformed JUnit XML')
  const suite = new XMLParser({ ignoreAttributes: false, processEntities: false,
    isArray: name => name === 'testcase' }).parse(xml).testsuite
  const results = new Map()
  for (const test of suite.testcase || []) {
    const name = test['@_name'].replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16))).replaceAll('&quot;', '"').replaceAll('&apos;', "'")
      .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
    const id = key(test['@_file'], name)
    if (results.has(id)) throw new Error('Duplicate scenario ' + id)
    const failed = 'failure' in test || 'error' in test
    results.set(id, failed ? 'Failed' : 'skipped' in test ? 'Incomplete' : 'Passed')
  }
  if (results.size !== Number(suite['@_tests'])) throw new Error('JUnit count mismatch')
  return results
}

function evaluate(requirements, runs, smoke) {
  const rows = []
  for (const req of requirements) {
    const application = req.tests.filter(t => t.browser || ['unit', 'integration'].includes(t.layer))
    if (!application.length) continue
    const tests = application.filter(t => !t.browser || !smoke || t.smoke)
    const checks = tests.map(test => {
      const layer = test.layer || 'e2e'
      const values = runs.map(run => {
        if ((run.layer || 'e2e') !== layer) return '-'
        return run.results.get(key(test.file, test.title)) || 'Incomplete'
      })
      if (values.every(value => value === '-')) values.push('Incomplete')
      return { title: '[' + layer + '] ' + test.title, values }
    })
    const values = checks.flatMap(check => check.values)
    const status = !tests.length ? 'Out of scope' : values.includes('Failed') ? 'Failed'
      : !values.length || values.includes('Incomplete') ? 'Incomplete' : 'Passed'
    rows.push({ id: req.id, name: req.requirement, level: req.risk.level, status, checks })
  }
  const blocked = rows.some(r => r.level === 'critical' && r.status !== 'Passed')
  const review = rows.some(r => ['Failed', 'Incomplete'].includes(r.status))
  const recommendation = blocked ? 'Block release' : review ? 'Review required'
    : smoke ? 'Smoke passed - regression pending' : 'Selected checks passed'
  return { rows, recommendation, columns: runs.map(run => run.name) }
}

module.exports = { key, evaluate, parseJUnit }
