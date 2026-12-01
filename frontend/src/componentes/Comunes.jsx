import { useEffect, useState } from 'react'

export function useTitulo(titulo) {
  useEffect(() => {
    document.title = titulo ? `${titulo} | ViajaPe` : 'ViajaPe | Pasajes de bus en todo el Perú'
  }, [titulo])
}
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Logo({ blanco = false, tamano = 38 }) {
  return (
    <Link to="/" className="logo" style={blanco ? { color: '#fff' } : undefined} aria-label="ViajaPe, inicio">
      <img src={blanco ? '/isotipo-blanco.svg' : '/isotipo.svg'} alt="" style={{ width: tamano }} />
      <div>Viaja<span>Pe</span></div>
    </Link>
  )
}

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="cargando">
      <div className="col" style={{ alignItems: 'center', gap: 12 }}>
        <div className="giro" />
        <span>{texto}</span>
      </div>
    </div>
  )
}

export function Vacio({ icono: Icono = Info, titulo, texto, children }) {
  return (
    <div className="vacio">
      <div className="icono"><Icono size={30} /></div>
      <h3>{titulo}</h3>
      {texto && <p className="mt-8">{texto}</p>}
      {children && <div className="mt-16">{children}</div>}
    </div>
  )
}

const iconosAlerta = { error: AlertCircle, info: Info, ok: CheckCircle2, aviso: TriangleAlert }

export function Alerta({ tipo = 'info', children }) {
  if (!children) return null
  const Icono = iconosAlerta[tipo]
  return (
    <div className={`alerta alerta-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <Icono size={18} />
      <div>{children}</div>
    </div>
  )
}

export function Modal({ titulo, onCerrar, children, pie, ancho }) {
  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onCerrar])

  return (
    <div className="modal-fondo" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="modal tarjeta" style={ancho ? { maxWidth: ancho } : undefined} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="modal-cabecera">
          <h3>{titulo}</h3>
          <button className="boton boton-fantasma boton-icono boton-sm" onClick={onCerrar} aria-label="Cerrar"><X size={18} /></button>
        </div>
        <div className="modal-cuerpo">{children}</div>
        {pie && <div className="modal-pie">{pie}</div>}
      </div>
    </div>
  )
}

export function Campo({ etiqueta, error, children, ayuda }) {
  return (
    <div className="campo">
      {etiqueta && <label>{etiqueta}</label>}
      {children}
      {error ? <span className="error-campo">{error}</span> : ayuda ? <span className="tenue">{ayuda}</span> : null}
    </div>
  )
}

const nombresPasos = ['Asientos', 'Pasajeros', 'Pago', 'Listo']

export function Pasos({ actual }) {
  return (
    <div className="pasos" aria-label="Progreso de la compra">
      {nombresPasos.map((nombre, i) => (
        <div key={nombre} className="fila" style={{ gap: 8 }}>
          {i > 0 && <span className="linea" />}
          <span className={`paso ${i < actual ? 'hecho' : i === actual ? 'actual' : ''}`}>
            <span className="bola">{i < actual ? '✓' : i + 1}</span>
            {nombre}
          </span>
        </div>
      ))}
    </div>
  )
}

export function Temporizador({ segundos: iniciales, onVencer }) {
  const [restantes, setRestantes] = useState(iniciales)

  useEffect(() => { setRestantes(iniciales) }, [iniciales])

  useEffect(() => {
    if (restantes <= 0) {
      onVencer?.()
      return
    }
    const t = setTimeout(() => setRestantes((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [restantes, onVencer])

  const min = String(Math.max(0, Math.floor(restantes / 60))).padStart(2, '0')
  const seg = String(Math.max(0, restantes % 60)).padStart(2, '0')

  return (
    <div className={`temporizador ${restantes < 120 ? 'urgente' : ''}`} role="timer" aria-live="off">
      <Clock size={18} />
      <span>Tus asientos están reservados</span>
      <span className="num">{min}:{seg}</span>
    </div>
  )
}

export function Toast({ mensaje, onCerrar }) {
  useEffect(() => {
    if (!mensaje) return
    const t = setTimeout(onCerrar, 3200)
    return () => clearTimeout(t)
  }, [mensaje, onCerrar])
  if (!mensaje) return null
  return <div className="toast"><CheckCircle2 size={18} />{mensaje}</div>
}
