const assert = require('node:assert/strict')
const test = require('node:test')
const { matrix } = require('./quality')
const spec = { file: 'sample.md', text: '### Requirement: REQ-DEMO-001 Example' }
const scenario = { title: 'Example', tags: ['@smoke', '@REQ-DEMO-001'] }

test('links each scenario once even if a tag is repeated', () => {
  const report = matrix([spec], [{ ...scenario, tags: [...scenario.tags, '@REQ-DEMO-001'] }])
  assert.deepEqual(report.errors, [])
  assert.equal(report.requirements[0].tests.length, 1)
})

test('reports both ends of a broken link', () => {
  const report = matrix([spec], [{ ...scenario, tags: ['@REQ-DEMO-002'] }])
  assert.equal(report.linked, 0)
  assert.equal(report.errors.length, 2)
})

test('rejects duplicate, malformed and missing IDs', () => {
  assert.ok(matrix([spec, spec], [scenario]).errors.length)
  assert.ok(matrix([{ ...spec, text: '### Requirement: Missing ID' }], []).errors.length)
  assert.ok(matrix([spec], [scenario, { ...scenario, tags: [] }]).errors.length)
})
