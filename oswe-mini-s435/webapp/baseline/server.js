const express = require('express')
const path = require('path')
const app = express()
const port = process.env.PORT || 3001

app.use(express.static(path.join(__dirname, 'dist')))

app.get('/api/order', (req, res) => {
  const delay = parseInt(req.query.delay) || 0
  const missingPayment = req.query.missingPayment === 'true'
  const malformed = req.query.malformed === 'true'
  const failShipping = req.query.failShipping === 'true'

  setTimeout(()=>{
    if (req.query.fail === 'true') {
      return res.status(500).json({error:'Simulated failure'})
    }

    if (malformed) {
      // send an intentionally malformed response
      res.setHeader('content-type','application/json')
      return res.send('{ this is not valid json }')
    }

    const items = Array.from({length:req.query.large==='true'?150:7}).map((_,i)=>({sku:`SKU-${i}`,name:`Product ${i}`,qty:1,price:12.34,attrs: Array.from({length:3}).map((_,j)=>({k:`k${j}`,v:`v${j}`}))}))
    const order = {
      id: 'ORD-123456',
      customer: 'ACME Corp',
      base: {orderDate: '2024-11-19', status: 'Processing', fields:Array.from({length:200}).map((_,i)=>({k:`f${i}`,v:`val${i}`}))},
      shipping: failShipping ? {error:'timeout'} : {method:'UPS', address:'123 Main St, Anytown'},
      payment: missingPayment ? null : {method:'Credit Card', amount: 123.45},
      items
    }

    res.json(order)
  }, delay)
})

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

app.listen(port, ()=>console.log('Baseline server running on',port))
