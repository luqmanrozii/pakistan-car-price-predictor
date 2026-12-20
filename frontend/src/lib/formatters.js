const missing = '—'
const wholeNumber = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 })
const validAmount = value => Number.isFinite(value) && value >= 0

export function formatPKR(value) {
  return validAmount(value) ? `PKR ${wholeNumber.format(value)}` : missing
}

export function formatCompactPrice(value) {
  if (!validAmount(value)) return missing
  if (value >= 10000000) return `PKR ${formatMetric(value / 10000000)} crore`
  if (value >= 100000) return `PKR ${formatMetric(value / 100000)} lakh`
  return formatPKR(value)
}

export function formatMileage(value) {
  return validAmount(value) ? `${wholeNumber.format(value)} km` : missing
}

export function formatMetric(value, precision = 2) {
  if (!Number.isFinite(value)) return missing
  const digits = Number.isInteger(precision) && precision >= 0 && precision <= 20 ? precision : 2
  return value.toLocaleString('en-PK', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}
