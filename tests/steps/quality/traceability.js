const assert = require('node:assert/strict')
const { matrix } = require('../../../scripts/quality')

let spec, scenario, report

Given('a requirement {string} linked to one scenario', id => {
  spec = { file: 'sample.md', text: `### Requirement: ${id} Example\nRisk: low | impact=2 | likelihood=2 | Sample` }
  scenario = { title: 'Example', tags: ['@low', '@' + id] }
  report = undefined
})

When('the same requirement tag is added again', () => {
  report = matrix([spec], [{ ...scenario, tags: [...scenario.tags, scenario.tags[1]] }])
})

When('the scenario references only {string}', id => {
  report = matrix([spec], [{ ...scenario, tags: ['@' + id] }])
})

When('another specification declares the same requirement ID', () => {
  report = matrix([spec, { ...spec, file: 'other.md' }], [scenario])
})

When('the requirement heading is replaced with {string}', heading => {
  report = matrix([{ ...spec, text: '### Requirement: ' + heading }], [])
})

When('an untagged scenario named {string} is added', title => {
  report = matrix([spec], [scenario, { title, tags: [] }])
})

Then('the matrix reports one linked scenario and no errors', () => {
  assert.deepEqual(report.errors, [])
  assert.equal(report.requirements[0].tests.length, 1)
})

Then('the matrix reports no linked requirements', () => {
  assert.equal(report.linked, 0)
})

Then('the only errors are {string} and {string}', (first, second) => {
  assert.deepEqual([...report.errors].sort(), [first, second].sort())
})

Then('the matrix reports {string}', message => {
  assert.ok(report.errors.includes(message), JSON.stringify(report.errors))
})

When('I assess {string} with tags {string} in {string}', (risk, tags, suite) => {
  spec.text = spec.text.split('\n')[0] + '\nRisk: ' + risk.replace(' / ', '\nCritical override: ')
  scenario.tags = ['@REQ-DEMO-001', ...tags.split(' ')]
  scenario.browser = suite === 'browser'
  report = matrix([spec], [scenario])
})

Then('the risk gate returns {string}', expected => {
  assert.deepEqual(report.errors, expected === 'pass' ? [] : [expected])
})

const { evaluate, parseJUnit } = require('../../../scripts/execution')

When('a {string} requirement passes once and the second browser is {string} during {string}', (level, state, suite) => {
  const test = { browser: true, title: 'Example', file: 'tests/features/example.feature', smoke: false }
  const requirement = { id: 'REQ-DEMO-001', risk: { level }, tests: [test] }
  const run = status => {
    const child = status === 'passed' ? '' : '<' + status + '/>'
    const xml = '<testsuite tests="1"><testcase file="/app/example.feature" name="Example @high">' + child + '</testcase></testsuite>'
    return { results: status === 'missing' ? new Map() : parseJUnit(xml) }
  }
  report = evaluate([requirement], [run('passed'), run(state)], suite === 'smoke')
})

Then('the execution status is {string} and the recommendation is {string}', (status, decision) => {
  assert.equal(report.rows[0].status, status)
  assert.equal(report.recommendation, decision)
})

When('a critical browser check passes but a {string} check fails', layer => {
  const tests = [
    { file: 'example.feature', title: 'Example', layer: 'e2e', browser: true, smoke: true },
    { file: 'example.feature', title: 'Example', layer }
  ]
  const runs = [
    { layer: 'e2e', results: new Map([['example.feature:Example', 'Passed']]) },
    { layer, results: new Map([['example.feature:Example', 'Failed']]) }
  ]
  report = evaluate([{ risk: { level: 'critical' }, tests }], runs, true)
})

const { junit } = require('../../parallel')
let consolidate

When('the worker returns a {string} scenario', state => {
  const example = { title: 'One & two', file: 'group.feature' }
  const test = { title: example.title + ' @high', parent: example, state: state === 'failed' || state === 'skipped' ? state : 'passed' }
  const tests = state === 'missing' ? [] : state === 'duplicate' ? [test, test] : [test]
  const allure = state === 'no Allure' ? [] : [{ name: test.title, status: test.state }]
  consolidate = () => junit([example], tests, allure)
})

Then('the consolidated JUnit outcome is {string}', outcome => {
  if (outcome === 'rejected') return assert.throws(consolidate, /duplicate worker result/)
  const { xml, failures } = consolidate()
  assert.equal(failures, outcome === 'Passed' ? 0 : 1)
  assert.equal(parseJUnit(xml).get('group.feature:One & two'), outcome)
})
