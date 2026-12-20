import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CircleAlert, Gauge } from 'lucide-react'
import { demoLabel, isMockMode } from '../lib/api'
import PriceGauge from './PriceGauge'
import PriceRange from './PriceRange'
import VehicleSummary from './VehicleSummary'

function Estimate({ prediction, vehicle }) {
  const reduced = useReducedMotion()
  const { predicted_price: price, low, high } = prediction
  const validRange = Number.isSafeInteger(low) && Number.isSafeInteger(high)
    && low >= 0 && low < high && low <= price && price <= high
  const position = validRange ? (price - low) / (high - low) : null

  return (
    <motion.div className="space-y-5" initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      {isMockMode && (
        <p className="rounded-md border border-accent/30 bg-accent/10 px-3 py-2 text-sm text-amber-200">
          <strong>{demoLabel}</strong> — this is a sample result, not a live ML prediction.
        </p>
      )}
      <PriceGauge price={price} low={low} high={high} position={position} />
      <PriceRange low={low} high={high} position={position} />
      <VehicleSummary vehicle={vehicle} />
      <p className="border-t border-line pt-4 text-sm text-muted">Estimate based on historical listing data, not a market valuation.</p>
    </motion.div>
  )
}

export default function ResultDashboard({ result }) {
  const panel = useRef(null)
  useEffect(() => {
    if (result?.status !== 'success') return
    const { top } = panel.current.getBoundingClientRect()
    if (top < 72 || top > window.innerHeight / 2) {
      panel.current.scrollIntoView({ block: 'start' })
    }
  }, [result])

  return (
    <aside ref={panel} className="estimate-panel" aria-labelledby="estimate-heading" aria-live="polite">
      <h3 id="estimate-heading" className="flex items-center gap-3">
        <Gauge className="shrink-0 text-accent" aria-hidden /> Your Price Estimate
      </h3>
      {!result && (
        <div className="price-dial py-10 text-center">
          <Gauge size={76} strokeWidth={1.1} className="mx-auto mb-5 text-accent" aria-hidden />
          <p className="mx-auto max-w-xs text-muted">Complete the vehicle details to receive your estimated car price.</p>
        </div>
      )}
      {result?.status === 'loading' && (
        <div className="py-6 text-center">
          <p>Analyzing vehicle specifications...</p>
          <div className="mt-6 space-y-5 motion-safe:animate-pulse" aria-hidden>
            <div className="mx-auto aspect-[2/1] w-3/4 rounded-t-full border-8 border-b-0 border-line" />
            <div className="mx-auto h-8 w-2/3 rounded bg-line" />
            <div className="h-20 rounded bg-line" />
          </div>
        </div>
      )}
      {result?.status === 'error' && (
        <div className="space-y-3 py-6">
          <CircleAlert className="text-[#ef4444]" aria-hidden />
          <p>{result.message}</p>
          <p className="text-sm text-muted">Review your details and select Predict Car Price to try again.</p>
        </div>
      )}
      {result?.status === 'success' && <Estimate {...result} />}
    </aside>
  )
}
