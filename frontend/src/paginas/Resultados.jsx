import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { BusFront, Plug, Snowflake, Tv, Wifi, Coffee, SearchX, ArrowRight, Armchair } from 'lucide-react'
import BuscadorViajes from '../componentes/BuscadorViajes'
import { Alerta, Vacio, useTitulo } from '../componentes/Comunes'
import { api } from '../api'
import { capitalizar, diaDeIso, diasEntre, fechaLarga, franjaHoraria, hora, hoyIso, solesCorto, tipoServicio } from '../formato'

const franjas = ['Madrugada', 'Mañana', 'Tarde', 'Noche']
const servicios = ['VIP', 'Cama', 'Semicama']

function TarjetaViaje({ viaje, ocupados }) {
  const navegar = useNavigate()
  const total = viaje.bus.totalAsientos
  const libres = Math.max(0, total - (ocupados ?? 0))
  const dias = diasEntre(viaje.fechaSalida, viaje.fechaLlegada)
  const dosPisos = viaje.bus.pisos === 2

  return (
    <article className="tarjeta viaje">
      <div className="viaje-cuerpo">
        <div className="fila" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
          <span className="chip"><BusFront size={14} />{viaje.bus.marca} {viaje.bus.modelo}</span>
          <span className="chip chip-gris">{viaje.bus.servicioPiso1}{dosPisos ? ` · ${viaje.bus.servicioPiso2}` : ''}</span>
        </div>
        <div className="horario">
          <div>
            <div className="hora">{hora(viaje.fechaSalida)}</div>
            <div className="tenue mt-8">{viaje.origen.nombre}</div>
          </div>
          <div className="trayecto"><span>{viaje.duracionTexto}</span></div>
          <div style={{ textAlign: 'right' }}>
            <div className="hora">{hora(viaje.fechaLlegada)}{dias > 0 && <sup>+{dias}</sup>}</div>
            <div className="tenue mt-8">{viaje.destino.nombre}</div>
          </div>
        </div>
        <div className="fila-entre mt-24" style={{ flexWrap: 'wrap' }}>
          <div className="amenidades" aria-label="Servicios a bordo">
            <Wifi size={17} aria-label="Wifi" /><Plug size={17} aria-label="Cargador" /><Snowflake size={17} aria-label="Aire acondicionado" />
            <Tv size={17} aria-label="Pantalla" />{viaje.duracionMinutos > 360 && <Coffee size={17} aria-label="Alimentación" />}
          </div>
          {dosPisos ? (
            <span className="tenue">Piso 1 {solesCorto(viaje.precioPiso1)} · Piso 2 {solesCorto(viaje.precioPiso2)}</span>
          ) : (
            <span className="tenue">{viaje.distanciaKm} km</span>
          )}
        </div>
      </div>
      <div className="viaje-lado">
        <div>
          <div className="tenue">Desde</div>
          <div className="precio-grande"><small>S/</small>{Number(viaje.precioDesde).toFixed(0)}</div>
          <div className="mt-8">
            {ocupados === undefined ? <span className="tenue">Consultando asientos…</span>
              : libres === 0 ? <span className="chip chip-rojo">Agotado</span>
              : libres <= 8 ? <span className="chip chip-naranja">¡Quedan {libres}!</span>
              : <span className="chip chip-verde"><Armchair size={14} />{libres} libres</span>}
          </div>
        </div>
        <button className="boton boton-primario boton-bloque" disabled={libres === 0} onClick={() => navegar(`/viajes/${viaje.id}/asientos`)}>
          Elegir asientos<ArrowRight size={17} />
        </button>
      </div>
    </article>
  )
}

export default function Resultados() {
  const [params, setParams] = useSearchParams()
  const origen = params.get('origen') || ''
  const destino = params.get('destino') || ''
  const fecha = params.get('fecha') || hoyIso()

  const [viajes, setViajes] = useState(null)
  const [calendario, setCalendario] = useState([])
  const [ocupacion, setOcupacion] = useState({})
  const [error, setError] = useState('')
  const [filtroFranja, setFiltroFranja] = useState([])
  const [filtroServicio, setFiltroServicio] = useState([])
  const [orden, setOrden] = useState('hora')
  const [verFiltros, setVerFiltros] = useState(false)
  useTitulo(origen && destino ? `${origen} → ${destino}` : 'Buscar viajes')

  useEffect(() => {
    if (!origen || !destino) return
    setViajes(null)
    setError('')
    setOcupacion({})
    const consulta = { origen, destino, fecha }
    api('/api/viajes/buscar', { consulta })
      .then((lista) => {
        setViajes(lista)
        if (lista.length) {
          api('/api/asientos/ocupacion', { consulta: { ids: lista.map((v) => v.id).join(',') } })
            .then((o) => setOcupacion(Object.fromEntries(o.map((x) => [x.viajeId, x.ocupados]))))
            .catch(() => {})
        }
      })
      .catch((e) => { setError(e.message); setViajes([]) })
    api('/api/viajes/calendario', { consulta }).then(setCalendario).catch(() => setCalendario([]))
  }, [origen, destino, fecha])

  const visibles = useMemo(() => {
    let lista = [...(viajes || [])]
    if (filtroFranja.length) lista = lista.filter((v) => filtroFranja.includes(franjaHoraria(v.fechaSalida)))
    if (filtroServicio.length) lista = lista.filter((v) => filtroServicio.some((s) => [v.bus.servicioPiso1, v.bus.servicioPiso2].map(tipoServicio).includes(s)))
    if (orden === 'precio') lista.sort((a, b) => a.precioDesde - b.precioDesde)
    if (orden === 'hora') lista.sort((a, b) => new Date(a.fechaSalida) - new Date(b.fechaSalida))
    if (orden === 'asientos') lista.sort((a, b) => (b.bus.totalAsientos - (ocupacion[b.id] || 0)) - (a.bus.totalAsientos - (ocupacion[a.id] || 0)))
    return lista
  }, [viajes, filtroFranja, filtroServicio, orden, ocupacion])

  const alternar = (lista, setLista, valor) => setLista(lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor])

  return (
    <>
      <div style={{ background: '#fff', borderBottom: '1px solid var(--borde)', padding: '20px 0' }}>
        <div className="contenedor">
          <BuscadorViajes compacto inicial={{ origen, destino, fecha }} />
        </div>
      </div>

      <div className="contenedor mt-24">
        <div className="fila-entre" style={{ flexWrap: 'wrap' }}>
          <div>
            <h2>{origen} <span style={{ color: 'var(--naranja)' }}>→</span> {destino}</h2>
            <p className="suave mt-8">{capitalizar(fechaLarga(diaDeIso(fecha)))} · {viajes ? `${visibles.length} ${visibles.length === 1 ? 'salida' : 'salidas'}` : 'Buscando…'}</p>
          </div>
          <div className="fila">
            <label className="tenue" htmlFor="orden">Ordenar por</label>
            <select id="orden" className="entrada" style={{ width: 190, height: 40 }} value={orden} onChange={(e) => setOrden(e.target.value)}>
              <option value="hora">Hora de salida</option>
              <option value="precio">Menor precio</option>
              <option value="asientos">Más asientos libres</option>
            </select>
          </div>
        </div>

        {calendario.length > 0 && (
          <div className="franja-fechas mt-24">
            {calendario.map((d) => (
              <button key={d.fecha} className={`dia ${d.fecha === fecha ? 'activo' : ''} ${d.salidas === 0 ? 'sin' : ''}`}
                onClick={() => setParams({ origen, destino, fecha: d.fecha })}>
                <div className="tenue">{capitalizar(diaDeIso(d.fecha).toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric' }))}</div>
                <div className="precio">{d.precioDesde ? solesCorto(d.precioDesde) : '—'}</div>
              </button>
            ))}
          </div>
        )}

        <div className="resultados mt-24">
          <button className="boton boton-secundario boton-bloque boton-filtros" onClick={() => setVerFiltros(!verFiltros)} aria-expanded={verFiltros}>
            {verFiltros ? 'Ocultar filtros' : `Filtrar${filtroFranja.length + filtroServicio.length ? ` (${filtroFranja.length + filtroServicio.length})` : ''}`}
          </button>
          <aside className={`filtros tarjeta-plana relleno ${verFiltros ? 'abierto' : ''}`}>
            <h4>Horario de salida</h4>
            {franjas.map((f) => (
              <label key={f} className="opcion-filtro">
                <input type="checkbox" checked={filtroFranja.includes(f)} onChange={() => alternar(filtroFranja, setFiltroFranja, f)} />{f}
              </label>
            ))}
            <h4 className="mt-24">Tipo de asiento</h4>
            {servicios.map((s) => (
              <label key={s} className="opcion-filtro">
                <input type="checkbox" checked={filtroServicio.includes(s)} onChange={() => alternar(filtroServicio, setFiltroServicio, s)} />
                {s === 'VIP' ? 'VIP 180°' : s === 'Cama' ? 'Cama 160°' : 'Semicama 140°'}
              </label>
            ))}
            {(filtroFranja.length > 0 || filtroServicio.length > 0) && (
              <button className="boton boton-fantasma boton-sm mt-16" onClick={() => { setFiltroFranja([]); setFiltroServicio([]) }}>Limpiar filtros</button>
            )}
          </aside>

          <div className="col" style={{ gap: 16 }}>
            <Alerta tipo="error">{error}</Alerta>
            {viajes === null && Array.from({ length: 3 }).map((_, i) => <div key={i} className="esqueleto" style={{ height: 170 }} />)}
            {viajes && visibles.length === 0 && !error && (
              <div className="tarjeta-plana">
                <Vacio icono={SearchX} titulo="No hay salidas para esta búsqueda" texto="Prueba con otra fecha de la franja superior o quita algunos filtros.">
                  <Link to="/" className="boton boton-secundario">Cambiar búsqueda</Link>
                </Vacio>
              </div>
            )}
            {visibles.map((v) => <TarjetaViaje key={v.id} viaje={v} ocupados={ocupacion[v.id] ?? (Object.keys(ocupacion).length ? 0 : undefined)} />)}
          </div>
        </div>
      </div>
    </>
  )
}
