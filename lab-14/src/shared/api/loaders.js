import { chosenDay } from '../../routes/schedule/days.js'
import { fetchClient } from './fetchClient.js'
import { getTab } from './tabs.js'

export function inLoaderTab(loader) {
  return (args) => (getTab() === 'loader' ? loader(args) : null)
}

export function settle(promise) {
  return promise.then(
    (data) => ({ data }),
    (error) => ({ error }),
  )
}

export async function moviesLoader({ request }) {
  const movies = await settle(
    fetchClient.get('/movies', { signal: request.signal }),
  )
  return { movies }
}

export async function movieLoader({ params, request }) {
  const { signal } = request
  const [movie, sessions] = await Promise.all([
    settle(fetchClient.get(`/movies/${params.movieId}`, { signal })),
    settle(fetchClient.get(`/sessions?movieId=${params.movieId}`, { signal })),
  ])
  return { movie, sessions }
}

export async function scheduleLoader({ request }) {
  const day = chosenDay(new URL(request.url).searchParams)
  const sessions = await settle(
    fetchClient.get(`/sessions?day=${day}`, { signal: request.signal }),
  )
  return { sessions }
}

export async function ticketsLoader({ request }) {
  const tickets = await settle(
    fetchClient.get('/tickets', { signal: request.signal }),
  )
  return { tickets }
}

export async function bookingLoader({ params, request }) {
  const session = await settle(
    fetchClient.get(`/sessions/${params.sessionId}`, {
      signal: request.signal,
    }),
  )
  return { session }
}

export async function bookingAction({ params, request }) {
  const { seats } = await request.json()
  return settle(
    fetchClient.post(
      '/bookings',
      { sessionId: params.sessionId, seats },
      { signal: request.signal },
    ),
  )
}
