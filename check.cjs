// Run node check.cjs for a single probe or node check.cjs --watch for five-minute checks.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const base = 'https://sujalarse.github.io/remembrance-india/'
async function read(file) {
  const response = await fetch(base + file, { signal: AbortSignal.timeout(15000), cache: 'no-store' })
  assert.equal(response.status, 200, file + ' returned ' + response.status)
  const bytes = Buffer.from(await response.arrayBuffer())
  assert(bytes.length > 100, file + ' is empty')
  return bytes
}
async function probe() {
  const start = Date.now()
  try {
    const html = await read('')
    assert(html.includes('Remembrance') && html.includes('archive.js'))
    const home = Date.now() - start
    const records = JSON.parse(await read('records.json'))
    for (const type of ['Profiles','Memorials','Stories']) {
      assert(records.some(r => r.type === type), 'No entries in ' + type)
    }
    assert(records.every(r => r.verified && r.source.startsWith('https://')))
    const assets = ['editor.js','archive.js','style.css','Ind2.webp', ...new Set(records.map(r => r.image + '.webp'))]
    await Promise.all(assets.map(read))
    assert((await read('Remembrance-Report.pdf')).toString('ascii',0,5) === '%PDF-')
    return {ok:true, homeResponseMs:home, records:records.length, profiles:records.filter(x=>x.type==='Profiles').length}
  } catch (e) {
    return {ok:false, message:e.message}
  }
}
async function run() {
  const result = {time:new Date().toISOString(), ...await probe()}
  console.log(result)
  if (process.argv.includes('--watch')) {
    fs.appendFileSync('availability.ndjson',JSON.stringify(result)+'\n')
    setTimeout(run,300000)
  } else if (!result.ok) process.exitCode=1
}
run()
