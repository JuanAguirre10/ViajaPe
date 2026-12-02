import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Clock, MapPin, Search, Sparkles } from 'lucide-react'
import { api } from '../api'
import { destinos } from '../destinos'
import { solesCorto } from '../formato'
import { useTitulo } from '../componentes/Comunes'

const manana = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10)

export default function Destinos() {
  useTitulo('Destinos')
  const [rutas, setRutas] = useState([])
  const [region, setRegion] = useState('Todos')
  const [texto, setTexto] = useState('')
  const navegar = useNavigate()

  useEffect(() => { api('/api/rutas').then(setRutas).catch(() => {}) }, [])

  const lista = useMemo(() => {
    const normal = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    return destinos
      .filter((d) => region === 'Todos' || d.region === region)
      .filter((d) => !texto || normal(d.ciudad + d.departamento + d.texto).includes(normal(texto)))
      .map((d) => {
        const llegadas = rutas.filter((r) => r.destino.ciudad === d.ciudad && r.precioDesde).sort((a, b) => a.precioDesde - b.precioDesde)
        return { ...d, llegadas, desde: llegadas[0]?.precioDesde }
      })
  }, [rutas, region, texto])

  const buscar = (origen, destino) => navegar(`/viajes?origen=${origen}&destino=${destino}&fecha=${manana()}`)

  return (
    <>
      <section className="banner">
        <img src="/img/destinos/cusco.webp" alt="" />
        <div className="contenedor">
          <span className="etiqueta-seccion">Destinos</span>
          <h1 className="mt-8">14 ciudades, un mismo boleto digital</h1>
          <p>De las playas de Máncora al lago Titicaca. Elige tu destino, mira desde dónde salimos y el precio más bajo de los próximos días.</p>
        </div>
      </section>

      <div className="contenedor mt-32">
        <div className="fila-entre" style={{ flexWrap: 'wrap' }}>
          <div className="pestanas" role="tablist">
            {['Todos', 'Costa', 'Sierra'].map((r) => (
              <button key={r} className={region === r ? 'activa' : ''} onClick={() => setRegion(r)} role="tab" aria-selected={region === r}>{r}</button>
            ))}
          </div>
          <div className="con-icono" style={{ width: 320, maxWidth: '100%' }}>
            <Search size={18} />
            <input className="entrada" placeholder="Busca una ciudad o un lugar" value={texto} onChange={(e) => setTexto(e.target.value)} />
          </div>
        </div>

        <div className="col mt-24" style={{ gap: 20 }}>
          {lista.map((d) => (
            <article key={d.slug} className="tarjeta destino-fila">
              <div className="foto"><img src={`/img/destinos/${d.slug}.webp`} alt={`Vista de ${d.ciudad}`} loading="lazy" /></div>
              <div className="cuerpo">
                <div className="fila-entre" style={{ flexWrap: 'wrap' }}>
                  <div>
                    <span className="etiqueta-seccion">{d.region} · {d.departamento}</span>
                    <h2 style={{ fontSize: 26 }}>{d.ciudad}</h2>
                    <p className="suave" style={{ fontStyle: 'italic' }}>{d.lema}</p>
                  </div>
                  {d.desde && (
                    <div style={{ textAlign: 'right' }}>
                      <div className="tenue">Pasajes desde</div>
                      <div className="precio-grande" style={{ fontSize: 28 }}>{solesCorto(d.desde)}</div>
                    </div>
                  )}
                </div>
                <p className="suave">{d.texto}</p>
                <div className="fila" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <Sparkles size={15} color="var(--naranja)" />
                  {d.imperdibles.map((i) => <span key={i} className="chip chip-gris">{i}</span>)}
                </div>
                {d.llegadas.length > 0 && (
                  <div>
                    <div className="tenue" style={{ marginBottom: 6 }}>Salidas hacia {d.ciudad}</div>
                    <div className="salidas-chips">
                      {d.llegadas.map((r) => (
                        <button key={r.id} onClick={() => buscar(r.origen.ciudad, d.ciudad)}>
                          <MapPin size={14} />Desde {r.origen.ciudad} <Clock size={13} />{r.duracionTexto} <strong>{solesCorto(r.precioDesde)}</strong><ArrowRight size={14} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
          {lista.length === 0 && <p className="suave">No encontramos destinos con esa búsqueda.</p>}
        </div>
      </div>
    </>
  )
}
