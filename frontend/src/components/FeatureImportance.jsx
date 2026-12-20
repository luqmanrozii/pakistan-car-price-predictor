import BarChart from './BarChart'
import { formatMetric } from '../lib/formatters'

function readableName(feature) {
  if (typeof feature !== 'string' || !feature.trim()) return 'Unnamed feature'
  if (feature === 'CC') return 'Engine capacity (cc)'
  return feature.trim().replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, first => first.toUpperCase())
}

export default function FeatureImportance({ features }) {
  const rows = (Array.isArray(features) ? features : []).map(item => ({
    label: readableName(item?.feature),
    value: Number.isFinite(item?.importance) ? item.importance : null,
  })).sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity))

  return (
    <BarChart compact title="Feature importance"
      description="Each score shows how much the average absolute error changed in PKR when that feature was shuffled. Larger increases suggest the model relies more on that feature. This does not establish causation."
      rows={rows} format={value => formatMetric(value, 2)} />
  )
}
