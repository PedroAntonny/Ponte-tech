const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'

type QueryParamValue = string | number | boolean | null | undefined

interface RequestOptions extends RequestInit {
  params?: Record<string, QueryParamValue>
}

interface ApiError extends Error {
  response?: {
    status: number
    data: {
      message?: string | string[]
      [key: string]: unknown
    }
  }
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { params, ...fetchOptions } = options

  let url = `${API_URL}${endpoint}`
  if (params) {
    const searchParams = new URLSearchParams()
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, String(value))
      }
    }
    const queryString = searchParams.toString()
    if (queryString) {
      url += `?${queryString}`
    }
  }

  const token =
    typeof window !== 'undefined' ? localStorage.getItem('token') : null

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((fetchOptions.headers as Record<string, string>) || {}),
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const isAuthRoute = endpoint.startsWith('/auth')

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
    })

    if (!response.ok) {
      const errorData = (await response.json().catch(() => ({}))) as {
        message?: string | string[]
        [key: string]: unknown
      }

      const message =
        typeof errorData.message === 'string'
          ? errorData.message
          : Array.isArray(errorData.message)
          ? errorData.message.join(', ')
          : `Erro ${response.status}`

      if (
        response.status === 401 &&
        typeof window !== 'undefined' &&
        token &&
        !isAuthRoute
      ) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }

      const error: ApiError = new Error(message)
      error.response = {
        status: response.status,
        data: errorData,
      }
      throw error
    }

    return await response.json()
  } catch (error) {
    throw error
  }
}

export const api = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, data?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T>(endpoint: string, data?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  patch: <T>(endpoint: string, data?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
}

export default api
