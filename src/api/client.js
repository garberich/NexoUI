const STORAGE_KEY = 'nexus.connection.v1'

export const DEFAULT_CONNECTION = {
  baseUrl: '/api',
  username: '',
  password: '',
}

function readStoredConnection() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) return { ...DEFAULT_CONNECTION }

    const parsed = JSON.parse(stored)
    return {
      baseUrl:
        typeof parsed.baseUrl === 'string' && parsed.baseUrl
          ? parsed.baseUrl
          : DEFAULT_CONNECTION.baseUrl,
      username: typeof parsed.username === 'string' ? parsed.username : '',
      password: typeof parsed.password === 'string' ? parsed.password : '',
    }
  } catch {
    return { ...DEFAULT_CONNECTION }
  }
}

// Conexión "viva" que usa el cliente HTTP. El contexto de React la mantiene
// sincronizada y además la persiste en localStorage.
let connection = readStoredConnection()

export function getConnection() {
  return { ...connection }
}

export function saveConnection(next) {
  connection = { ...connection, ...next }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(connection))
  } catch {
    // Si el navegador bloquea localStorage, la app sigue funcionando en memoria.
  }
  return getConnection()
}

export function resetConnection() {
  connection = { ...DEFAULT_CONNECTION }
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Sin almacenamiento disponible: solo se limpia la copia en memoria.
  }
  return getConnection()
}

export class ApiError extends Error {
  constructor(status, message, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

function joinUrl(baseUrl, path) {
  const base = baseUrl.replace(/\/+$/, '')
  const suffix = path.startsWith('/') ? path : `/${path}`
  return `${base}${suffix}`
}

function encodeBasicAuth(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function detailMessage(data) {
  if (!data) return ''
  if (typeof data === 'string') return data
  if (typeof data.detail === 'string') return data.detail
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((item) => {
        const field = Array.isArray(item.loc) ? item.loc.slice(1).join('.') : ''
        return field ? `${field}: ${item.msg}` : item.msg
      })
      .join(' · ')
  }
  if (typeof data.message === 'string') return data.message
  return ''
}

function friendlyMessage(status, data) {
  const detail = detailMessage(data)

  if (status === 401) {
    const detailText = detail ? ` ${detail}` : ''
    return `No autorizado.${detailText} Revisa el usuario y la contraseña HTTP Basic en Configuración.`
  }
  if (status === 403) {
    return detail || 'El usuario autenticado no tiene permisos para esta operación.'
  }
  if (status === 404) return detail || 'El recurso solicitado no existe.'
  if (status === 422) return detail || 'Los datos enviados no son válidos.'
  if (status >= 500) return detail || 'NexusAPI devolvió un error interno.'
  return detail || `La solicitud falló (HTTP ${status}).`
}

export async function apiFetch(path, options = {}) {
  const { body, headers, ...rest } = options
  const requestHeaders = { Accept: 'application/json', ...headers }

  if (body !== undefined && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json'
  }

  if (connection.username || connection.password) {
    requestHeaders.Authorization = `Basic ${encodeBasicAuth(
      connection.username,
      connection.password,
    )}`
  }

  let response
  try {
    response = await fetch(joinUrl(connection.baseUrl, path), {
      ...rest,
      body,
      headers: requestHeaders,
    })
  } catch {
    throw new ApiError(
      0,
      'No se pudo conectar con NexusAPI. Verifica que el servidor esté en línea y la URL configurada.',
    )
  }

  if (response.status === 204) return null

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, friendlyMessage(response.status, data), data)
  }

  return data
}
