const assert = require('node:assert/strict')
const { matrix } = require('../../scripts/quality')

let spec, scenario, report

Given('a requirement {string} linked to one scenario', id => {
  spec = { file: 'sample.md', text: `### Requirement: ${id} Example` }
  scenario = { title: 'Example', tags: ['@smoke', '@' + id] }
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
