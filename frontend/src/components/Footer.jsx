import { Github } from 'lucide-react'
import Brand, { links } from './Brand'

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface text-sm text-muted">
      <div className="wrap py-10">
        <div className="grid gap-8 md:grid-cols-[2fr_1fr_2fr]">
          <div>
            <Brand />
            <p className="mt-3 max-w-xs">Machine learning for used-car price estimation in Pakistan.</p>
          </div>
          <nav aria-label="Footer" className="grid justify-items-start gap-2">
            {links.map(([id, label]) => <a key={id} href={'#' + id}>{label}</a>)}
          </nav>
          <div className="space-y-2">
            <p>Muhammad Hamza — Frontend Development</p>
            <p>Luqman — Machine Learning and Backend</p>
            <a className="inline-flex items-center gap-2 text-accent" href="https://github.com/luqmanrozii/pakistan-car-price-predictor">
              <Github size={16} aria-hidden /> GitHub repository
            </a>
          </div>
        </div>
        <p className="mt-8 border-t border-line pt-5">Estimate based on historical listing data, not a market valuation.</p>
      </div>
    </footer>
  )
}
