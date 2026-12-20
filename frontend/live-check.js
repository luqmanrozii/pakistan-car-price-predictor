// Optional live contract check. Run with Node from frontend while FastAPI is running.
import assert from 'node:assert/strict'
import { loadEnv } from 'vite'
import { validateVehicle } from './src/lib/validation.js'

const { VITE_API_URL } = loadEnv('development', process.cwd())
const origin = 'http://localhost:5173'

async function check(path, payload, status = 200) {
  const response = await fetch(new URL(path, VITE_API_URL), {
    method: payload ? 'POST' : 'GET',
    headers: payload ? { origin, 'Content-Type': 'application/json' } : { origin },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  })
  assert.equal(response.status, status, path)
  assert.equal(response.headers.get('access-control-allow-origin'), origin)
  const data = await response.json()
  console.log(path, status, path === '/options' ? Object.keys(data.makes).length + ' makes' : data)
  return data
}

assert.deepEqual(await check('/health'), { status: 'ok' })
const options = await check('/options')
assert.deepEqual(options.year_range, [1990, 2021])
const metrics = await check('/metrics')
assert.ok(metrics.models.some(model => model.name === metrics.best_model))
assert.ok(Number.isSafeInteger(metrics.rows_used))
for (const row of [metrics, ...metrics.models]) {
  for (const field of ['mae', 'rmse', 'r2']) assert.ok(Number.isFinite(row[field]))
}
for (const row of metrics.feature_importance) {
  assert.equal(typeof row.feature, 'string')
  assert.ok(Number.isFinite(row.importance))
}

const preflight = await fetch(new URL('/predict', VITE_API_URL), {
  method: 'OPTIONS',
  headers: { origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' },
})
assert.ok(preflight.ok)
assert.equal(preflight.headers.get('access-control-allow-origin'), origin)
assert.match(preflight.headers.get('access-control-allow-methods'), /POST/)

const example = {
  make: 'Toyota', model: 'Corolla', version: 'GLi 1.3 VVTi', year: 2018,
  mileage: 65000, cc: 1300, assembly: 'Local', city: 'Lahore', transmission: 'Manual',
}
for (const vehicle of [
  example,
  { ...example, make: 'Honda', model: 'City', version: '1.3 i-VTEC', year: 2017, mileage: 81000, city: 'Karachi' },
]) {
  assert.deepEqual(validateVehicle(vehicle, options), {})
  console.log(vehicle)
  const result = await check('/predict', vehicle)
  for (const key of ['predicted_price', 'low', 'high']) assert.ok(Number.isSafeInteger(result[key]))
  assert.equal(result.currency, 'PKR')
  assert.ok(result.low <= result.predicted_price && result.predicted_price <= result.high)
}
await check('/predict', { ...example, model: 'City' }, 400)
await check('/predict', { ...example, mileage: 0 }, 422)
