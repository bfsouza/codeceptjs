const budgets = require('../performance/budgets.json')

function metrics(report) {
  const audits = report.audits
  const resources = audits['resource-summary'].details.items
  const script = resources.find(item => item.resourceType === 'script')
  const total = resources.find(item => item.resourceType === 'total')
  return {
    LCP_ms: audits['largest-contentful-paint'].numericValue,
    CLS: audits['cumulative-layout-shift'].numericValue,
    TBT_ms: audits['total-blocking-time'].numericValue,
    FCP_ms: audits['first-contentful-paint'].numericValue,
    Score: report.categories.performance.score == null ? null : report.categories.performance.score * 100,
    JS_bytes: script?.transferSize,
    Requests: total?.requestCount,
    Total_bytes: total?.transferSize
  }
}

function evaluate(samples) {
  if (samples.length !== 3) throw new Error('Expected three samples')
  return Object.entries(budgets).map(([name, rule]) => {
    const values = samples.map(sample => sample[name])
    if (!values.every(value => Number.isFinite(value) && value >= 0)) throw new Error('Invalid metric: ' + name)
    const median = values.slice().sort((a, b) => a - b)[1]
    const passed = 'max' in rule ? median <= rule.max : median >= rule.min
    return { name, values, median, ...rule, status: passed ? 'pass' : rule.severity }
  })
}

module.exports = { metrics, evaluate }
