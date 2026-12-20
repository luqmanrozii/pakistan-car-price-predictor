import { formatCompactPrice, formatPKR } from '../lib/formatters'

export default function PriceRange({ low, high, position }) {
  return (
    <section className="rounded-lg border border-line bg-[#0b0d10] p-4" aria-label="Estimated price range">
      {position === null ? (
        <p className="text-center text-sm text-muted">Estimated range unavailable for this prediction.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 text-sm font-semibold tabular-nums">
            <div title={formatPKR(low)}>
              <span className="block text-xs font-normal text-muted">Lower estimate</span>
              {formatCompactPrice(low)}
            </div>
            <div title={formatPKR(high)} className="text-right">
              <span className="block text-xs font-normal text-muted">Upper estimate</span>
              {formatCompactPrice(high)}
            </div>
          </div>
          <div aria-hidden className="relative mx-1 mt-4 mb-1 h-1.5 rounded-full bg-line">
            <div className="h-full rounded-full bg-accent" style={{ width: position * 100 + '%' }} />
            <span className="range-marker" style={{ left: position * 100 + '%' }} />
          </div>
        </>
      )}
    </section>
  )
}
