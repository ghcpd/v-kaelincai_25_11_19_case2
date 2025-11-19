const fs = require('fs');
const agg = JSON.parse(fs.readFileSync('aggregated_results.json'));
const baseline = agg.baseline||[];
const improved = agg.improved||[];
function summarize(list){
  return list.map(r=>({id:r.id,load:r.load,modules:r.modules? r.modules.length : null}));
}
const report = {baseline: summarize(baseline), improved: summarize(improved)};
fs.writeFileSync('comparison_report.json', JSON.stringify(report,null,2));
console.log('Comparison report written');
