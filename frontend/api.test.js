// Run from frontend with node --test api.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'vite'
import { formatCompactPrice, formatMetric, formatMileage, formatPKR } from './src/lib/formatters.js'

const payload = {
  make: 'Toyota', model: 'Corolla', version: 'GLi 1.3 VVTi',
  year: 2018, mileage: 65000, cc: 1300,
  assembly: 'Local', city: 'Lahore', transmission: 'Manual',
}

// Compile the standalone service with Vite without changing the UI or .env.
async function loadApi(mock) {
  const [bundle] = await build({
    configFile: false,
    logLevel: 'silent',
    define: {
      'import.meta.env.VITE_USE_MOCK': JSON.stringify(String(mock)),
      'import.meta.env.VITE_API_URL': JSON.stringify('http://127.0.0.1:8000/'),
    },
    build: {
      write: false,
      lib: { entry: 'src/lib/api.js', formats: ['es'] },
      rollupOptions: { output: { inlineDynamicImports: true } },
    },
  })
  return import('data:text/javascript;base64,' + Buffer.from(bundle.output[0].code).toString('base64'))
}

test('mock endpoints preserve response fields, delay and validation without fetch', async t => {
  const api = await loadApi(true)
  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected network request'))
  const start = Date.now()
  const [health, options, result, metrics] = await Promise.all([
    api.getHealth(), api.getOptions(), api.predictPrice(payload), api.getMetrics(),
  ])
  assert.ok(Date.now() - start >= 550)
  assert.equal(api.demoLabel, 'Demonstration data')
  assert.deepEqual(health, { status: 'ok' })
  assert.deepEqual(options.year_range, [1990, 2021])
  assert.ok(options.makes.Toyota.Corolla.includes(payload.version))
  assert.ok(options.cities.includes(payload.city))
  assert.deepEqual(options.transmissions, ['Automatic', 'Manual'])
  assert.deepEqual(options.assemblies, ['Imported', 'Local'])
  assert.deepEqual(result, { predicted_price: 2901674, low: 2671010, high: 3132337, currency: 'PKR' })
  assert.equal(metrics.best_model, 'RandomForest')
  assert.equal(metrics.models.length, 3)
  assert.equal(metrics.feature_importance.length, 9)
  assert.ok(Number.isInteger(metrics.rows_used))
  for (const row of [metrics, ...metrics.models]) {
    for (const field of ['mae', 'rmse', 'r2']) assert.ok(Number.isFinite(row[field]))
  }
  for (const row of metrics.feature_importance) {
    assert.equal(typeof row.feature, 'string')
    assert.ok(Number.isFinite(row.importance))
  }
  await Promise.all([
    assert.rejects(api.predictPrice({ ...payload, model: 'City' }), { status: 400 }),
    assert.rejects(api.predictPrice({ ...payload, year: 2022 }), { status: 422, message: /year/ }),
    assert.rejects(api.predictPrice({}), { status: 422 }),
    assert.rejects(api.predictPrice({ ...payload, extra: true }), { status: 422 }),
  ])
  assert.equal(fetch.mock.callCount(), 0)
})

test('real mode uses fetch, preserves errors and never substitutes samples', async t => {
  const api = await loadApi(false)
  assert.equal(api.demoLabel, '')
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ test: true }))
  for (const [path, call] of Object.entries({
    health: api.getHealth, options: api.getOptions, metrics: api.getMetrics, predict: api.predictPrice,
  })) {
    assert.deepEqual(await call(payload), { test: true })
    const [url, init] = fetch.mock.calls.at(-1).arguments
    assert.equal(url, 'http://127.0.0.1:8000/' + path)
    assert.equal(init.method, path === 'predict' ? 'POST' : 'GET')
    if (path === 'predict') {
      assert.equal(init.headers['Content-Type'], 'application/json')
      assert.deepEqual(JSON.parse(init.body), payload)
    }
  }
  fetch.mock.mockImplementation(async () => new Response('invalid'))
  await assert.rejects(api.getHealth(), /invalid JSON/)
  fetch.mock.mockImplementation(async () => new Response('unavailable', { status: 503 }))
  await assert.rejects(api.getMetrics(), { status: 503 })
  const detail = [{ loc: ['body', 'cc'], msg: 'Field required' }]
  fetch.mock.mockImplementation(async () => Response.json({ detail }, { status: 422 }))
  await assert.rejects(api.predictPrice({}), { status: 422, detail, message: 'cc: Field required' })
  fetch.mock.mockImplementation(async () => { throw new TypeError('Failed to fetch') })
  await assert.rejects(api.getOptions(), /connection/)
  fetch.mock.mockImplementation((url, { signal }) =>
    new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason))))
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const pending = api.getHealth()
  t.mock.timers.tick(10000)
  await assert.rejects(pending, /timed out/)
})

test('formatting handles PKR units, mileage, precision, zero and invalid data', () => {
  assert.equal(formatPKR(0), 'PKR 0')
  assert.equal(formatCompactPrice(2901674), 'PKR 29.02 lakh')
  assert.equal(formatCompactPrice(12500000), 'PKR 1.25 crore')
  assert.equal(formatMileage(65000), '65,000 km')
  assert.equal(formatMetric(0.964723, 6), '0.964723')
  for (const format of [formatPKR, formatCompactPrice, formatMileage, formatMetric]) {
    for (const invalid of [null, undefined, NaN, Infinity, '']) assert.equal(format(invalid), '—')
  }
})
