import { motion, useReducedMotion } from 'framer-motion'
import { formatCompactPrice, formatPKR } from '../lib/formatters'

const arc = 'M 22 164 A 148 148 0 0 1 318 164'

export default function PriceGauge({ price, low, high, position }) {
  const reduced = useReducedMotion()
  const transition = { duration: reduced ? 0 : 0.85, ease: [0.2, 0.75, 0.25, 1] }
  const scale = position === null ? 'Range unavailable' : `Scale from ${formatPKR(low)} to ${formatPKR(high)}`

  return (
    <figure className="price-dial text-center">
      <svg viewBox="0 0 340 185" className="mx-auto w-full max-w-72" role="img"
        aria-label={`Estimated price ${formatPKR(price)}. ${scale}.`}>
        <defs>
          <linearGradient id="steel" x2="0.4" y2="1">
            <stop stopColor="#64748b" />
            <stop offset=".5" stopColor="#e2e8f0" />
            <stop offset="1" stopColor="#475569" />
          </linearGradient>
        </defs>
        <path d={arc} fill="none" stroke="#303741" strokeWidth="9" strokeLinecap="round" />
        {position !== null && position > 0 && (
          <motion.path d={arc} fill="none" stroke="#f59e0b" strokeWidth="9" strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 4px #f59e0b66)' }}
            initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: position }} transition={transition} />
        )}
        {Array.from({ length: 41 }, (_, i) => (
          <line key={i} transform={`rotate(${i * 4.5} 170 164)`} x1="35" x2={i % 5 ? 42 : 52}
            y1="164" y2="164" stroke={i % 5 ? '#657180' : '#d1d9e3'} strokeWidth={i % 5 ? 1.4 : 3} />
        ))}
        {position !== null && (
          <motion.g style={{ originX: '170px', originY: '164px', transformBox: 'view-box' }}
            initial={reduced ? false : { rotate: 0 }} animate={{ rotate: position * 180 }} transition={transition}>
            <path d="M58 164 L172 158 L191 164 L172 170 Z" fill="#f59e0b" />
            <path d="M58 164 L172 158 L172 164 Z" fill="#ffda91" />
          </motion.g>
        )}
        <circle cx="170" cy="164" r="14" fill="#15191f" stroke="url(#steel)" strokeWidth="4" />
        <circle cx="170" cy="164" r="5" fill="#94a3b8" />
      </svg>
      <figcaption className="mt-2 tabular-nums">
        <strong className="block text-2xl tracking-tight text-accent sm:text-3xl">{formatCompactPrice(price)}</strong>
        <span className="text-sm text-muted">{formatPKR(price)}</span>
      </figcaption>
    </figure>
  )
}
