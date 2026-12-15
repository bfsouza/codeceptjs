const assert = require('node:assert/strict')
const { evaluate } = require('../../../scripts/performance')
const budgets = require('../../../performance/budgets.json')
let decision

When('the performance samples for {string} are {string}', (metric, values) => {
  const valid = Object.fromEntries(Object.entries(budgets).map(([name, rule]) => [name, rule.min ?? 0]))
  const samples = values.split(',').map(value => ({ ...valid, [metric]: Number(value) }))
  decision = () => evaluate(samples).find(row => row.name === metric).status
})

Then('the budget decision is {string}', expected => {
  if (expected === 'invalid') return assert.throws(decision, /Expected three samples|Invalid metric/)
  assert.equal(decision(), expected)
})
