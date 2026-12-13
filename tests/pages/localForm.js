const { readFileSync } = require('node:fs')
const { JSDOM } = require('jsdom')
const maps = require('./elements')

// Run only the checked-in demo scripts. No external resources are loaded.
module.exports = function localForm(page) {
  const dom = new JSDOM(readFileSync('demo/' + page + '.html', 'utf8'), {
    url: 'https://workshop.test/?utm_campaign=winter', runScripts: 'outside-only'
  })
  const { document } = dom.window
  const controller = document.scripts[1].textContent
  dom.window.eval(readFileSync('demo/workshop.js', 'utf8') + '\n' + controller)
  const fields = name => Object.fromEntries(Object.entries(maps[name]).map(([key, selector]) =>
    [key, document.querySelector(selector)]))
  return { fields, window: dom.window }
}
