// Baseline monolithic rendering: heavy synchronous load
const container = document.getElementById('monolith');
function renderFields(count=220){
  for(let i=0;i<count;i++){
    const el = document.createElement('div');
    el.className = 'field';
    el.textContent = `Field ${i+1}: ${Math.random().toString(36).slice(2,10)}`;
    container.appendChild(el);
  }
}
// deep nested operations hidden behind long menu
function addOperations(){
  const op = document.createElement('div');
  op.className='action';
  op.innerHTML = '<button>Cancel Order</button> <button>Modify Address</button> <button>Reship</button>';
  container.appendChild(op);
}
// simulate heavy computation at load
const t0 = performance.now();
for(let j=0;j<50;j++){
  // busy loop simulate slow load
  const a = new Array(20000).fill(0).map((_,i)=>i*i);
}
renderFields();
addOperations();
const t1 = performance.now();
console.log('Baseline load time ms',Math.round(t1-t0));
