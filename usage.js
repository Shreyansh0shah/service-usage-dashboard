export function clean(rows) {
  const unique = new Map()
  for (const row of rows) {
    const service = row.service.trim().toLowerCase()
    const key = JSON.stringify([row.date, service, row.region,row.requests,row.errors,row.cost_usd,row.p95_ms])
    if (!unique.has(key)) unique.set(key, {
      ...row, service, cost_usd: Math.abs(row.cost_usd)
    })
  }
  return [...unique.values()].sort((a,b) => a.date.localeCompare(b.date))
}

export function meanP95(rows) {
  const values = rows.map(row => row.p95_ms).filter(Number.isFinite)
  return values.length ? values.reduce((a,b) => a+b, 0) / values.length : null
}
