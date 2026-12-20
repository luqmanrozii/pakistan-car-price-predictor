import BarChart from './BarChart'
import { formatMetric, formatPKR } from '../lib/formatters'

export default function ModelComparison({ models, bestModel }) {
  const rows = (Array.isArray(models) ? models : []).map(model => ({
    label: typeof model?.name === 'string' && model.name.trim() ? model.name : 'Unnamed model',
    selected: Boolean(bestModel) && model?.name === bestModel,
    mae: model?.mae >= 0 ? model.mae : null,
    r2: model?.r2,
  }))

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <BarChart title="Model comparison by MAE"
        description="Lower is better. Bars start at zero and show the average absolute error in PKR."
        rows={rows.map(row => ({ ...row, value: row.mae }))} format={formatPKR} />
      <BarChart title="Model comparison by R²"
        description="Higher is generally better. Negative scores extend left of zero."
        rows={rows.map(row => ({ ...row, value: row.r2 }))} format={value => formatMetric(value, 6)} />
    </div>
  )
}
