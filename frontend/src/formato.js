const dinero = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const dineroCorto = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 })

export const soles = (monto) => `S/ ${dinero.format(Number(monto || 0))}`
export const solesCorto = (monto) => `S/ ${dineroCorto.format(Number(monto || 0))}`

const aFecha = (valor) => (valor instanceof Date ? valor : new Date(valor))

export const hora = (valor) =>
  aFecha(valor).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false })

export const fechaLarga = (valor) =>
  aFecha(valor).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })

export const fechaCorta = (valor) =>
  aFecha(valor).toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short' })

export const fechaHora = (valor) =>
  aFecha(valor).toLocaleString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

export const fechaIso = (fecha) => {
  const d = aFecha(fecha)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const hoyIso = () => fechaIso(new Date())

export const diaDeIso = (iso) => {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(a, m - 1, d)
}

export const diasEntre = (salida, llegada) => {
  const a = aFecha(salida)
  const b = aFecha(llegada)
  return Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000)
}

export const capitalizar = (texto) => (texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : '')

export const iniciales = (nombre) =>
  (nombre || '?').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()

export const franjaHoraria = (valor) => {
  const h = aFecha(valor).getHours()
  if (h < 6) return 'Madrugada'
  if (h < 12) return 'Mañana'
  if (h < 18) return 'Tarde'
  return 'Noche'
}

export const tipoServicio = (servicio) => {
  if (!servicio) return ''
  if (servicio.startsWith('VIP')) return 'VIP'
  if (servicio.startsWith('Cama')) return 'Cama'
  return 'Semicama'
}
