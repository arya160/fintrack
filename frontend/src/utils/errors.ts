import axios from 'axios'

export function getErrorMessage(
  error: unknown
): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status

    if (
      !error.response ||
      status === 502 ||
      status === 503 ||
      status === 504
    ) {
      return 'The server is temporarily unavailable. Please try again.'
    }

    const detail = error.response?.data?.detail

    if (typeof detail === 'string') {
      return detail
    }

    if (Array.isArray(detail)) {
      return detail
        .map((item) => item.msg)
        .join('. ')
    }

    if (status === 500) {
      return 'An internal server error occurred. Please try again.'
    }
  }

  return 'Something went wrong. Please try again.'
}