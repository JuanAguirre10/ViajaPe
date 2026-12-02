import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Baby, UserRound, X } from 'lucide-react'
import ResumenOrden from '../componentes/ResumenOrden'
import { Alerta, Campo, Cargando, Pasos, Temporizador, Vacio, useTitulo } from '../componentes/Comunes'
import { useSesion } from '../contexto/Sesion'
import { api } from '../api'

function edad(fechaNacimiento, salida) {
  if (!fechaNacimiento) return null
  const n = new Date(fechaNacimiento)
  const s = new Date(salida)
  let e = s.getFullYear() - n.getFullYear()
  if (s.getMonth() < n.getMonth() || (s.getMonth() === n.getMonth() && s.getDate() < n.getDate())) e--
  return e
}

export default function Pasajeros() {
  useTitulo('Datos de pasajeros')
  const { ordenId } = useParams()
  const { usuario, esPersonal } = useSesion()
  const navegar = useNavigate()
  const [orden, setOrden] = useState(null)
  const [pasajeros, setPasajeros] = useState([])
  const [comprador, setComprador] = useState({ compradorCorreo: '', compradorTelefono: '' })
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [vencida, setVencida] = useState(false)

  useEffect(() => {
    api(`/api/ordenes/${ordenId}`).then((o) => {
      setOrden(o)
      if (o.estado === 'Pagada') navegar(`/compra/${o.id}/listo`, { replace: true })
      if (o.estado !== 'PendientePago') setVencida(true)
      setPasajeros(o.boletos.map((b, i) => ({
        boletoId: b.id,
        tipoDocumento: b.tipoDocumento || 'DNI',
        numeroDocumento: b.numeroDocumento || (i === 0 && !esPersonal ? usuario.dni : ''),
        nombres: b.nombres || (i === 0 && !esPersonal ? usuario.nombres : ''),
        apellidos: b.apellidos || (i === 0 && !esPersonal ? usuario.apellidos : ''),
        fechaNacimiento: b.fechaNacimiento || '',
        sexo: b.sexo || ''
      })))
      setComprador({
        compradorCorreo: o.compradorCorreo || (esPersonal ? '' : usuario.correo),
        compradorTelefono: o.compradorTelefono || (esPersonal ? '' : usuario.telefono || '')
      })
    }).catch((e) => setError(e.message))
  }, [ordenId, usuario, esPersonal, navegar])

  const vencer = useCallback(() => setVencida(true), [])

  const cambiar = (i, campo, valor) => setPasajeros((p) => p.map((x, j) => (j === i ? { ...x, [campo]: valor } : x)))

  const cancelar = async () => {
    try { await api(`/api/ordenes/${ordenId}`, { metodo: 'DELETE' }) } catch { return }
    navegar(-1)
  }

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    setError('')
    setErrores({})
    try {
      await api(`/api/ordenes/${ordenId}/pasajeros`, { metodo: 'PUT', cuerpo: { ...comprador, pasajeros: pasajeros.map((p) => ({ ...p, fechaNacimiento: p.fechaNacimiento || null })) } })
      navegar(`/compra/${ordenId}/pago`)
    } catch (err) {
      setError(err.message)
      setErrores(err.errores)
    } finally {
      setEnviando(false)
    }
  }

  if (error && !orden) return <div className="contenedor"><Vacio titulo="No encontramos tu reserva" texto={error}><Link to="/" className="boton boton-secundario">Ir al inicio</Link></Vacio></div>
  if (!orden) return <Cargando />

  if (vencida) {
    return (
      <div className="contenedor">
        <Vacio icono={X} titulo="Tu reserva venció" texto="Los asientos se liberaron porque pasaron los 10 minutos. Puedes volver a elegirlos si siguen libres.">
          <Link to={`/viajes/${orden.viajeId}/asientos`} className="boton boton-primario">Volver a elegir asientos</Link>
        </Vacio>
      </div>
    )
  }

  const err = (i, campo) => errores[`pasajeros[${i}].${campo}`]

  return (
    <div className="contenedor mt-24">
      <div className="fila-entre" style={{ flexWrap: 'wrap' }}>
        <button className="boton boton-fantasma boton-sm" onClick={cancelar}><X size={16} />Cancelar reserva</button>
        <Pasos actual={1} />
      </div>
      <form className="flujo mt-24" onSubmit={enviar} noValidate>
        <div className="col" style={{ gap: 20 }}>
          <Temporizador segundos={orden.segundosRestantes} onVencer={vencer} />
          {pasajeros.map((p, i) => {
            const b = orden.boletos[i]
            const anios = edad(p.fechaNacimiento, orden.fechaSalida)
            return (
              <div className="tarjeta relleno" key={p.boletoId}>
                <div className="fila-entre">
                  <h3 className="fila" style={{ gap: 10 }}><UserRound size={20} color="var(--naranja)" />Pasajero {i + 1}</h3>
                  <span className="chip">Asiento {b.asiento} · Piso {b.piso}</span>
                </div>
                <div className="grid-3 mt-16">
                  <Campo etiqueta="Tipo de documento">
                    <select className="entrada" value={p.tipoDocumento} onChange={(e) => cambiar(i, 'tipoDocumento', e.target.value)}>
                      <option value="DNI">DNI</option>
                      <option value="CE">Carné de extranjería</option>
                      <option value="Pasaporte">Pasaporte</option>
                    </select>
                  </Campo>
                  <Campo etiqueta="Número de documento" error={err(i, 'numeroDocumento')}>
                    <input className={`entrada ${err(i, 'numeroDocumento') ? 'invalida' : ''}`} value={p.numeroDocumento} inputMode={p.tipoDocumento === 'DNI' ? 'numeric' : 'text'}
                      maxLength={p.tipoDocumento === 'DNI' ? 8 : 12} onChange={(e) => cambiar(i, 'numeroDocumento', e.target.value.trim())} required />
                  </Campo>
                  <Campo etiqueta="Fecha de nacimiento" error={err(i, 'fechaNacimiento')}>
                    <input type="date" className="entrada" value={p.fechaNacimiento} max={new Date().toISOString().slice(0, 10)} onChange={(e) => cambiar(i, 'fechaNacimiento', e.target.value)} required />
                  </Campo>
                  <Campo etiqueta="Nombres" error={err(i, 'nombres')}>
                    <input className={`entrada ${err(i, 'nombres') ? 'invalida' : ''}`} value={p.nombres} onChange={(e) => cambiar(i, 'nombres', e.target.value)} required />
                  </Campo>
                  <Campo etiqueta="Apellidos" error={err(i, 'apellidos')}>
                    <input className={`entrada ${err(i, 'apellidos') ? 'invalida' : ''}`} value={p.apellidos} onChange={(e) => cambiar(i, 'apellidos', e.target.value)} required />
                  </Campo>
                  <Campo etiqueta="Sexo" error={err(i, 'sexo')}>
                    <select className={`entrada ${err(i, 'sexo') ? 'invalida' : ''}`} value={p.sexo} onChange={(e) => cambiar(i, 'sexo', e.target.value)} required>
                      <option value="">Selecciona</option>
                      <option value="F">Femenino</option>
                      <option value="M">Masculino</option>
                    </select>
                  </Campo>
                </div>
                {anios !== null && anios < 18 && (
                  <div className="alerta alerta-aviso mt-16">
                    <Baby size={18} />
                    <span>Pasajero menor de edad ({anios} años). Debe viajar con su DNI y, si no va con sus padres, con permiso notarial.</span>
                  </div>
                )}
              </div>
            )
          })}

          <div className="tarjeta relleno">
            <h3>Datos de contacto</h3>
            <p className="suave mt-8">Te enviaremos los boletos y cualquier aviso del viaje.</p>
            <div className="grid-2 mt-16">
              <Campo etiqueta="Correo electrónico" error={errores.compradorCorreo}>
                <input type="email" className="entrada" value={comprador.compradorCorreo} onChange={(e) => setComprador({ ...comprador, compradorCorreo: e.target.value })} required />
              </Campo>
              <Campo etiqueta="Celular" error={errores.compradorTelefono}>
                <input className="entrada" inputMode="numeric" maxLength={9} placeholder="9XXXXXXXX" value={comprador.compradorTelefono} onChange={(e) => setComprador({ ...comprador, compradorTelefono: e.target.value.replace(/\D/g, '') })} required />
              </Campo>
            </div>
          </div>
        </div>

        <ResumenOrden orden={orden}>
          {error && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}
          <button className="boton boton-primario boton-bloque mt-16" disabled={enviando}>
            {enviando ? 'Guardando…' : 'Continuar al pago'}<ArrowRight size={17} />
          </button>
        </ResumenOrden>
      </form>
    </div>
  )
}
