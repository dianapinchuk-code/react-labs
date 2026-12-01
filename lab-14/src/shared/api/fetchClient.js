import { getToken } from '../auth/session.js'
import { HttpError } from './HttpError.js'

async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = {
    Accept: 'application/json',
  }

  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new HttpError(0, 'Сервер недоступний')
  }

  if (!response.ok) {
    const contentType = response.headers.get('Content-Type') ?? ''
    let data = null
    if (contentType.includes('application/json')) {
      try {
        data = await response.json()
      } catch (err) {
        if (signal?.aborted) throw err
        data = null
      }
    }
    const message = data?.message || `Помилка ${response.status}`
    throw new HttpError(response.status, message, data)
  }

  return response.json()
}

export const fetchClient = {
  get(path, { signal } = {}) {
    return request(path, { method: 'GET', signal })
  },
  post(path, body, { signal } = {}) {
    return request(path, { method: 'POST', body, signal })
  },
}
