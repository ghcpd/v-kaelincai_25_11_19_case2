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
    if(s.id==='error'){
      // force shipping module to fail
      await page.goto('http://localhost:3002/?failShipping=1', {waitUntil:'networkidle2'});
    } else {
      await page.goto('http://localhost:3002', {waitUntil:'networkidle2'});
    }
    // simple checks
    const tLoad = Date.now()-tStart;
    const modules = await page.$$eval('.card', els => els.map(e=>e.id));
    const skeletons = await page.$$eval('.skeleton', els => els.length>0);
    const hasActionBar = await page.$eval('#topbar', ()=>true).catch(()=>false);
    const retryButton = await page.$eval('.card-body button', ()=>true).catch(()=>false);
    results.push({id:s.id,load:tLoad,modules, skeletons,hasActionBar,retryButton});
    // If error scenario: click retry
    if(s.id==='error'){
      await page.click('.card-body button');
      await page.waitForTimeout(500);
      results[results.length-1].retryClicked=true;
    }
  }
  await browser.close();
  fs.writeFileSync('results.json', JSON.stringify(results,null,2));
  console.log('Improved tests complete');
})();