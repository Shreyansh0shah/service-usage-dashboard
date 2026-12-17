import express from 'express'
import data from './service-usage.json' with {type:'json'}
import {clean} from './usage.js'

const rows = clean(data)
const app = express()
app.get('/api/usage', (req,res) => {
  const service = req.query.service
  if (service !== undefined && typeof service !== 'string') return res.sendStatus(400)
  const key = service?.trim().toLowerCase()
  res.json(key ? rows.filter(row => row.service === key) : rows)
})
app.use(express.static('dist'))
const port = Number(process.env.PORT || 3000)
app.listen(port,'127.0.0.1',(error)=>{if(error) throw error; console.log('http://127.0.0.1:'+port)})
