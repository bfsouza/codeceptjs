function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

module.exports = ({ rows, recommendation, columns, suite, issues }) => {
  const levels = ['critical', 'high', 'medium', 'low']
  const statuses = ['Passed', 'Failed', 'Incomplete', 'Out of scope']
  const totals = levels.map(level => {
    const group = rows.filter(row => row.level === level)
    const counts = statuses.map(status => group.filter(row => row.status === status).length)
    const scope = group.length - counts[3]
    return [level, group.length, ...counts, scope ? Math.round(100 * counts[0] / scope) + '%' : '-']
  })
  const cells = values => '<tr>' + values.map(value =>
    '<td class="' + (statuses.includes(value) ? value.split(' ')[0] : '') + '">' + escape(String(value)) + '</td>').join('') + '</tr>'
  const details = rows.map(row => '<details><summary>' + escape(row.id + ' / ' + row.name + ' - ' + row.status) +
    '</summary><table>' + cells(['Scenario', ...columns]) +
    row.checks.map(check => cells([check.title, ...check.values])).join('') + '</table></details>').join('')
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Risk report</title><style>
body{font:16px/1.55 system-ui;background:#f3f6fa;color:#16304a;margin:5% auto;width:92%;max-width:1100px}
header{background:#102c44;color:white;padding:24px;border-radius:14px}h1{margin:6px 0}
table,details{background:white;border-radius:9px;margin:8px 0;width:100%;overflow:auto}
td,summary{padding:12px}summary{cursor:pointer;font-weight:600}tr:first-child{background:#dce9f3}
.Passed{color:#00654e}.Failed{color:#aa182d}.Incomplete{color:#884700}section{overflow:auto}
</style><header>CODECEPTJS / ${escape(suite)} / ${escape(columns.join(', '))}
<h1>${escape(recommendation)}</h1>Browser requirements only. A pass requires every selected scenario on every listed run.</header>
${issues.map(issue => '<p>' + escape(issue) + '</p>').join('')}
<section><table>${cells(['Risk', 'Total', ...statuses, 'Pass rate'])}${totals.map(cells).join('')}</table></section>
<p>Pass rate excludes out-of-scope requirements. Expand a requirement to compare runs.</p>${details}</html>`
}
