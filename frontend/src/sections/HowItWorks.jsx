import MLWorkflow from '../components/MLWorkflow'
import { ClipboardList, Cpu, Banknote } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'

const steps = [
  [ClipboardList, 'Enter Vehicle Details', 'Choose the make, model and version, then add mileage, engine capacity and registration details.'],
  [Cpu, 'Machine Learning Analysis', 'The model uses patterns learned from historical listings in Pakistan to estimate the car’s price.'],
  [Banknote, 'Receive Your Price Estimate', 'Review the estimate in PKR alongside a range based on the model’s average absolute error.'],
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-line bg-surface">
      <div className="wrap block-section">
        <SectionHeading label="Process">How It Works</SectionHeading>
        <ol className="steps grid gap-8 text-center md:grid-cols-3">
          {steps.map(([Icon, title, description], index) => (
            <li key={title}>
              <Icon aria-hidden className="mx-auto mb-5 text-accent" size={36} />
              <h3><span className="mr-2 font-mono text-accent">0{index + 1}</span>{title}</h3>
              <p className="mx-auto max-w-xs">{description}</p>
            </li>
          ))}
        </ol>
        <MLWorkflow />
      </div>
    </section>
  )
}
