import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BusFront, MapPin, Trash2, Lightbulb } from 'lucide-react'
import MapaAsientos from '../componentes/MapaAsientos'
import MapaRuta from '../componentes/MapaRuta'
import { Alerta, Cargando, Pasos, Vacio, useTitulo } from '../componentes/Comunes'
import { useSesion } from '../contexto/Sesion'
import { api } from '../api'
import { capitalizar, diasEntre, fechaLarga, hora, soles, fechaIso } from '../formato'

const MAXIMO = 5
const CLAVE_SELECCION = 'viajape.seleccion'

function sugerencia(viaje) {
  const costa = ['Ica', 'Nasca', 'Arequipa', 'Tacna', 'Trujillo', 'Chiclayo', 'Piura', 'Máncora']
  if (viaje.origen.ciudad === 'Lima' && ['Ica', 'Nasca', 'Arequipa', 'Tacna'].includes(viaje.destino.ciudad))
    return 'Viajando al sur, los asientos del lado derecho tienen vista al mar en el tramo costero.'
  if (viaje.origen.ciudad === 'Lima' && costa.includes(viaje.destino.ciudad))
    return 'Viajando al norte, los asientos del lado izquierdo tienen vista al mar en varios tramos.'
  if (viaje.duracionMinutos > 600) return 'En viajes largos, el primer piso es más estable en curvas y más silencioso.'
  return 'Las primeras filas del segundo piso tienen vista panorámica.'
}

export default function Asientos() {
  const { id } = useParams()
  const { autenticado, esPersonal } = useSesion()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const [viaje, setViaje] = useState(null)
  const [ocupados, setOcupados] = useState([])
  const [seleccion, setSeleccion] = useState(() => {
    try {
      const guardada = JSON.parse(sessionStorage.getItem(CLAVE_SELECCION))
      return guardada?.viajeId === Number(id) ? guardada.asientos : []
    } catch {
      return []
    }
  })
  const [pisoMovil, setPisoMovil] = useState(1)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [noExiste, setNoExiste] = useState(false)
  useTitulo(viaje ? `Asientos ${viaje.origen.ciudad} → ${viaje.destino.ciudad}` : 'Elige tus asientos')

  const cargarOcupados = useCallback(() => api(`/api/asientos/${id}`).then(setOcupados).catch(() => {}), [id])

  useEffect(() => {
    api(`/api/viajes/${id}`).then(setViaje).catch(() => setNoExiste(true))
    cargarOcupados()
    const t = setInterval(cargarOcupados, 15000)
    return () => clearInterval(t)
  }, [id, cargarOcupados])

  useEffect(() => {
    const tomados = new Set(ocupados.map((o) => o.asiento))
    setSeleccion((s) => s.filter((x) => !tomados.has(x.asiento)))
  }, [ocupados])

  const alternar = (asiento, piso) => {
    setError('')
    setSeleccion((actual) => {
      if (actual.some((s) => s.asiento === asiento)) return actual.filter((s) => s.asiento !== asiento)
      if (actual.length >= MAXIMO) {
        setError(`Puedes elegir hasta ${MAXIMO} asientos por compra.`)
        return actual
      }
      return [...actual, { asiento, piso }].sort((a, b) => a.asiento - b.asiento)
    })
  }

  const continuar = async () => {
    if (!autenticado) {
      sessionStorage.setItem(CLAVE_SELECCION, JSON.stringify({ viajeId: Number(id), asientos: seleccion }))
      navegar('/ingresar', { state: { volver: ubicacion.pathname, mensaje: 'Ingresa a tu cuenta para reservar tus asientos.' } })
      return
    }
    setEnviando(true)
    setError('')
    try {
      const orden = await api('/api/ordenes', { metodo: 'POST', cuerpo: { viajeId: Number(id), asientos: seleccion } })
      sessionStorage.removeItem(CLAVE_SELECCION)
      navegar(`/compra/${orden.id}/pasajeros`)
    } catch (e) {
      setError(e.message)
      cargarOcupados()
    } finally {
      setEnviando(false)
    }
  }

  if (noExiste) return <div className="contenedor"><Vacio titulo="Este viaje no existe" texto="Puede que haya sido cancelado."><Link className="boton boton-secundario" to="/">Volver a buscar</Link></Vacio></div>
  if (!viaje) return <Cargando texto="Preparando el mapa del bus…" />

  const precio = (piso) => (piso === 1 ? viaje.precioPiso1 : viaje.precioPiso2)
  const total = seleccion.reduce((t, s) => t + precio(s.piso), 0)
  const dias = diasEntre(viaje.fechaSalida, viaje.fechaLlegada)
  const libres = (piso) => {
    const cantidad = piso === 1 ? viaje.bus.asientosPiso1 : viaje.bus.asientosPiso2
    return cantidad - ocupados.filter((o) => o.piso === piso).length
  }

  return (
    <div className="contenedor mt-24">
      <div className="fila-entre" style={{ flexWrap: 'wrap' }}>
        <button className="boton boton-fantasma boton-sm" onClick={() => navegar(`/viajes?origen=${viaje.origen.ciudad}&destino=${viaje.destino.ciudad}&fecha=${fechaIso(viaje.fechaSalida)}`)}>
          <ArrowLeft size={16} />Volver a los horarios
        </button>
        <Pasos actual={0} />
      </div>

      <div className="flujo mt-24">
        <div className="col" style={{ gap: 20 }}>
          <div className="tarjeta relleno">
            <div className="fila-entre" style={{ flexWrap: 'wrap' }}>
              <div>
                <h2>Elige tus asientos</h2>
                <p className="suave mt-8">{viaje.bus.marca} {viaje.bus.modelo} · Placa {viaje.bus.placa} · {viaje.bus.totalAsientos} asientos</p>
              </div>
              {viaje.bus.pisos === 2 && (
                <div className="pestanas ocultar-escritorio" role="tablist">
                  {[1, 2].map((p) => (
                    <button key={p} className={pisoMovil === p ? 'activa' : ''} onClick={() => setPisoMovil(p)} role="tab" aria-selected={pisoMovil === p}>
                      Piso {p} · {seleccion.filter((s) => s.piso === p).length}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {viaje.bus.pisos === 2 && (
              <div className="comparador-pisos mt-24">
                {[1, 2].map((p) => (
                  <div className="piso-info" key={p}>
                    <div className="fila-entre">
                      <strong>Piso {p} · {p === 1 ? viaje.bus.servicioPiso1 : viaje.bus.servicioPiso2}</strong>
                      <span className="num" style={{ fontWeight: 700, color: 'var(--navy)' }}>{soles(precio(p))}</span>
                    </div>
                    <p className="tenue mt-8">
                      {p === 1 ? 'Asientos amplios en fila de 3, más estable en curvas.' : 'Fila de 4, vista panorámica en la primera fila.'} {libres(p)} libres.
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="alerta alerta-info mt-16"><Lightbulb size={18} /><span>{sugerencia(viaje)}</span></div>

            <div className="mt-24">
              <div className="solo-escritorio">
                <MapaAsientos viaje={viaje} ocupados={ocupados} seleccionados={seleccion} onAlternar={alternar} />
              </div>
              <div className="solo-movil">
                <MapaAsientos viaje={viaje} ocupados={ocupados} seleccionados={seleccion} onAlternar={alternar} pisoVisible={viaje.bus.pisos === 2 ? pisoMovil : undefined} />
              </div>
            </div>
          </div>

          <div className="tarjeta relleno">
            <h3>Recorrido</h3>
            <p className="suave mt-8">{viaje.distanciaKm} km por carretera · {viaje.duracionTexto} aproximadamente</p>
            <div className="mt-16"><MapaRuta rutaId={viaje.rutaId} /></div>
          </div>
        </div>

        <aside className="resumen tarjeta relleno">
          <span className="etiqueta-seccion">Tu viaje</span>
          <h3 className="mt-8">{viaje.origen.ciudad} → {viaje.destino.ciudad}</h3>
          <p className="suave">{capitalizar(fechaLarga(viaje.fechaSalida))}</p>

          <div className="col mt-16" style={{ gap: 12 }}>
            <div className="fila" style={{ alignItems: 'flex-start' }}>
              <MapPin size={18} color="var(--navy)" style={{ marginTop: 2 }} />
              <div><strong className="num">{hora(viaje.fechaSalida)}</strong> <span className="suave">{viaje.origen.nombre}</span><div className="tenue">{viaje.origen.direccion}</div></div>
            </div>
            <div className="fila" style={{ alignItems: 'flex-start' }}>
              <MapPin size={18} color="var(--naranja)" style={{ marginTop: 2 }} />
              <div><strong className="num">{hora(viaje.fechaLlegada)}{dias > 0 ? ` (+${dias})` : ''}</strong> <span className="suave">{viaje.destino.nombre}</span><div className="tenue">{viaje.destino.direccion}</div></div>
            </div>
            <div className="fila tenue"><BusFront size={16} />Embarque desde {hora(new Date(new Date(viaje.fechaSalida).getTime() - 45 * 60000))}</div>
          </div>

          <div style={{ borderTop: '1px solid var(--borde)', margin: '18px 0' }} />

          {seleccion.length === 0 ? (
            <p className="suave">Toca un asiento libre en el mapa para agregarlo. Puedes elegir hasta {MAXIMO}.</p>
          ) : (
            <div className="col" style={{ gap: 10 }}>
              {seleccion.map((s) => (
                <div key={s.asiento} className="fila-entre">
                  <div>
                    <strong>Asiento {s.asiento}</strong>
                    <div className="tenue">Piso {s.piso} · {s.piso === 1 ? viaje.bus.servicioPiso1 : viaje.bus.servicioPiso2}</div>
                  </div>
                  <div className="fila">
                    <span className="num">{soles(precio(s.piso))}</span>
                    <button className="boton boton-fantasma boton-icono boton-sm" onClick={() => alternar(s.asiento, s.piso)} aria-label={`Quitar asiento ${s.asiento}`}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="fila-entre mt-24">
            <span className="suave">Total</span>
            <span className="precio-grande" style={{ fontSize: 28 }}>{soles(total)}</span>
          </div>
          <p className="tenue">Precio final, incluye impuestos.</p>

          {error && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}
          {esPersonal && <div className="mt-16"><Alerta tipo="info">Estás vendiendo en counter. Registrarás los datos del pasajero en el siguiente paso.</Alerta></div>}

          <button className="boton boton-primario boton-bloque mt-16" disabled={seleccion.length === 0 || enviando} onClick={continuar}>
            {enviando ? 'Reservando…' : autenticado ? 'Reservar y continuar' : 'Ingresa para continuar'}<ArrowRight size={17} />
          </button>
        </aside>
      </div>

      {seleccion.length > 0 && (
        <div className="barra-compra">
          <div>
            <strong>{seleccion.length} {seleccion.length === 1 ? 'asiento' : 'asientos'} · {soles(total)}</strong>
            <div className="tenue">{seleccion.map((s) => s.asiento).join(', ')}</div>
          </div>
          <button className="boton boton-primario" disabled={enviando} onClick={continuar}>
            {enviando ? 'Reservando…' : autenticado ? 'Reservar' : 'Ingresar'}<ArrowRight size={17} />
          </button>
        </div>
      )}
    </div>
  )
}
