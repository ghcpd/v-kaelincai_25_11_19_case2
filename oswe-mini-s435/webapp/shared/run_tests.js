const fs = require('fs')
const path = require('path')
const { spawn } = require('child_process')
const playwright = require('playwright')

const testsFile = path.join(__dirname, 'tests.json')
const tests = JSON.parse(fs.readFileSync(testsFile,'utf8'))

async function startServer(project){
  // Start project server via `node server.js` in that folder
  const serverPath = path.join(__dirname,'..',project,'server.js')
  const proc = spawn('node', [serverPath], {cwd: path.join(__dirname,'..',project), env: process.env})
  proc.stdout.on('data', d=>console.log(`${project}|out|${d}`))
  proc.stderr.on('data', d=>console.error(`${project}|err|${d}`))
  return proc
}

async function runTestsFor(project){
  const resultsDir = path.join(__dirname, 'results', project)
  if (!fs.existsSync(resultsDir)) fs.mkdirSync(resultsDir, {recursive:true})

  const port = project === 'baseline' ? 3001 : 3002
  const baseUrl = `http://localhost:${port}`

  // start server
  const server = await startServer(project)

  // wait for server to start by polling
  await new Promise((resolve, reject)=>{
    const start = Date.now()
    const check = () => {
      const http = require('http')
      const req = http.request({method:'GET',hostname:'localhost',port, path:'/'}, res=>{resolve(); req.abort()})
      req.on('error', e=>{
        if (Date.now() - start > 5000) return reject(new Error('Server start timeout'))
        setTimeout(check,200)
      })
      req.end()
    }
    check()
  })

  const browser = await playwright.chromium.launch({headless:true})
  const summary = []

  for (const t of tests){
    const contextScenario = await browser.newContext()
    const page = await contextScenario.newPage()
    await page.setViewportSize(t.params.viewport)
    const url = baseUrl + '/' + (t.params.endpointQuery || '')

    const scenarioLog = {id:t.id,title:t.title,project,logs:[],metrics:{},console:[]}
    page.on('console', msg=>{ scenarioLog.console.push({text:msg.text(),type:msg.type(),location:msg.location()}) })
    const start = Date.now()
    await page.goto(url, {waitUntil:'networkidle'})
    scenarioLog.metrics.firstPaintMs = Date.now() - start

    // Evaluate basic presence of modules
    try{
      if (project === 'baseline'){
        // Baseline: check header and count field rows
        const header = await page.$('.header')
        const rows = await page.$$eval('.field-row', n=>n.length)
        scenarioLog.logs.push({headerExists: !!header, fieldCount: rows})
        scenarioLog.assertions = {
          base: rows > 200
        }
      } else {
        // Improved: check cards and action bar
        const actionBar = await page.$('.header')
        const cards = await page.$$eval('.card', n=>n.map(el=>el.getAttribute('aria-label')))
        scenarioLog.logs.push({actionBar: !!actionBar, cards})
        scenarioLog.assertions = {
          base: cards.includes('Base'),
          shipping: cards.includes('Shipping'),
          payment: cards.includes('Payment'),
          log: cards.includes('Operation Log')
        }

        // skeleton check: try to observe skeletons within a short interval when delays are high
        const skeletons = await page.$$eval('.skeleton', n=>n.length)
        scenarioLog.logs.push({skeletons})
      }

      // Error banner detection
      const errors = await page.$$eval('.error-banner', n=>n.length)
      scenarioLog.logs.push({errorBanners: errors})

      // Mobile action bar check
      if (t.classification === 'responsiveness' && project === 'improved'){
        const actionVisible = await page.$eval('.header', el=>window.getComputedStyle(el).position==='fixed')
        scenarioLog.assertions.actionBarVisible = !!actionVisible
      }

      // For submodule failure tests, verify error and then click retry
      if (t.classification === 'error-handling' && project === 'improved'){
        const shippingCard = await page.$('[aria-label="Shipping"]')
        const errBanner = await shippingCard?.$(' .error-banner')
        scenarioLog.logs.push({shippingErrorBanner: !!errBanner})
        if (errBanner){
          const retryBtn = await shippingCard.$('button')
          await retryBtn?.click()
          scenarioLog.logs.push({retryClicked:true})
        }
      }

      // Save per-scenario result
      scenarioLog.metrics.durationMs = Date.now() - start
      // Evaluate expected assertions from test spec (select per-project expected if available)
      const expected = project === 'improved' ? (t.expectedImproved || t.expected) : (t.expectedBaseline || t.expected)
      scenarioLog.expected = expected
      scenarioLog.passed = true
      // Only assert expected fields that exist in the actual assertions for this test run
      if (expected.base !== undefined && scenarioLog.assertions.base !== undefined && scenarioLog.assertions.base !== expected.base) scenarioLog.passed = false
      if (expected.shipping !== undefined && scenarioLog.assertions.shipping !== undefined && scenarioLog.assertions.shipping !== expected.shipping) scenarioLog.passed = false
      if (expected.payment !== undefined && scenarioLog.assertions.payment !== undefined && scenarioLog.assertions.payment !== expected.payment) scenarioLog.passed = false
      if (expected.actionBarVisible !== undefined && scenarioLog.assertions.actionBarVisible !== undefined && scenarioLog.assertions.actionBarVisible !== expected.actionBarVisible) scenarioLog.passed = false
      // support checking module error banners
      if (expected.errorBanners !== undefined){
        const found = scenarioLog.logs.find(l=>l.errorBanners !== undefined)
        const count = found ? found.errorBanners : 0
        if (count < expected.errorBanners) scenarioLog.passed = false
      }
      if (expected.shippingErrorBanner !== undefined){
        const shippingCard = scenarioLog.logs.find(l=>l.shippingErrorBanner !== undefined)
        if (!shippingCard || shippingCard.shippingErrorBanner !== expected.shippingErrorBanner) scenarioLog.passed = false
      }

      await fs.promises.writeFile(path.join(resultsDir, `${t.id}.json`), JSON.stringify(scenarioLog,null,2))
      summary.push({id:t.id,success:scenarioLog.passed,metrics:scenarioLog.metrics,logs:scenarioLog.logs,console:scenarioLog.console})

    }catch(e){
      const err = {id:t.id, success:false, error:e.message}
      await fs.promises.writeFile(path.join(resultsDir, `${t.id}.json`), JSON.stringify(err,null,2))
      summary.push(err)
    }

    await page.close()
    await contextScenario.close()
  }

  await browser.close()
  server.kill()

  // write summary
  await fs.promises.writeFile(path.join(resultsDir, 'summary.json'), JSON.stringify(summary,null,2))
  console.log('Completed tests for',project)
}

const project = process.argv[2]
if (!project) {
  console.error('Usage: node run_tests.js <baseline|improved>')
  process.exit(1)
}

runTestsFor(project).catch(err=>{console.error(err); process.exit(1)})
