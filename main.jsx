import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {meanP95} from './usage.js'
import './style.css'

const number = n => n.toLocaleString('en-US')
const money = n => n.toLocaleString('en-US',{style:'currency',currency:'USD'})
const sum = (rows,key) => rows.reduce((total,row)=>total+row[key],0)
const rate = rows => (100*sum(rows,'errors')/sum(rows,'requests')).toFixed(2)+'%'
const latency = rows => meanP95(rows)==null?'—':number(Math.round(meanP95(rows)))+' ms'
const metrics = [
  ['Requests',rows=>number(sum(rows,'requests'))],
  ['Error rate',rate],
  ['Total cost',rows=>money(sum(rows,'cost_usd'))]
]
function Trend({rows}) {
  const [metric,setMetric] = useState(0)
  const days = Object.values(Object.groupBy(rows,row=>row.date))
  const value = metrics[metric][1]
  const values = days.map(day=>parseFloat(value(day).replace(/[$,]/g,'')))
  const max = Math.max(...values)
  return <section><header><h2>Daily trend</h2><select aria-label="Trend metric" value={metric} onChange={e=>setMetric(+e.target.value)}>
    {metrics.map(([name],i)=><option key={name} value={i}>{name}</option>)}</select></header>
    <div className="plot">{days.map((day,i)=><div className="column" key={day[0].date} tabIndex={0}>
      <div className="bar" style={{height:100*values[i]/(max||1)+'%'}}/>
      <small>{day[0].date.slice(-2)}</small>
      <span>Oct {day[0].date.slice(-2)} · {value(day)}</span>
    </div>)}</div></section>
}
function Dashboard({all}) {
  const [service,set] = useState('')
  const groups = Object.groupBy(all,row=>row.service)
  const rows = service?groups[service]:all
  const search = groups.search
  const last = search.slice(-7), prior = search.slice(-14,-7)
  return <main>
    <b>OPERATIONS &nbsp; / &nbsp; OCT 1–30, 2026</b>
    <header><h1>Service usage</h1><select aria-label="Service" value={service} onChange={e=>set(e.target.value)}>
      <option value="">All services</option>{Object.keys(groups).sort().map(name=><option key={name}>{name}</option>)}
    </select></header>
    <div className="cards">{metrics.map(([name,format])=><section key={name}>{name}<strong>{format(rows)}</strong></section>)}</div>
    <aside><div><h2>Search is degrading</h2>Oct 24–30 vs Oct 17–23 · Error rate rose from <em>{rate(prior)} to {rate(last)}</em>. Mean daily p95 rose from <em>{latency(prior)} to {latency(last)}</em>.</div>
    <button onClick={()=>set(service==='search'?'':'search')}>{service==='search'?'All services':'View search'} →</button></aside>
    <Trend rows={rows}/>
    <section><h2>Service breakdown</h2><div className="scroll"><table><thead><tr>{['Service','Requests','Errors','Error rate','Mean p95','Cost'].map(t=><th key={t}>{t}</th>)}</tr></thead>
    <tbody>{Object.entries(groups).filter(([name])=>!service||service===name).sort((a,b)=>sum(b[1],'errors')-sum(a[1],'errors')).map(([name,data])=>
      <tr key={name}><td>{name}</td><td>{number(sum(data,'requests'))}</td><td>{number(sum(data,'errors'))}</td><td>{rate(data)}</td><td>{latency(data)}</td><td>{money(sum(data,'cost_usd'))}</td></tr>)}</tbody></table></div>
    <footer>Mean p95 excludes missing readings. Web-gateway has no Oct 19 record. Payments-api has two distinct readings that day.</footer></section>
  </main>
}
const root = createRoot(document.getElementById('root'))
root.render('Loading usage…')
fetch('/api/usage').then(r=>{if(!r.ok) throw Error(); return r.json()})
.then(all=>root.render(<Dashboard all={all}/>)).catch(()=>root.render('Usage unavailable. Reload to retry.'))
