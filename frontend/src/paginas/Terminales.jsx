import { useEffect, useMemo, useRef, useState } from 'react'
import Map, { Marker, NavigationControl } from 'react-map-gl/maplibre'
import { Building2, Clock, ExternalLink, MapPin, Navigation } from 'lucide-react'
import { api } from '../api'
import { useTitulo } from '../componentes/Comunes'

export default function Terminales() {
  useTitulo('Terminales')
  const [terminales, setTerminales] = useState([])
  const [activo, setActivo] = useState(null)
  const mapa = useRef(null)

  useEffect(() => { api('/api/terminales').then(setTerminales).catch(() => {}) }, [])

  const porCiudad = useMemo(() => {
    const grupos = {}
    terminales.forEach((t) => { (grupos[t.ciudad] ||= []).push(t) })
    return Object.entries(grupos).sort(([a], [b]) => a.localeCompare(b))
  }, [terminales])

  const elegir = (t) => {
    setActivo(t)
    if (window.innerWidth < 1024) document.querySelector('.terminales-mapa')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    mapa.current?.flyTo({ center: [Number(t.longitud), Number(t.latitud)], zoom: 14, duration: 1600 })
  }

  return (
    <>
      <section className="banner">
        <img src="/img/terminal.webp" alt="" />
        <div className="contenedor">
          <span className="etiqueta-seccion">Terminales</span>
          <h1 className="mt-8">Dónde embarcar en cada ciudad</h1>
          <p>Encuentra la dirección de cada terminal, cómo llegar y desde qué hora embarcar. Llega 45 minutos antes de tu salida.</p>
        </div>
      </section>

      <div className="contenedor mt-32">
        <div className="terminales-grid">
          <div className="tarjeta terminales-lista">
            {porCiudad.map(([ciudad, lista]) => (
              <div key={ciudad}>
                <div className="tenue" style={{ padding: '10px 12px 4px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>{ciudad}</div>
                {lista.map((t) => (
                  <div key={t.id} className={`terminal-item ${activo?.id === t.id ? 'activo' : ''}`} onClick={() => elegir(t)} role="button" tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && elegir(t)}>
                    <div className="pin"><Building2 size={18} /></div>
                    <div>
                      <strong style={{ color: 'var(--navy)' }}>{t.nombre}</strong>
                      <div className="tenue">{t.direccion}</div>
                      <div className="tenue">{t.departamento}</div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="col terminales-mapa" style={{ gap: 16 }}>
            <div className="mapa-grande">
              <Map
                ref={mapa}
                initialViewState={{ longitude: -75.5, latitude: -10.6, zoom: 4.6 }}
                mapStyle="https://tiles.openfreemap.org/styles/positron"
                style={{ width: '100%', height: '100%' }}
                attributionControl={{ compact: true }}
                cooperativeGestures
              >
                <NavigationControl position="top-right" showCompass={false} />
                {terminales.map((t) => (
                  <Marker key={t.id} longitude={Number(t.longitud)} latitude={Number(t.latitud)} anchor="bottom" onClick={(e) => { e.originalEvent.stopPropagation(); elegir(t) }}>
                    <div className={`marcador-terminal ${activo?.id === t.id ? 'activo' : ''}`} title={t.nombre} />
                  </Marker>
                ))}
              </Map>
            </div>
            {activo && (
              <div className="tarjeta relleno fila-entre" style={{ flexWrap: 'wrap' }}>
                <div>
                  <h3 className="fila" style={{ gap: 8 }}><MapPin size={18} color="var(--naranja)" />{activo.nombre}</h3>
                  <p className="suave">{activo.direccion}, {activo.ciudad}</p>
                  <p className="tenue fila mt-8" style={{ gap: 6 }}><Clock size={14} />Atención de 4:00 a 23:59 · counter y embarque</p>
                </div>
                <a className="boton boton-navy" style={{ color: '#fff' }} target="_blank" rel="noreferrer"
                  href={`https://www.openstreetmap.org/directions?to=${activo.latitud}%2C${activo.longitud}`}>
                  <Navigation size={16} />Cómo llegar<ExternalLink size={14} />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
