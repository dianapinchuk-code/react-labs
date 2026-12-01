import { QueryClient } from '@tanstack/react-query'
import { HttpError } from '../shared/api/HttpError.js'

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry(failureCount, error) {
          if (failureCount >= 2) return false
          return (
            error instanceof HttpError &&
            (error.status === 0 || error.status >= 500)
          )
        },
      },
    },
  })
}
