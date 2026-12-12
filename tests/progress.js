const { event } = require('codeceptjs')

module.exports = () => {
  const browser = process.env.BROWSER || 'chromium'
  const log = message => console.log(`[${browser}] ${message}`)
  const on = (name, listener) => event.dispatcher.on(name, listener)

  on(event.test.started, test => log(`START ${test.title}`))
  // Log only the action name so form values stay out of the build log.
  on(event.step.started, step => log(`STEP  ${step.name}`))
  on(event.test.passed, test => log(`PASS  ${test.title}`))
  on(event.test.failed, test => log(`FAIL  ${test.title}`))
}
