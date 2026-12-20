import { MapPin, BrainCircuit, Zap } from 'lucide-react'

const features = [
  [MapPin, 'Pakistan Market Data', 'Based on local used-car listings.'],
  [BrainCircuit, 'Machine Learning Estimates', 'Powered by a Random Forest model.'],
  [Zap, 'Instant Price Predictions', 'Get an estimate and price range in PKR.'],
]

export default function Features() {
  return (
    <div className="border-y border-line bg-surface">
      <ul className="wrap grid gap-6 py-8 md:grid-cols-3 md:gap-0">
        {features.map(([Icon, title, description]) => (
          <li key={title} className="flex items-center gap-4 border-line md:px-5 md:not-first:border-l md:first:pl-0 md:last:pr-0 lg:justify-center">
            <Icon aria-hidden className="shrink-0 text-accent" size={32} strokeWidth={1.6} />
            <div>
              <h2 className="font-bold">{title}</h2>
              <p className="mt-1 text-sm text-muted">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
