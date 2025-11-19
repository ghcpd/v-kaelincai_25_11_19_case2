const express = require('express');
const path = require('path');
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname,'src')));
app.get('/health', (req,res)=>res.json({ok:true}));
app.get('/api/module/:name',(req,res)=>{
  const name = req.params.name;
  const delay = Number(req.query.delay||300);
  const fail = req.query.fail === '1';
  setTimeout(()=>{
    if(fail){return res.status(500).json({error:'module failed'});}    
    let payload={name, data:[]};
    for(let i=0;i<3;i++) payload.data.push(`${name}-item-${i}`);
    res.json(payload);
  }, delay);
});
const port = process.env.PORT || 3002;
app.listen(port, ()=>console.log('Improved server running on', port));
