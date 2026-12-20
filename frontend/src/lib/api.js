const baseUrl = import.meta.env.VITE_API_URL.replace(/\/+$/, '')
export const isMockMode = import.meta.env.VITE_USE_MOCK === 'true'
// Render this label beside predictions and metrics without changing their API shape.
export const demoLabel = isMockMode ? 'Demonstration data' : ''

export class ApiError extends Error {
  constructor(message, status = 0, detail = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

function errorMessage(status, detail) {
  if (typeof detail === 'string' && detail.trim()) return detail
  if (Array.isArray(detail)) {
    const messages = detail.map(error => {
      const field = error?.loc?.at(-1)
      return field && error?.msg ? `${field}: ${error.msg}` : error?.msg
    }).filter(Boolean)
    if (messages.length) return messages.join(' ')
  }
  if (status === 422 || status === 400) return 'Check your vehicle details and try again.'
  if (status >= 500) return 'The prediction service is unavailable. Please try again later.'
  return `Request failed (HTTP ${status}). Please try again.`
}

async function readResponse(response) {
  let data
  try {
    data = await response.json()
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
    if (response.ok) throw new ApiError('The service returned invalid JSON. Please try again.', response.status)
  }
  if (!response.ok) {
    throw new ApiError(errorMessage(response.status, data?.detail), response.status, data?.detail)
  }
  return data
}

async function request(path, method = 'GET', payload) {
  if (isMockMode) {
    const { mockRequest } = await import('../data/mockData.js')
    return readResponse(await mockRequest(path, payload))
  }

  const controller = new AbortController()
  const options = { method, signal: controller.signal }
  if (method === 'POST') {
    options.headers = { 'Content-Type': 'application/json' }
    options.body = JSON.stringify(payload)
  }

  const timer = setTimeout(() => controller.abort(), 10000)
  try {
    const response = await fetch(baseUrl + path, options)
    return await readResponse(response)
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (controller.signal.aborted) throw new ApiError('The request timed out. Please try again.')
    throw new ApiError('Unable to reach the prediction service. Check your connection and try again.')
  } finally {
    clearTimeout(timer)
  }
}

export async function getHealth() {
  return request('/health')
}

export async function getOptions() {
  return request('/options')
}

export async function predictPrice(payload) {
  return request('/predict', 'POST', payload)
}

export async function getMetrics() {
  return request('/metrics')
}
