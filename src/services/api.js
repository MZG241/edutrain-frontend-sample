
import axios from 'axios'

const GET_CACHE_TTL_MS = 15_000
const MAX_CACHE_ENTRIES = 80
const responseCache = new Map()
const inFlightRequests = new Map()
let cacheVersion = 0

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

function shouldCache(config) {
  const url = config.url || ''
  return config.method?.toLowerCase() === 'get'
    && config.responseType !== 'blob'
    && !url.startsWith('/auth/')
    && !url.includes('/certificates/verify/')
}

function cacheKey(config, token) {
  return `${token || ''}:${api.getUri(config)}`
}

function storeResponse(key, response) {
  const now = Date.now()
  for (const [cachedKey, entry] of responseCache) {
    if (entry.expiresAt <= now) responseCache.delete(cachedKey)
  }
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value
    if (oldestKey) responseCache.delete(oldestKey)
  }
  responseCache.set(key, {
    data: response.data,
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
    expiresAt: now + GET_CACHE_TTL_MS,
  })
}

function cachedResponse(entry, config) {
  return {
    data: entry.data,
    status: entry.status,
    statusText: entry.statusText,
    headers: entry.headers,
    config,
    request: null,
  }
}

export function clearApiCache() {
  cacheVersion += 1
  responseCache.clear()
  inFlightRequests.clear()
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('edutrain_access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`

  if (shouldCache(config)) {
    const key = cacheKey(config, token)
    const entry = responseCache.get(key)
    if (entry && entry.expiresAt > Date.now()) {
      config.adapter = async (requestConfig) => cachedResponse(entry, requestConfig)
      return config
    }

    const networkAdapter = axios.getAdapter(config.adapter || api.defaults.adapter)
    const requestVersion = cacheVersion
    config.adapter = async (requestConfig) => {
      let request = inFlightRequests.get(key)
      if (!request) {
        request = networkAdapter(requestConfig)
        inFlightRequests.set(key, request)
      }

      try {
        const response = await request
        if (requestVersion === cacheVersion) storeResponse(key, response)
        return { ...response, config: requestConfig }
      } finally {
        if (inFlightRequests.get(key) === request) inFlightRequests.delete(key)
      }
    }
  }

  return config
})

api.interceptors.response.use(
  (response) => {
    if (response.config.method?.toLowerCase() !== 'get') clearApiCache()
    return response
  },
  (error) => {
    if (error.config?.method?.toLowerCase() !== 'get') clearApiCache()
    return Promise.reject(error)
  },
)

export default api
