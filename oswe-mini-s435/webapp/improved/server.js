const express = require('express')
const path = require('path')
const app = express()
const port = process.env.PORT || 3002

app.use(express.static(path.join(__dirname, 'dist')))

const baseOrder = {id:'ORD-123456', customer:'ACME Corp', status:'Processing'}
const shipping = {method:'UPS', address:'123 Main St, Anytown'}
const payment = {method:'Credit Card', amount:123.45}
const logs = ['Order created','Payment received','Picked']

function expandIfLarge(obj, large){
  if (!large) return obj
  const big = JSON.parse(JSON.stringify(obj))
  big.items = Array.from({length:150}).map((_,i)=>({sku:`SKU-${i}`,name:`Product ${i}`,qty:1,price:12.34}))
  big.extraFields = Array.from({length:200}).map((_,i)=>({k:`ef${i}`,v:`v${i}`}))
  return big
}

function delayed(res, data, delay, fail){
  setTimeout(()=>{
    if (fail) return res.status(500).json({error:'Submodule failure'})
    res.json(data)
  }, delay)
}

app.get('/api/order/base', (req,res)=>{
  const delay = parseInt(req.query.delay)||300
  const malformed = req.query.malformed === 'true'
  const large = req.query.large === 'true'
  const fail = req.query.fail === 'true'
  console.log('base endpoint, query:', req.query, 'malformed:', malformed, 'fail:', fail)
  if (malformed) {res.setHeader('content-type','application/json'); return res.send('{bad json}');}
  delayed(res, expandIfLarge(baseOrder,large), delay, fail)
})

app.get('/api/order/shipping', (req,res)=>{
  const delay = parseInt(req.query.delay)||600
  const large = req.query.large === 'true'
  const fail = req.query.fail === 'true' || req.query.failShipping === 'true' || req.query.failShip === 'true'
  console.log('shipping endpoint, query:', req.query, 'fail:', fail)
  delayed(res, expandIfLarge(shipping,large), delay, fail)
})

app.get('/api/order/payment', (req,res)=>{
  const delay = parseInt(req.query.delay)||500
  const missing = req.query.missing === 'true'
  const large = req.query.large === 'true'
  const fail = req.query.fail === 'true' || req.query.failPayment === 'true'
  console.log('payment endpoint, query:', req.query, 'missing:', missing, 'fail:', fail)
  delayed(res, missing?null:expandIfLarge(payment,large), delay, fail)
})

app.get('/api/order/log', (req,res)=>{
  const delay = parseInt(req.query.delay)||800
  const fail = req.query.fail === 'true'
  console.log('log endpoint, query:', req.query, 'fail:', fail)
  delayed(res, logs, delay, fail)
})

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

app.listen(port, ()=>console.log('Improved server running on',port))
