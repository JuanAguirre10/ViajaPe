import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Banknote, CreditCard, Lock, QrCode, Smartphone, Store, X } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import ResumenOrden from '../componentes/ResumenOrden'
import { Alerta, Campo, Cargando, Pasos, Temporizador, Vacio, useTitulo } from '../componentes/Comunes'
import { useSesion } from '../contexto/Sesion'
import { api } from '../api'
import { soles } from '../formato'

const metodos = [
  { id: 'Tarjeta', nombre: 'Tarjeta', icono: CreditCard },
  { id: 'Yape', nombre: 'Yape', icono: Smartphone },
  { id: 'Plin', nombre: 'Plin', icono: QrCode },
  { id: 'PagoEfectivo', nombre: 'PagoEfectivo', icono: Store }
]

const formatoTarjeta = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
const formatoVence = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

export default function Pago() {
  useTitulo('Pago')
  const { ordenId } = useParams()
  const { esPersonal } = useSesion()
  const navegar = useNavigate()
  const [orden, setOrden] = useState(null)
  const [metodo, setMetodo] = useState(esPersonal ? 'Efectivo' : 'Tarjeta')
  const [tarjeta, setTarjeta] = useState({ numero: '', titular: '', vencimiento: '', cvv: '' })
  const [billetera, setBilletera] = useState({ celular: '', codigoAprobacion: '' })
  const [comprobante, setComprobante] = useState({ tipoComprobante: 'Boleta', ruc: '', razonSocial: '' })
  const [error, setError] = useState('')
  const [errores, setErrores] = useState({})
  const [rechazo, setRechazo] = useState('')
  const [procesando, setProcesando] = useState(false)
  const [vencida, setVencida] = useState(false)

  useEffect(() => {
    api(`/api/ordenes/${ordenId}`).then((o) => {
      setOrden(o)
      if (o.estado === 'Pagada') navegar(`/compra/${o.id}/listo`, { replace: true })
      else if (o.estado !== 'PendientePago') setVencida(true)
      else if (!o.pasajerosCompletos) navegar(`/compra/${o.id}/pasajeros`, { replace: true })
      setBilletera((b) => ({ ...b, celular: o.compradorTelefono || '' }))
    }).catch((e) => setError(e.message))
  }, [ordenId, navegar])

  const vencer = useCallback(() => setVencida(true), [])

  const pagar = async (e) => {
    e.preventDefault()
    setProcesando(true)
    setError('')
    setErrores({})
    setRechazo('')
    const cuerpo = {
      ordenId: Number(ordenId),
      metodo,
      tipoComprobante: comprobante.tipoComprobante,
      ruc: comprobante.tipoComprobante === 'Factura' ? comprobante.ruc : null,
      razonSocial: comprobante.tipoComprobante === 'Factura' ? comprobante.razonSocial : null,
      tarjeta: metodo === 'Tarjeta' ? tarjeta : null,
      billetera: metodo === 'Yape' || metodo === 'Plin' ? billetera : null
    }
    try {
      await new Promise((r) => setTimeout(r, 900))
      const pago = await api('/api/pagos', { metodo: 'POST', cuerpo })
      sessionStorage.setItem(`viajape.pago.${ordenId}`, JSON.stringify(pago))
      navegar(`/compra/${ordenId}/listo`)
    } catch (err) {
      if (err.estado === 422) setRechazo(err.datos?.motivoRechazo || 'El pago fue rechazado.')
      else {
        setError(err.message)
        setErrores(err.errores)
      }
    } finally {
      setProcesando(false)
    }
  }

  if (error && !orden) return <div className="contenedor"><Vacio titulo="No encontramos tu reserva" texto={error}><Link to="/" className="boton boton-secundario">Ir al inicio</Link></Vacio></div>
  if (!orden) return <Cargando />
  if (vencida) {
    return (
      <div className="contenedor">
        <Vacio icono={X} titulo="Tu reserva venció" texto="Pasaron los 10 minutos y los asientos se liberaron.">
          <Link to={`/viajes/${orden.viajeId}/asientos`} className="boton boton-primario">Volver a elegir asientos</Link>
        </Vacio>
      </div>
    )
  }

  const opciones = esPersonal ? [{ id: 'Efectivo', nombre: 'Efectivo', icono: Banknote }, ...metodos] : metodos

  return (
    <div className="contenedor mt-24">
      <div className="fila-entre" style={{ flexWrap: 'wrap' }}>
        <Link className="boton boton-fantasma boton-sm" to={`/compra/${ordenId}/pasajeros`}><ArrowLeft size={16} />Editar pasajeros</Link>
        <Pasos actual={2} />
      </div>
      <form className="flujo mt-24" onSubmit={pagar} noValidate>
        <div className="col" style={{ gap: 20 }}>
          <Temporizador segundos={orden.segundosRestantes} onVencer={vencer} />
          <div className="tarjeta relleno">
            <h3>Método de pago</h3>
            <div className="metodos mt-16" style={opciones.length === 5 ? { gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' } : undefined}>
              {opciones.map(({ id, nombre, icono: Icono }) => (
                <button type="button" key={id} className={`metodo ${metodo === id ? 'activo' : ''}`} onClick={() => { setMetodo(id); setRechazo(''); setError('') }} aria-pressed={metodo === id}>
                  <Icono size={22} />{nombre}
                </button>
              ))}
            </div>

            <div className="mt-24">
              {metodo === 'Tarjeta' && (
                <div className="grid-2" style={{ alignItems: 'start' }}>
                  <div className="tarjeta-visual">
                    <div className="fila-entre"><img src="/isotipo-blanco.svg" alt="" style={{ width: 34 }} /><span style={{ fontWeight: 700, letterSpacing: '.08em' }}>{tarjeta.numero.startsWith('5') ? 'MASTERCARD' : tarjeta.numero.startsWith('3') ? 'AMEX' : 'VISA'}</span></div>
                    <div className="num" style={{ fontSize: 20, letterSpacing: '.12em' }}>{tarjeta.numero || '•••• •••• •••• ••••'}</div>
                    <div className="fila-entre" style={{ fontSize: 13 }}><span>{tarjeta.titular.toUpperCase() || 'NOMBRE DEL TITULAR'}</span><span>{tarjeta.vencimiento || 'MM/AA'}</span></div>
                  </div>
                  <div className="col" style={{ gap: 12 }}>
                    <Campo etiqueta="Número de tarjeta" error={errores['tarjeta.numero']}>
                      <input className="entrada num" inputMode="numeric" placeholder="4242 4242 4242 4242" value={tarjeta.numero} onChange={(e) => setTarjeta({ ...tarjeta, numero: formatoTarjeta(e.target.value) })} autoComplete="cc-number" />
                    </Campo>
                    <Campo etiqueta="Titular" error={errores['tarjeta.titular']}>
                      <input className="entrada" placeholder="Como figura en la tarjeta" value={tarjeta.titular} onChange={(e) => setTarjeta({ ...tarjeta, titular: e.target.value })} autoComplete="cc-name" />
                    </Campo>
                    <div className="grid-2">
                      <Campo etiqueta="Vencimiento" error={errores['tarjeta.vencimiento']}>
                        <input className="entrada num" placeholder="MM/AA" value={tarjeta.vencimiento} onChange={(e) => setTarjeta({ ...tarjeta, vencimiento: formatoVence(e.target.value) })} autoComplete="cc-exp" />
                      </Campo>
                      <Campo etiqueta="CVV" error={errores['tarjeta.cvv']}>
                        <input className="entrada num" inputMode="numeric" maxLength={4} placeholder="123" value={tarjeta.cvv} onChange={(e) => setTarjeta({ ...tarjeta, cvv: e.target.value.replace(/\D/g, '') })} autoComplete="cc-csc" />
                      </Campo>
                    </div>
                  </div>
                </div>
              )}

              {(metodo === 'Yape' || metodo === 'Plin') && (
                <div className="grid-2" style={{ alignItems: 'start' }}>
                  <div className="qr-yape" style={metodo === 'Plin' ? { background: 'linear-gradient(160deg, #0fb5c9, #1268b3)' } : undefined}>
                    <strong style={{ fontSize: 18 }}>Paga con {metodo}</strong>
                    <div style={{ background: '#fff', padding: 10, borderRadius: 12 }}>
                      <QRCodeSVG value={`viajape:${orden.codigo}:${orden.total}`} size={132} fgColor="#1f2328" />
                    </div>
                    <span style={{ fontSize: 13, opacity: .9 }}>Escanea el código o ingresa tu celular y el código de aprobación de tu app.</span>
                  </div>
                  <div className="col" style={{ gap: 12 }}>
                    <Campo etiqueta={`Celular afiliado a ${metodo}`} error={errores['billetera.celular']}>
                      <input className="entrada num" inputMode="numeric" maxLength={9} value={billetera.celular} onChange={(e) => setBilletera({ ...billetera, celular: e.target.value.replace(/\D/g, '') })} />
                    </Campo>
                    <Campo etiqueta="Código de aprobación" error={errores['billetera.codigoAprobacion']} ayuda="Lo encuentras en tu app, en la opción de código de aprobación.">
                      <input className="entrada num" inputMode="numeric" maxLength={6} placeholder="6 dígitos" value={billetera.codigoAprobacion} onChange={(e) => setBilletera({ ...billetera, codigoAprobacion: e.target.value.replace(/\D/g, '') })} />
                    </Campo>
                  </div>
                </div>
              )}

              {metodo === 'PagoEfectivo' && (
                <Alerta tipo="info">Generaremos un código CIP para que pagues en agentes, bodegas o banca por internet. En el entorno de pruebas el pago se confirma de inmediato.</Alerta>
              )}
              {metodo === 'Efectivo' && <Alerta tipo="info">Cobra {soles(orden.total)} en efectivo al pasajero y confirma la venta.</Alerta>}
            </div>
          </div>

          <div className="tarjeta relleno">
            <h3>Comprobante</h3>
            <div className="pestanas mt-16">
              {['Boleta', 'Factura'].map((t) => (
                <button type="button" key={t} className={comprobante.tipoComprobante === t ? 'activa' : ''} onClick={() => setComprobante({ ...comprobante, tipoComprobante: t })}>{t}</button>
              ))}
            </div>
            {comprobante.tipoComprobante === 'Factura' && (
              <div className="grid-2 mt-16">
                <Campo etiqueta="RUC" error={errores.ruc}>
                  <input className="entrada num" inputMode="numeric" maxLength={11} value={comprobante.ruc} onChange={(e) => setComprobante({ ...comprobante, ruc: e.target.value.replace(/\D/g, '') })} />
                </Campo>
                <Campo etiqueta="Razón social" error={errores.razonSocial}>
                  <input className="entrada" value={comprobante.razonSocial} onChange={(e) => setComprobante({ ...comprobante, razonSocial: e.target.value })} />
                </Campo>
              </div>
            )}
          </div>
        </div>

        <ResumenOrden orden={orden}>
          {rechazo && <div className="mt-16"><Alerta tipo="error"><strong>Pago rechazado.</strong> {rechazo}</Alerta></div>}
          {error && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}
          <button className="boton boton-primario boton-bloque mt-16" disabled={procesando}>
            <Lock size={16} />{procesando ? 'Procesando pago…' : `Pagar ${soles(orden.total)}`}
          </button>
          <p className="tenue mt-8" style={{ textAlign: 'center' }}>Entorno de pruebas: no se realizan cargos reales.</p>
        </ResumenOrden>
      </form>
    </div>
  )
}
