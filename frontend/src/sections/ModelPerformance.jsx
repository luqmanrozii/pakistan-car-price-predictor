import { useEffect, useState } from 'react'
import { Activity, Database, RefreshCw, Target, TrendingUp } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import MetricCard from '../components/MetricCard'
import ModelComparison from '../components/ModelComparison'
import FeatureImportance from '../components/FeatureImportance'
import BestModelCard from '../components/BestModelCard'
import { demoLabel, getMetrics, isMockMode } from '../lib/api'
import { formatMetric, formatPKR } from '../lib/formatters'

function Metrics({ data }) {
  const bestModel = typeof data.best_model === 'string' && data.best_model.trim() ? data.best_model : null
  const rows = Number.isSafeInteger(data.rows_used) && data.rows_used >= 0 ? data.rows_used : null

  return (
    <>
      <BestModelCard name={bestModel} />
      <div className="metric-grid">
        <MetricCard icon={TrendingUp} label="R² Score" value={formatMetric(data.r2, 6)}>
          Measures how much variation in prices is explained by the model.
        </MetricCard>
        <MetricCard icon={Target} label="Mean Absolute Error (MAE)" value={formatPKR(data.mae)}>
          Average absolute difference between predicted and actual listing prices.
        </MetricCard>
        <MetricCard icon={Activity} label="Root Mean Squared Error (RMSE)" value={formatPKR(data.rmse)}>
          Gives greater weight to larger prediction errors.
        </MetricCard>
        <MetricCard icon={Database} label="Dataset Rows Used" value={formatMetric(rows, 0)}>
          Number of cleaned dataset records reported by the backend.
        </MetricCard>
      </div>
      <ModelComparison models={data.models} bestModel={bestModel} />
      <FeatureImportance features={data.feature_importance} />
    </>
  )
}

export default function ModelPerformance() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getMetrics().then(response => {
      if (!response || typeof response !== 'object' || Array.isArray(response)) {
        throw new Error('The service returned an invalid metrics response.')
      }
      if (active) setData(response)
    }).catch(reason => {
      if (active) setError(reason.message || 'Please try again.')
    })
    return () => { active = false }
  }, [attempt])

  return (
    <section id="model-performance" className="wrap block-section">
      <SectionHeading label="MODEL INTELLIGENCE">The Science Behind the Prediction</SectionHeading>
      <p className="mx-auto -mt-5 mb-9 max-w-2xl text-center text-muted">
        Explore the machine learning models, evaluation results and vehicle features behind our price estimates.
      </p>
      <div className="space-y-5" aria-live="polite">
        {isMockMode && (
          <p role="note" aria-label={demoLabel} className="rounded-md border border-accent/35 bg-accent/10 p-4 text-center text-sm text-amber-200">
            <strong>Demonstration metrics</strong> — these values are placeholders, not verified model evaluation results.
          </p>
        )}
        {error ? (
          <div className="analytics-card text-center" role="alert">
            <p className="mb-4 text-red-300">Could not load model metrics. {error}</p>
            <button className="button" onClick={() => { setError(''); setAttempt(count => count + 1) }}>
              <RefreshCw aria-hidden /> Retry
            </button>
          </div>
        ) : data ? <Metrics data={data} /> : (
          <div className="metric-grid motion-safe:animate-pulse" role="status">
            <span className="sr-only">Loading model metrics…</span>
            {[TrendingUp, Target, Activity, Database].map((Icon, i) => (
              <div className="analytics-card h-44 space-y-4 text-muted" key={i} aria-hidden>
                <Icon />
                <div className="h-6 w-2/3 rounded bg-line" />
                <div className="h-3 rounded bg-line" />
                <div className="h-3 w-4/5 rounded bg-line" />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
