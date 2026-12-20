import { useEffect, useRef, useState } from 'react'
import {
  CarFront, Car, Tags, CalendarDays, Route, Cog, Factory, MapPin, Settings2,
  Gauge, LoaderCircle, RotateCcw,
} from 'lucide-react'
import FormField from './FormField'
import { apiFieldErrors, emptyVehicle, validateVehicle, vehicleChoices } from '../lib/validation'

const groups = [
  {
    title: 'Vehicle Identity',
    fields: [
      { name: 'make', label: 'Make', icon: CarFront, placeholder: 'Select make' },
      { name: 'model', label: 'Model', icon: Car, placeholder: 'Select model' },
      { name: 'version', label: 'Version', icon: Tags, placeholder: 'Select version' },
    ],
  },
  {
    title: 'Technical Specifications',
    fields: [
      { name: 'year', label: 'Manufacturing year', icon: CalendarDays, placeholder: 'Select year' },
      { name: 'mileage', label: 'Mileage (km)', icon: Route, placeholder: '1 to 500,000', min: 1, max: 500000 },
      { name: 'cc', label: 'Engine capacity (cc)', icon: Cog, placeholder: '550 to 7,000', min: 550, max: 7000 },
    ],
  },
  {
    title: 'Additional Details',
    fields: [
      { name: 'assembly', label: 'Assembly', icon: Factory, placeholder: 'Select assembly' },
      { name: 'city', label: 'City of registration', icon: MapPin, placeholder: 'Select city' },
      { name: 'transmission', label: 'Transmission', icon: Settings2, placeholder: 'Select transmission' },
    ],
  },
]

export default function VehicleForm({ options, onPredict, clearResult, busy }) {
  const [values, setValues] = useState(emptyVehicle)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const form = useRef(null)
  const choices = vehicleChoices(options, values)

  useEffect(() => {
    if (message && !busy) form.current.querySelector('[aria-invalid="true"]:enabled')?.focus()
  }, [message, busy])

  function change(name, value) {
    const updates = { [name]: value }
    if (name === 'make') updates.model = ''
    if (name === 'make' || name === 'model') updates.version = ''
    setValues({ ...values, ...updates })
    const remaining = { ...errors }
    for (const field of Object.keys(updates)) delete remaining[field]
    setErrors(remaining)
    setMessage('')
    clearResult()
  }

  function reset() {
    setValues(emptyVehicle)
    setErrors({})
    setMessage('')
    clearResult()
    requestAnimationFrame(() => form.current?.elements.namedItem('make').focus())
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    clearResult()
    const issues = validateVehicle(values, options)
    setErrors(issues)
    if (Object.keys(issues).length) {
      setMessage('Check the highlighted fields before requesting an estimate.')
      return
    }
    setMessage('')
    try {
      await onPredict({
        ...values,
        year: Number(values.year),
        mileage: Number(values.mileage),
        cc: Number(values.cc),
      })
    } catch (error) {
      const fields = apiFieldErrors(error.detail)
      setErrors(fields)
      setMessage(Object.keys(fields).length ? 'Check the highlighted vehicle details.' : error.message)
    }
  }

  return (
    <form ref={form} noValidate onSubmit={submit} onReset={reset} aria-busy={busy}>
      {groups.map(({ title, fields }, index) => (
        <fieldset key={title} disabled={busy} className="min-w-0 border-b border-line pb-7 mb-7">
          <legend className="mb-5 text-lg font-bold">
            <span className="mr-2 font-mono text-sm text-accent">0{index + 1} —</span> {title}
          </legend>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {fields.map(field => (
              <FormField key={field.name} {...field} choices={choices[field.name]}
                value={values[field.name]} error={errors[field.name]} onChange={change}
                disabled={(field.name === 'model' && !values.make) || (field.name === 'version' && !values.model)} />
            ))}
          </div>
        </fieldset>
      ))}
      {message && <p role="alert" className="mb-5 text-red-300">{message}</p>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" className="button" disabled={busy}>
          {busy ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden /> : <Gauge aria-hidden />}
          {busy ? 'Estimating price…' : 'Predict Car Price'}
        </button>
        <button type="reset" className="button outline-button">
          <RotateCcw aria-hidden /> Reset Form
        </button>
      </div>
    </form>
  )
}
