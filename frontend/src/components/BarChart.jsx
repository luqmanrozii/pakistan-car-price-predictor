import { motion, useReducedMotion } from 'framer-motion'

export default function BarChart({ title, description, rows, format, compact = false }) {
  const reduced = useReducedMotion()
  const values = rows.map(row => row.value).filter(Number.isFinite)
  const min = Math.min(0, ...values)
  const max = Math.max(0, ...values)
  const span = max - min || 1
  const zero = -min / span * 100

  return (
    <figure className="analytics-card">
      <figcaption>
        <h3>{title}</h3>
        <p className="text-sm!">{description}</p>
      </figcaption>
      {!rows.length && <p className="mt-6 text-sm text-muted">No data available for this chart.</p>}
      <ul className="mt-6 space-y-5">
        {rows.map(({ label, value, selected }, index) => {
          const valid = Number.isFinite(value)
          const width = valid ? Math.abs(value) / span * 100 : 0
          return (
            <li key={index} className={compact ? 'score-row feature-row' : 'score-row'}>
              <span className={selected ? 'font-semibold text-accent' : ''}>
                {label}{selected && <span className="sr-only"> (best model)</span>}
              </span>
              <span className="text-right font-mono tabular-nums" title={valid ? String(value) : undefined}>
                {valid ? format(value) : 'Unavailable'}
              </span>
              <div className="score-track" aria-hidden>
                {valid && (
                  <motion.div className={selected ? 'score-fill selected' : 'score-fill'}
                    style={{ left: (value < 0 ? zero - width : zero) + '%', width: width + '%',
                      transformOrigin: value < 0 ? 'right' : 'left' }}
                    initial={reduced ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }} transition={{ duration: 0.55, ease: 'easeOut' }} />
                )}
                <span className="zero-line" style={{ left: zero + '%' }} />
              </div>
            </li>
          )
        })}
      </ul>
    </figure>
  )
}
