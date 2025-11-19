import React, {useEffect, useState} from 'react'

function generateFlatFields() {
  // Create 220 fields to simulate a flat, cluttered layout
  const fields = []
  for (let i=0;i<220;i++){
    fields.push({key:`field_${i}`, label:`Field ${i}`, value:`Value ${i}`})
  }
  return fields
}

export default function App(){
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(()=>{
    // simulate heavy upfront load of 4 seconds by default, can be overridden by query params
    const search = window.location.search || '?delay=4200'
    const t0 = Date.now()
    fetch('/api/order' + search)
      .then(r=>r.json())
      .then(data=>{setOrder(data);setLoading(false); console.log('initial-loaded', Date.now()-t0)})
      .catch(err=>{setError(err.message);setLoading(false);console.log('initial-error', err.message)})
  },[])

  if (loading) return <div className="container">Loading order detail...</div>
  if (error) return <div className="container">Error loading: {error}</div>

  const fields = generateFlatFields()

  return (
    <div>
      <div className="header">
        <div>Order Detail — Baseline</div>
        <div className="controls">
          <button className="action-btn">Cancel Order</button>
          <button className="action-btn">Reship</button>
          <button className="action-btn">Modify Address</button>
        </div>
      </div>
      <div className="container">
        <h2>Order ID: {order.id}</h2>
        <p>Customer: {order.customer}</p>
        <div>
          {fields.map(f=>(
            <div key={f.key} className="field-row">
              <div className="field-label">{f.label}</div>
              <div className="field-value">{f.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
