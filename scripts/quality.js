const fs = require('node:fs')
const { parse } = require('espree')
const { Parser, AstBuilder, GherkinClassicTokenMatcher, compile } = require('@cucumber/gherkin')
const { IdGenerator } = require('@cucumber/messages')
const { CucumberExpression, RegularExpression, ParameterTypeRegistry } = require('@cucumber/cucumber-expressions')
const { config } = require('../codecept.conf')

function declarations(file, names) {
  const ast = parse(fs.readFileSync(file, 'utf8'), { ecmaVersion: 'latest', sourceType: 'commonjs', loc: true })
  const calls = []
  for (const node of ast.body) {
    const call = node.expression
    if (call?.type !== 'CallExpression' || !names.includes(call.callee.name)) continue
    const value = call.arguments[0]?.value
    if (typeof value !== 'string' && !(value instanceof RegExp)) {
      throw new Error(file + ':' + node.loc.start.line + ' needs a literal title or expression')
    }
    calls.push({ value, file, line: node.loc.start.line })
  }
  return calls
}

function features() {
  const registry = new ParameterTypeRegistry()
  const definitions = config.gherkin.steps.flatMap(file => declarations(file, ['Given', 'When', 'Then']))
    .map(({ value }) => value instanceof RegExp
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
    for (const [, heading] of headings) {
      const [id, ...words] = heading.trim().split(/\s+/)
      if (!pattern.test(id) || !words.length) errors.push(file + ' invalid requirement: ' + heading)
      else if (rows.has(id)) errors.push('Duplicate ID: ' + id)
      else rows.set(id, { id, requirement: words.join(' '), file, tests: [] })
    }
  }
  if (!rows.size) errors.push('No current requirements found')
  for (const test of tests) {
    const ids = new Set(test.tags.filter(t => /^@req/i.test(t)).map(t => t.slice(1)))
    if (!ids.size) errors.push('Missing requirement tag: ' + test.title)
    for (const id of ids) {
      if (!rows.has(id)) errors.push('Unknown ID ' + id + ' in ' + test.title)
      else rows.get(id).tests.push({ file: test.file, line: test.line, title: test.title })
    }
  }
  const requirements = [...rows.values()]
  const linked = requirements.filter(row => row.tests.length).length
  for (const row of requirements) if (!row.tests.length) errors.push('No scenario for ' + row.id)
  return { linked, total: rows.size, scenarios: tests.length, requirements, errors }
}

function report(result) {
  const dir = 'output/quality'
  fs.mkdirSync(dir, { recursive: true })
  const headline = result.linked + '/' + result.total + ' requirements linked to ' + result.scenarios + ' scenarios'
  const escape = s => s.replaceAll('|', '\\|').replaceAll('<', '&lt;')
  const lines = ['## ' + headline, '', 'Static mapping only. See JUnit for execution results.', '',
    '| ID | Requirement | Linked scenarios |', '| --- | --- | --- |']
  for (const row of result.requirements) {
    const titles = row.tests.map(t => escape(t.title)).join('<br>') || '**Missing**'
    lines.push('| ' + row.id + ' | ' + escape(row.requirement) + ' | ' + titles + ' |')
  }
  if (result.errors.length) lines.push('', ...result.errors.map(e => '- ' + escape(e)))
  fs.writeFileSync(dir + '/coverage.md', lines.join('\n') + '\n')
  fs.writeFileSync(dir + '/coverage.json', JSON.stringify(result, null, 2) + '\n')
  fs.writeFileSync(dir + '/summary.txt', headline)
  console.log(headline)
  for (const error of result.errors) console.error(error)
  if (result.errors.length) process.exitCode = 1
}

if (require.main === module) {
  const tests = features()
  console.log(tests.length + ' Gherkin scenarios with unambiguous steps')
  if (!process.argv.includes('--gherkin')) {
    for (const file of fs.globSync(config.tests).sort()) {
      for (const { value, line } of declarations(file, ['Scenario'])) {
        tests.push({ file, line, title: value.replace(/\s+@\S+/g, ''), tags: value.match(/@\S+/g) || [] })
      }
    }
    const specs = fs.globSync('openspec/specs/*/spec.md').sort().map(file => ({ file, text: fs.readFileSync(file, 'utf8') }))
    report(matrix(specs, tests))
  }
}

module.exports = { matrix }
