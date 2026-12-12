const levels = ['low', 'medium', 'high', 'critical']

function readRisk(body, id, errors) {
  const lines = body.split(/\r?\n/)
  const entries = lines.filter(line => line.startsWith('Risk:'))
  const overrides = lines.filter(line => line.startsWith('Critical override:'))
  const match = /^Risk: (\w+) \| impact=([1-5]) \| likelihood=([1-5]) \| (\S.*)$/.exec(entries[0])
  const override = overrides[0]?.slice('Critical override:'.length).trim()
  if (!match || entries.length !== 1 || overrides.length > 1 || (overrides.length && !override)) {
    errors.push('Invalid risk metadata: ' + id)
    return null
  }
  const [, declared, impact, likelihood, rationale] = match
  const score = impact * likelihood
  const level = override || score >= 16 ? 'critical' : score >= 10 ? 'high' : score >= 5 ? 'medium' : 'low'
  if (declared !== level) errors.push(id + ' expected risk ' + level)
  return { level, impact: Number(impact), likelihood: Number(likelihood), score, rationale, override }
}

function checkPriority(test, rows, errors) {
  const tags = test.tags.filter(tag => levels.includes(tag.slice(1)))
  const expected = levels.findLast(level => test.tags.some(tag => rows.get(tag.slice(1))?.risk?.level === level))
  if (expected && (tags.length !== 1 || tags[0] !== '@' + expected)) {
    errors.push('Expected only @' + expected + ' for ' + test.title)
  }
}

function summarize(requirements, errors) {
  return levels.slice().reverse().map(level => {
    const rows = requirements.filter(row => row.risk?.level === level)
    const smoke = rows.filter(row => row.tests.some(test => test.smoke))
    if (level === 'critical') {
      for (const row of rows) if (!smoke.includes(row)) errors.push('Missing browser smoke: ' + row.id)
    }
    return { level, total: rows.length, linked: rows.filter(row => row.tests.length).length, smoke: smoke.length }
  })
}

module.exports = { readRisk, checkPriority, summarize }
