const BASE = (import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? '' : 'http://localhost:5000')).replace(/\/$/, '')

let obtenerToken = () => null
let alExpirar = () => {}

export function configurarSesion(lectorToken, manejadorExpiracion) {
  obtenerToken = lectorToken
  alExpirar = manejadorExpiracion
}

export class ErrorApi extends Error {
  constructor(mensaje, estado, errores, datos) {
    super(mensaje)
    this.estado = estado
    this.errores = errores || {}
    this.datos = datos
  }
}

function normalizarErrores(errores) {
  const resultado = {}
  for (const [clave, mensajes] of Object.entries(errores || {})) {
    const campo = clave.replace(/^\$\./, '').replace(/^dto\./i, '')
    const nombre = campo.split('.').map((s) => s.charAt(0).toLowerCase() + s.slice(1)).join('.')
    resultado[nombre] = Array.isArray(mensajes) ? mensajes[0] : mensajes
  }
  return resultado
}

export async function api(ruta, { metodo = 'GET', cuerpo, consulta } = {}) {
  const url = new URL(BASE + ruta, window.location.origin)
  if (consulta) {
    Object.entries(consulta).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v)
    })
  }

  const cabeceras = { Accept: 'application/json' }
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json'
  const token = obtenerToken()
  if (token) cabeceras.Authorization = `Bearer ${token}`

  let respuesta
  try {
    respuesta = await fetch(url, { method: metodo, headers: cabeceras, body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined })
  } catch {
    throw new ErrorApi('No pudimos conectar con el servidor. Revisa tu conexión.', 0)
  }

  if (respuesta.status === 204) return null
  const texto = await respuesta.text()
  const datos = texto ? JSON.parse(texto) : null

  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) alExpirar()
    const errores = normalizarErrores(datos?.errors)
    const mensaje =
      datos?.detail ||
      (Object.keys(errores).length ? 'Revisa los datos ingresados.' : null) ||
      datos?.title ||
      (respuesta.status === 401 ? 'Tu sesión expiró. Vuelve a ingresar.' : respuesta.status === 403 ? 'No tienes permiso para esta acción.' : 'Ocurrió un error inesperado.')
    throw new ErrorApi(mensaje, respuesta.status, errores, datos)
  }
  return datos
}

export const API_BASE = BASE
