import React, {useEffect, useState} from 'react'

function useCachedFetch(key, url) {
  const cacheKey = `cache:${key}`
  const [state, setState] = useState({loading:true,data:null,error:null})

  useEffect(()=>{
    let cancelled = false
    const cached = localStorage.getItem(cacheKey)
    if (cached) {
      setState({loading:false,data:JSON.parse(cached),error:null})
      return
    }
    setState(s=>({...s,loading:true}))
    fetch(url)
      .then(r=>{
        if (!r.ok) throw new Error('Network response not ok')
        return r.json()
      })
      .then(data=>{if (!cancelled){localStorage.setItem(cacheKey, JSON.stringify(data)); setState({loading:false,data,error:null})}})
      .catch(err=>{ if (!cancelled) setState({loading:false,data:null,error:err.message}) })
    return ()=>{cancelled = true}
  },[key,url])
  return [state, ()=>{localStorage.removeItem(cacheKey); setState({loading:true,data:null,error:null})}]
}

function Card({title, children, loading, error, onRetry}){
  return (
    <div className="card" role="region" aria-label={title}>
      <div className="module-head"><strong>{title}</strong>{error? <div className="error-banner">{error} <button onClick={onRetry}>Retry</button></div>:null}</div>
      <div className="module-body">
        {loading ? <div><div className="skeleton" style={{width:'60%',height:20,marginBottom:8}}></div><div className="skeleton" style={{width:'90%',height:12}}></div></div> : children}
      </div>
    </div>
  )
}

export default function App(){
  const search = window.location.search || ''
  const t0 = Date.now()
  const [baseState, baseRetry] = useCachedFetch('base',`/api/order/base${search}`)
  const [shipState, shipRetry] = useCachedFetch('shipping',`/api/order/shipping${search}`)
  const [payState, payRetry] = useCachedFetch('payment',`/api/order/payment${search}`)
  const [logState, logRetry] = useCachedFetch('log',`/api/order/log${search}`)
  
  // log metrics when modules load
  useEffect(()=>{
    if (!baseState.loading && baseState.data) console.log('module-loaded', 'Base', Date.now()-t0)
  },[baseState.loading])
  useEffect(()=>{
    if (!shipState.loading && shipState.data) console.log('module-loaded', 'Shipping', Date.now()-t0)
  },[shipState.loading])
  useEffect(()=>{
    if (!payState.loading && payState.data) console.log('module-loaded', 'Payment', Date.now()-t0)
  },[payState.loading])
  useEffect(()=>{
    if (!logState.loading && logState.data) console.log('module-loaded', 'Log', Date.now()-t0)
  },[logState.loading])

  return (
    <div>
      <div className="header">
        <div className="title">Order Detail — Improved</div>
        <div className="actions action-bar">
          <button className="action-btn" aria-label="cancel">Cancel</button>
          <button className="action-btn" aria-label="reship">Reship</button>
          <button className="action-btn" aria-label="modify">Modify Address</button>
        </div>
      </div>

      <div className="container">
        <Card title="Base" loading={baseState.loading} error={baseState.error} onRetry={baseRetry}>
          <p>Order ID: {baseState.data?.id}</p>
          <p>Customer: {baseState.data?.customer}</p>
          <p>Status: {baseState.data?.status}</p>
        </Card>

        <Card title="Shipping" loading={shipState.loading} error={shipState.error} onRetry={shipRetry}>
          <p>Method: {shipState.data?.method}</p>
          <p>Address: {shipState.data?.address}</p>
        </Card>

        <Card title="Payment" loading={payState.loading} error={payState.error} onRetry={payRetry}>
          {payState.data ? (
            <>
              <p>Method: {String(payState.data.method)}</p>
              <p>Amount: {String(payState.data.amount)}</p>
            </>
          ) : (
            <div>No payment information available</div>
          )}
        </Card>

        <Card title="Operation Log" loading={logState.loading} error={logState.error} onRetry={logRetry}>
          <ul>
            {logState.data?.map((l,i)=>(<li key={i}>{l}</li>))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
