import { CarFront, ListChecks, SlidersHorizontal, Cpu, Gauge } from 'lucide-react'

const stages = [
  [CarFront, 'Data Collection', 'Start with historical used-car listings from Pakistan.'],
  [ListChecks, 'Data Cleaning', 'Remove duplicates and filter invalid vehicle records.'],
  [SlidersHorizontal, 'Feature Preparation', 'Encode categories, scale numbers and calculate car age.'],
  [Cpu, 'Model Training and Evaluation', 'Train regression models and compare their errors on test data.'],
  [Gauge, 'API Prediction', 'FastAPI receives vehicle details and returns an estimated price in PKR.'],
]

export default function MLWorkflow() {
  return (
    <section className="mt-12 border-t border-line pt-10">
      <h3 className="text-center">Machine learning workflow</h3>
      <ol className="workflow mt-7 grid gap-6 lg:grid-cols-5">
        {stages.map(([Icon, title, description]) => (
          <li key={title} className="relative flex gap-4 lg:block lg:text-center">
            <div className="mx-auto grid size-11 shrink-0 place-items-center rounded-full border border-line bg-[#0b0d10] text-accent lg:mb-4">
              <Icon size={20} aria-hidden />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold">{title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
