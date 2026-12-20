import { CarFront, Car, Tags, CalendarDays, Route, Cog, Factory, MapPin, Settings2 } from 'lucide-react'
import { formatMileage } from '../lib/formatters'

export default function VehicleSummary({ vehicle }) {
  const details = [
    [CarFront, 'Make', vehicle.make],
    [Car, 'Model', vehicle.model],
    [Tags, 'Version', vehicle.version],
    [CalendarDays, 'Year', vehicle.year],
    [Route, 'Mileage', formatMileage(vehicle.mileage)],
    [Cog, 'Engine', vehicle.cc + ' cc'],
    [Factory, 'Assembly', vehicle.assembly],
    [MapPin, 'City', vehicle.city],
    [Settings2, 'Transmission', vehicle.transmission],
  ]

  return (
    <section>
      <h4 className="mb-3 font-bold">Vehicle summary</h4>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {details.map(([Icon, label, value]) => (
          <div key={label}>
            <dt className="flex flex-wrap items-center gap-1 text-xs text-muted">
              <Icon size={14} aria-hidden /> {label}
            </dt>
            <dd className="mt-1 text-sm font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
