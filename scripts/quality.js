const fs = require('node:fs')
const { parse } = require('espree')
const { Parser, AstBuilder, GherkinClassicTokenMatcher, compile } = require('@cucumber/gherkin')
const { IdGenerator } = require('@cucumber/messages')
const { CucumberExpression, RegularExpression, ParameterTypeRegistry } = require('@cucumber/cucumber-expressions')

const { readRisk, checkPriority, summarize } = require('./risk')

function stepExpressions(file) {
  const ast = parse(fs.readFileSync(file, 'utf8'), { ecmaVersion: 'latest', sourceType: 'commonjs', loc: true })
  const calls = []
  for (const node of ast.body) {
    const call = node.expression
    if (call?.type !== 'CallExpression' || !['Given', 'When', 'Then'].includes(call.callee.name)) continue
    const value = call.arguments[0]?.value
    if (typeof value !== 'string' && !(value instanceof RegExp)) {
      throw new Error(file + ':' + node.loc.start.line + ' needs a literal step expression')
    }
    calls.push(value)
  }
  return calls
}

function features(config) {
  const registry = new ParameterTypeRegistry()
  const definitions = config.gherkin.steps.flatMap(stepExpressions)
    .map(value => value instanceof RegExp
      ? new RegularExpression(value, registry)
      : new CucumberExpression(value, registry))
  const tests = []
  for (const file of fs.globSync(config.gherkin.features).sort()) {
    const id = IdGenerator.incrementing()
    const parser = new Parser(new AstBuilder(id), new GherkinClassicTokenMatcher())
    const doc = parser.parse(fs.readFileSync(file, 'utf8'))
    const cases = compile(doc, file, id)
    if (!cases.length) throw new Error(file + ' has no executable examples')
    for (const example of cases) {
      if (!example.steps.length) throw new Error('Empty scenario: ' + example.name)
      for (const step of example.steps) {
        const matches = definitions.filter(expr => expr.match(step.text) !== null)
        if (matches.length !== 1) {
          throw new Error(file + ':' + example.location.line + ' — ' + matches.length + ' definitions for ' + step.text)
        }
      }
      tests.push({ file, line: example.location.line, title: example.name, tags: example.tags.map(t => t.name) })
    }
  }
  if (!tests.length) throw new Error('No Gherkin features discovered')
  return tests
}

function matrix(specs, tests) {
  const rows = new Map()
  const errors = []
  const pattern = /^REQ-[A-Z][A-Z0-9]*-\d{3}$/
  for (const { file, text } of specs) {
    const headings = [...text.matchAll(/^### Requirement:\s*([^\r\n]+)/gm)]
    if (!headings.length) errors.push(file + ' has no requirements')
    for (const [index, match] of headings.entries()) {
      const heading = match[1]
      const body = text.slice(match.index, headings[index + 1]?.index)
      const [id, ...words] = heading.trim().split(/\s+/)
      if (!pattern.test(id) || !words.length) errors.push(file + ' invalid requirement: ' + heading)
      else if (rows.has(id)) errors.push('Duplicate ID: ' + id)
      else rows.set(id, { id, requirement: words.join(' '), file, risk: readRisk(body, id, errors), tests: [] })
    }
  }
  if (!rows.size) errors.push('No current requirements found')
  for (const test of tests) {
    checkPriority(test, rows, errors)
    const smoke = test.browser && test.tags.includes('@smoke') && !test.tags.includes('@skip')
    const ids = new Set(test.tags.filter(t => /^@req/i.test(t)).map(t => t.slice(1)))
    if (!ids.size) errors.push('Missing requirement tag: ' + test.title)
    for (const id of ids) {
      if (!rows.has(id)) errors.push('Unknown ID ' + id + ' in ' + test.title)
      else rows.get(id).tests.push({ file: test.file, line: test.line, title: test.title, layer: test.layer, browser: Boolean(test.browser), smoke: Boolean(smoke) })
    }
  }
  const requirements = [...rows.values()]
  const linked = requirements.filter(row => row.tests.length).length
  for (const row of requirements) if (!row.tests.length) errors.push('No scenario for ' + row.id)
  return { risk: summarize(requirements, errors), linked, total: rows.size, scenarios: tests.length, requirements, errors }
}

function report(result) {
  const dir = 'output/quality'
  fs.mkdirSync(dir, { recursive: true })
  const headline = result.linked + '/' + result.total + ' requirements linked to ' + result.scenarios + ' scenarios'
  const escape = s => s.replaceAll('|', '\\|').replaceAll('<', '&lt;')
  const lines = ['## ' + headline, '', 'Static mapping only. See JUnit for execution results.', '',
    '| Risk | Requirements | Linked | Browser smoke |', '| --- | --- | --- | --- |',
    ...result.risk.map(r => ['|', r.level, '|', r.total, '|', r.linked, '|', r.smoke, '|'].join(' ')), '',
    '| ID | Risk (score) | Requirement | Linked scenarios |', '| --- | --- | --- | --- |']
  for (const row of result.requirements) {
    const titles = row.tests.map(t => '[' + t.layer + '] ' + escape(t.title) + (t.smoke ? ' (smoke)' : '')).join('<br>') || '**Missing**'
    lines.push('| ' + row.id + ' | ' + (row.risk ? row.risk.level + ' (' + row.risk.score + ')' : 'Invalid') + ' | ' + escape(row.requirement) + ' | ' + titles + ' |')
  }
  if (result.errors.length) lines.push('', ...result.errors.map(e => '- ' + escape(e)))
  fs.writeFileSync(dir + '/coverage.md', lines.join('\n') + '\n')
  fs.writeFileSync(dir + '/coverage.json', JSON.stringify(result, null, 2) + '\n')
  const summary = headline + ' | Browser smoke: ' + result.risk.map(r => r.level + ' ' + r.smoke + '/' + r.total).join(', ')
  fs.writeFileSync(dir + '/summary.txt', summary)
  console.log(summary)
  for (const error of result.errors) console.error(error)
  if (result.errors.length) process.exitCode = 1
}

if (require.main === module) {
  const configs = {
    unit: require('../codecept.unit.conf').config,
    integration: require('../codecept.integration.conf').config,
    e2e: require('../codecept.conf').config,
    performance: require('../codecept.performance.conf').config,
    quality: require('../codecept.quality.conf').config
  }
  const tests = Object.entries(configs).flatMap(([layer, config]) => {
    const cases = features(config)
    console.log(layer + ': ' + cases.length)
    for (const test of cases) {
      const tags = test.tags.filter(tag => Object.hasOwn(configs, tag.slice(1)))
      if (tags.length !== 1 || tags[0] !== '@' + layer) throw new Error('Expected @' + layer + ': ' + test.title)
      if (layer !== 'e2e' && test.tags.includes('@smoke')) throw new Error('Smoke requires E2E: ' + test.title)
    }
    return cases.map(test => ({ ...test, layer, browser: layer === 'e2e' }))
  })
  console.log(tests.length + ' Gherkin scenarios with unambiguous steps')
  if (!process.argv.includes('--gherkin')) {
    const specs = fs.globSync('openspec/specs/*/spec.md').sort().map(file => ({ file, text: fs.readFileSync(file, 'utf8') }))
    report(matrix(specs, tests))
  }
}

module.exports = { matrix, features }
