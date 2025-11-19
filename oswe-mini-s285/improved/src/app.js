// Improved modular page with async module loading, skeletons, caching, retry, and accessibility
const modules = ['base','shipping','payment','log'];
function $(sel){return document.querySelector(sel)}
function renderSkeleton(target){
  const body = target.querySelector('.card-body');
  body.innerHTML = '';
  for(let i=0;i<3;i++){const s=document.createElement('div');s.className='skeleton';body.appendChild(s)}
}
function renderData(target,data){
  const body = target.querySelector('.card-body');
  body.innerHTML='';
  if(!data||!data.data){ body.textContent='No data'; return; }
  data.data.forEach(d=>{ const p=document.createElement('div'); p.textContent=d; body.appendChild(p);});
}
function renderError(target,err, name){
  const body = target.querySelector('.card-body');
  body.innerHTML='';
  const b = document.createElement('div'); b.className='error-banner'; b.textContent = `${name} failed: ${err}`;
  const btn = document.createElement('button'); btn.textContent='Retry'; btn.onclick=()=> loadModule(name, true);
  body.appendChild(b); body.appendChild(btn);
}
async function loadModule(name, force=false){
  const el = $(`#module-${name}`);
  renderSkeleton(el);
  const cacheKey = `module:${name}`;
  const params = new URLSearchParams(location.search);
  const failShipping = params.get('failShipping') === '1';
  if(!force){ // allow test to bypass cache when failing shipping
    if(!(failShipping && name==='shipping')){ const cached = localStorage.getItem(cacheKey); if(cached){ renderData(el, JSON.parse(cached)); return;} }
  }
  try{
    const t0 = performance.now();
    // respect optional fail flag passed via URL for test scenarios
    const params = new URLSearchParams(location.search);
    const failShipping = params.get('failShipping') === '1';
    const delay = params.get('delay') || Math.floor(Math.random()*300)+100;
    const failQuery = (failShipping && name==='shipping') ? '&fail=1' : '';
    const resp = await fetch(`/api/module/${name}?delay=${delay}${failQuery}`);
    if(!resp.ok) throw new Error('HTTP '+resp.status);
    const data = await resp.json();
    localStorage.setItem(cacheKey, JSON.stringify(data));
    renderData(el,data);
    const t1 = performance.now();
    console.log(`Loaded ${name} in ${Math.round(t1-t0)}ms`);
  }catch(e){
    renderError(el,e.message, name);
  }
}
// load modules asynchronously, but base is loaded first
(async ()=>{
  // base is light and immediate
  const baseEl = document.getElementById('module-base');
  baseEl.querySelector('.card-body').textContent = 'Order #0001\nCustomer: ACME';
  // load other modules
  for(const m of ['shipping','payment','log']){
    loadModule(m);
  }
})();
// Simple action bar handlers
$('#btn-cancel').addEventListener('click',()=>alert('Cancel requested'));
$('#btn-reship').addEventListener('click',()=>alert('Reship requested'));
$('#btn-modify').addEventListener('click',()=>alert('Modify requested'));
