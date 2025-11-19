const fs = require('fs')
const path = require('path')

function avg(arr){ if (!arr || arr.length===0) return null; return arr.reduce((a,b)=>a+b,0)/arr.length }
function moduleAvg(sumArr){
  // sumArr: array of scenario results with console logs, find module-loaded entries
  const all = []
  for (const s of sumArr){
    if (s.console && s.console.length){
      for (const c of s.console){
        try{
          if (c.text && c.text.startsWith('module-loaded')){
            // format 'module-loaded Base 234'
            const parts = c.text.split(' ')
            const ms = parseInt(parts[2])
            if (!isNaN(ms)) all.push(ms)
          }
        }catch(e){}
      }
    }
  }
  return avg(all)
}

function compare(){
  const base = path.join(__dirname,'results','baseline','summary.json')
  const imp = path.join(__dirname,'results','improved','summary.json')
  if (!fs.existsSync(base) || !fs.existsSync(imp)){
    console.error('Missing results; run tests first')
    process.exit(1)
  }
  const baseSum = JSON.parse(fs.readFileSync(base))
  const impSum = JSON.parse(fs.readFileSync(imp))

  const metrics = {
    baseline: {scenarios: baseSum.length, avgDuration: avg(baseSum.map(s=>s.metrics?.durationMs).filter(Boolean)), avgFirstPaint: avg(baseSum.map(s=>s.metrics?.firstPaintMs).filter(Boolean))},
    improved: {scenarios: impSum.length, avgDuration: avg(impSum.map(s=>s.metrics?.durationMs).filter(Boolean)), avgFirstPaint: avg(impSum.map(s=>s.metrics?.firstPaintMs).filter(Boolean)), moduleLoadAvg: moduleAvg(impSum)}
  }
  const report = {metrics, comparison:{durationImprovement: metrics.baseline.avgDuration - metrics.improved.avgDuration, firstPaintImprovement: metrics.baseline.avgFirstPaint - metrics.improved.avgFirstPaint, moduleLoadAvg: metrics.improved.moduleLoadAvg}}
  fs.writeFileSync(path.join(__dirname,'compare-report.json'), JSON.stringify(report,null,2))
  console.log('Comparison report written to shared/compare-report.json')
}

compare()
