const { execFileSync, spawnSync } = require('node:child_process')
const fs = require('node:fs')

function browserMode() {
  const workers = Number(process.env.WORKERS || 2)
  if (workers === 1 || process.env.STABILITY === 'true') return 'parallel'
  const memory = Number(execFileSync('docker', ['info', '--format', '{{.MemTotal}}'], { encoding: 'utf8' }))
  // Budget 512 MiB per concurrent session, including the Node worker.
  return memory >= 3 * workers * 512 * 1024 ** 2 ? 'parallel' : 'sequential'
}

function compose(...args) {
  const result = spawnSync('docker', ['compose', ...args], { stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exitCode = 1
}

const mode = browserMode()
if (process.argv.includes('--mode')) {
  console.log(mode)
} else {
  const browsers = ['chromium', 'firefox', 'webkit']
  console.log('Docker browser scheduling: ' + mode)
  const groups = mode === 'parallel' ? [browsers] : browsers.map(browser => [browser])
  fs.mkdirSync('output', { recursive: true })
  for (const group of groups) {
    try {
      compose('up', '--no-build', '--force-recreate', ...group)
      for (const browser of group) {
        const dir = 'output/' + browser
        if (fs.existsSync(dir)) fs.renameSync(dir, fs.mkdtempSync('output/previous-') + '/' + browser)
        fs.mkdirSync(dir)
        compose('cp', browser + ':/app/output/.', dir)
        const status = execFileSync('docker', ['wait', process.env.COMPOSE_PROJECT_NAME + '-' + browser + '-1'], { encoding: 'utf8' })
        if (status.trim() !== '0' || !fs.existsSync(dir + '/jenkins.xml')) process.exitCode = 1
      }
    } finally {
      compose('down')
    }
  }
}
