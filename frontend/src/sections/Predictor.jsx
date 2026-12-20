import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, RefreshCw } from 'lucide-react'
import ResultDashboard from '../components/ResultDashboard'
import SectionHeading from '../components/SectionHeading'
import VehicleForm from '../components/VehicleForm'
import { getOptions, predictPrice } from '../lib/api'

export default function Predictor() {
  const [options, setOptions] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)
  const requestId = useRef(0)

  useEffect(() => {
    let active = true
    getOptions()
      .then(data => { if (active) setOptions(data) })
      .catch(error => { if (active) setLoadError(error.message) })
    return () => { active = false }
  }, [attempt])

  function clearResult() {
    requestId.current += 1
    setResult(null)
  }

  async function predict(vehicle) {
    const id = ++requestId.current
    setResult({ status: 'loading' })
    try {
      const prediction = await predictPrice(vehicle)
      if (id !== requestId.current) return
      if (!Number.isSafeInteger(prediction?.predicted_price) || prediction.predicted_price < 0 ||
          prediction.currency !== 'PKR') {
        throw new Error('The service did not return a valid price in PKR.')
      }
      setResult({ status: 'success', vehicle, prediction })
    } catch (error) {
      if (id !== requestId.current) return
      setResult({ status: 'error', message: error.message })
      throw error
    }
  }

  return (
    <section id="predictor" className="wrap block-section">
      <SectionHeading label="Price Predictor">Find Your Car's Estimated Price</SectionHeading>
      <div className="predictor-layout">
        <div className="vehicle-panel">
          {loadError ? (
            <div className="text-center">
              <p role="alert" className="mb-4 text-red-300">Could not load vehicle options. {loadError}</p>
              <button className="button" onClick={() => {
                setLoadError('')
                setAttempt(attempt + 1)
              }}>
                <RefreshCw aria-hidden /> Retry
              </button>
            </div>
          ) : options ? (
            <VehicleForm options={options} onPredict={predict} clearResult={clearResult} busy={result?.status === 'loading'} />
          ) : (
            <p role="status" className="flex items-center justify-center gap-3 text-muted">
              <LoaderCircle aria-hidden className="motion-safe:animate-spin text-accent" /> Loading vehicle options…
            </p>
          )}
        </div>
        <ResultDashboard result={result} />
      </div>
    </section>
  )
}
