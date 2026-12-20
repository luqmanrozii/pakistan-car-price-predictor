import { Trophy } from 'lucide-react'

export default function BestModelCard({ name }) {
  return (
    <div className="best-model flex flex-wrap items-center gap-x-5 gap-y-3 rounded-lg border border-accent/35 p-5">
      <Trophy className="text-accent" size={30} aria-hidden />
      <div className="min-w-0">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Best Model</p>
        <h3 className="mb-0! text-xl!">{name || 'Unavailable'}</h3>
      </div>
      <p className="text-sm text-muted sm:ml-auto">
        {name ? 'Selected by the backend evaluation process.' : 'The response did not identify a selected model.'}
      </p>
    </div>
  )
}
