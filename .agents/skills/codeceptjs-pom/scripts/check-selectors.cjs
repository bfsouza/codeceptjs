const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const project = createRequire(path.resolve('package.json'))
const { parse } = project('parse5')

const errors = []
const dom = new Map()
const maps = new Map()
const types = { button: 'btn', select: 'sel', form: 'frm', section: 'sec', a: 'lnk', p: 'txt', dd: 'val' }

function record(target, id, file) {
  if (target.has(id)) errors.push(id + ' duplicated in ' + file + ' and ' + target.get(id))
  target.set(id, file)
}

function inspect(node, file) {
  const attrs = Object.fromEntries((node.attrs || []).map(a => [a.name, a.value]))
  if ('data-testid' in attrs) errors.push(file + ' uses data-testid instead of data-test-id')
  if ('data-test-id' in attrs) {
    const id = attrs['data-test-id']
    let prefix = types[node.tagName]
    if (node.tagName === 'input') prefix = attrs.type === 'checkbox' ? 'chk' : 'inp'
    if (['alert', 'status'].includes(attrs.role)) prefix = 'msg'
    if (!prefix || !id.startsWith(prefix + '-') || !/^[a-z]+(?:-[a-z0-9]+)+$/.test(id)) {
      errors.push(file + ' unexpected identifier ' + id + ' for ' + node.tagName)
    }
    record(dom, id, file)
  }
  for (const child of node.childNodes || []) inspect(child, file)
}

for (const file of fs.readdirSync('demo').filter(f => f.endsWith('.html'))) {
  inspect(parse(fs.readFileSync(path.join('demo', file), 'utf8')), file)
}
for (const entry of fs.readdirSync('tests', { recursive: true })) {
  if (!entry.endsWith('.js')) continue
  const file = path.join('tests', entry)
  const source = fs.readFileSync(file, 'utf8')
  if (source.includes('data-testid')) errors.push(file + ' uses data-testid')
  for (const match of source.matchAll(/\[data-test-id=["']([^"']+)["']\]/g)) {
    if (entry.split(path.sep)[0] !== 'pages') errors.push(file + ' contains a selector outside pages')
    else record(maps, match[1], file)
  }
}
if (!dom.size) errors.push('No data-test-id found in demo/')
for (const id of dom.keys()) if (!maps.has(id)) errors.push('Missing mapping for ' + id)
for (const id of maps.keys()) if (!dom.has(id)) errors.push('Missing element for ' + id)
for (const error of errors) console.error(error)
console.log(dom.size + ' elements, ' + maps.size + ' mappings, ' + errors.length + ' issues')
if (errors.length) process.exitCode = 1
