import { Gauge } from 'lucide-react'

export const links = [
  ['home', 'Home'],
  ['predictor', 'Predictor'],
  ['how-it-works', 'How It Works'],
  ['model-performance', 'Model Performance'],
]

export default function Brand() {
  return (
    <a href="#home" className="inline-flex items-center gap-2 text-xl font-black tracking-tight">
      <Gauge aria-hidden size={34} strokeWidth={2.5} className="text-accent" />
      <span>AutoPredict <span className="text-accent">PK</span></span>
    </a>
  )
}
