const puppeteer = require('puppeteer');
const fs = require('fs');
const scenarios = require('./test_scenarios.json');
(async()=>{
  const browser = await puppeteer.launch({args:['--no-sandbox','--disable-setuid-sandbox']});
  const page = await browser.newPage();
  const results = [];
  for(const s of scenarios){
    await page.setViewport(s.viewport);
    const tStart = Date.now();
    await page.goto('http://localhost:3001', {waitUntil:'networkidle2'});
    const tLoad = Date.now()-tStart;
    const fields = await page.$$eval('.field', els => els.length);
    const hasMobile = s.viewport.width<500 ? true : false;
    results.push({id:s.id, load:tLoad, fields});
  }
  await browser.close();
  fs.writeFileSync('results.json', JSON.stringify(results,null,2));
  console.log('Baseline tests complete');
})();