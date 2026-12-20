export const emptyVehicle = {
  make: '', model: '', version: '', year: '', mileage: '', cc: '',
  assembly: '', city: '', transmission: '',
}

export function vehicleChoices(options, { make, model }) {
  const [start, end] = options.year_range
  const first = Math.max(1990, start)
  const last = Math.min(2021, end)
  const models = options.makes[make] ?? {}
  return {
    make: Object.keys(options.makes),
    model: Object.keys(models),
    version: models[model] ?? [],
    year: Array.from({ length: last - first + 1 }, (_, i) => String(last - i)),
    assembly: options.assemblies,
    city: options.cities,
    transmission: options.transmissions,
  }
}

export function validateVehicle(values, options) {
  const errors = {}
  const choices = vehicleChoices(options, values)
  for (const [name, available] of Object.entries(choices)) {
    if (!available.includes(String(values[name]))) {
      errors[name] = name === 'year' ? 'Choose a supported manufacturing year.' : 'Select an available option.'
    }
  }
  const inRange = (value, min, max) =>
    Number.isInteger(Number(value)) && Number(value) >= min && Number(value) <= max

  if (!inRange(values.mileage, 1, 500000)) errors.mileage = 'Enter a whole number from 1 to 500,000 km.'
  if (!inRange(values.cc, 550, 7000)) errors.cc = 'Enter a whole number from 550 to 7,000 cc.'
  return errors
}

export function apiFieldErrors(detail) {
  const errors = {}
  if (Array.isArray(detail)) {
    for (const issue of detail) {
      const name = issue.loc?.at(-1)
      if (Object.hasOwn(emptyVehicle, name)) errors[name] = issue.msg
    }
  }
  return errors
}
