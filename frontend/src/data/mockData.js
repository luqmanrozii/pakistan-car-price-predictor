// Demonstration fixtures only. Valid inputs always return the same sample estimate.
const options = {
  makes: {
    Toyota: {
      Corolla: ['GLi 1.3 VVTi', 'Altis 1.6', '2.0D'],
      Vitz: ['F 1.0', 'F 1.3'],
    },
    Honda: {
      City: ['1.3 i-VTEC', 'Aspire 1.5 i-VTEC'],
      Civic: ['1.5 RS Turbo', '1.8 i-VTEC CVT'],
    },
    Suzuki: {
      Alto: ['E Manual', 'ECO-L'],
      Cultus: ['Auto Gear Shift', 'VXL'],
      Mehran: ['VX', 'VXR Euro II'],
    },
  },
  cities: ['Faisalabad', 'Islamabad', 'Karachi', 'Lahore', 'Multan', 'Peshawar', 'Rawalpindi'],
  transmissions: ['Automatic', 'Manual'],
  assemblies: ['Imported', 'Local'],
  year_range: [1990, 2021],
}

const prediction = {
  predicted_price: 2901674,
  low: 2671010,
  high: 3132337,
  currency: 'PKR',
}

const metrics = {
  best_model: 'RandomForest',
  mae: 230663.43,
  rmse: 741655.72,
  r2: 0.964723,
  rows_used: 70390,
  models: [
    { name: 'Ridge', mae: 287751.83, rmse: 1084256.63, r2: 0.924603 },
    { name: 'RandomForest', mae: 230663.43, rmse: 741655.72, r2: 0.964723 },
    { name: 'XGBoost', mae: 233783.24, rmse: 736374.12, r2: 0.965224 },
  ],
  feature_importance: [
    { feature: 'CC', importance: 1189509.52 },
    { feature: 'car_age', importance: 873932.34 },
    { feature: 'Transmission', importance: 371946.35 },
    { feature: 'Model', importance: 314119.30 },
    { feature: 'Make', importance: 129298.52 },
    { feature: 'Mileage', importance: 51804.12 },
    { feature: 'Version', importance: 46594.88 },
    { feature: 'Registered City', importance: 34445.88 },
    { feature: 'Assembly', importance: 21452.70 },
  ],
}

const ranges = { year: options.year_range, mileage: [1, 500000], cc: [550, 7000] }
const textFields = ['make', 'model', 'version', 'assembly', 'city', 'transmission']
const fields = [...textFields, ...Object.keys(ranges)]

function mockPrediction(payload) {
  const detail = []
  const issue = (field, msg) => detail.push({ loc: ['body', field], msg })
  const car = { ...payload }

  for (const field of Object.keys(car)) {
    if (!fields.includes(field)) issue(field, 'Extra inputs are not permitted')
  }
  for (const field of textFields) {
    const limit = field === 'version' ? 200 : 100
    if (typeof car[field] === 'string') car[field] = car[field].trim()
    if (typeof car[field] !== 'string' || !car[field] || car[field].length > limit) {
      issue(field, `Enter between 1 and ${limit} characters.`)
    }
  }
  for (const [field, [min, max]] of Object.entries(ranges)) {
    if (!Number.isInteger(car[field]) || car[field] < min || car[field] > max) {
      issue(field, `Enter a whole number between ${min} and ${max}.`)
    }
  }
  if (detail.length) return Response.json({ detail }, { status: 422 })

  const invalid = message => Response.json({ detail: message }, { status: 400 })
  if (!Object.hasOwn(options.makes, car.make)) return invalid('Unsupported car make: ' + car.make)
  const models = options.makes[car.make]
  if (!Object.hasOwn(models, car.model)) return invalid('Model is not available for the selected make.')
  if (!models[car.model].includes(car.version)) return invalid('Version is not available for the selected model.')
  if (!options.cities.includes(car.city)) return invalid('Unsupported city: ' + car.city)
  if (!options.assemblies.includes(car.assembly)) return invalid('Unsupported assembly: ' + car.assembly)
  if (!options.transmissions.includes(car.transmission)) return invalid('Unsupported transmission: ' + car.transmission)
  return Response.json(prediction)
}

export async function mockRequest(path, payload) {
  await new Promise(resolve => setTimeout(resolve, 600))
  switch (path) {
    case '/health': return Response.json({ status: 'ok' })
    case '/options': return Response.json(options)
    case '/predict': return mockPrediction(payload)
    case '/metrics': return Response.json(metrics)
    default: return Response.json({ detail: 'Unknown endpoint.' }, { status: 404 })
  }
}
