import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Armchair, BadgePercent, Clock, MapPinned, QrCode, ShieldCheck, ArrowRight, Pause, Play, Building2, LifeBuoy, Compass } from 'lucide-react'
import BuscadorViajes from '../componentes/BuscadorViajes'
import { imagenDestino } from '../destinos'
import { api } from '../api'
import { hoyIso, solesCorto } from '../formato'
import { useTitulo } from '../componentes/Comunes'

const beneficios = [
  { icono: Armchair, titulo: 'Elige tu asiento', texto: 'Mira el bus por dentro, compara el primer y segundo piso y escoge dónde viajar.' },
  { icono: Clock, titulo: 'Reserva de 10 minutos', texto: 'Tus asientos quedan separados mientras completas los datos y pagas.' },
  { icono: ShieldCheck, titulo: 'Pago seguro', texto: 'Paga con tarjeta, Yape, Plin o PagoEfectivo y recibe tu comprobante.' },
  { icono: QrCode, titulo: 'Boleto digital', texto: 'Muestra el código QR en el terminal. Sin colas y sin imprimir.' }
]

export default function Inicio() {
  useTitulo(null)
  const [rutas, setRutas] = useState([])
  const [pausado, setPausado] = useState(false)
  const [conVideo] = useState(() => {
    if (typeof window === 'undefined') return false
    const ahorro = navigator.connection?.saveData
    const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    return !ahorro && !reducido
  })
  const video = useRef(null)
  const navegar = useNavigate()

  const alternarVideo = () => {
    if (!video.current) return
    if (video.current.paused) { video.current.play(); setPausado(false) } else { video.current.pause(); setPausado(true) }
  }

  useEffect(() => {
    api('/api/rutas').then((r) => setRutas(r.filter((x) => x.precioDesde).sort((a, b) => a.distanciaKm < b.distanciaKm ? 1 : -1))).catch(() => {})
  }, [])

  const populares = ['Cusco', 'Arequipa', 'Puno', 'Huaraz', 'Trujillo', 'Ica', 'Máncora']
    .map((ciudad) => rutas.find((r) => r.destino.ciudad === ciudad && (r.origen.ciudad === 'Lima' || ciudad === 'Puno')))
    .filter(Boolean)
    .slice(0, 7)

  const manana = new Date(Date.now() + 86400000)
  const fecha = hoyIso() < manana.toISOString().slice(0, 10) ? manana.toISOString().slice(0, 10) : hoyIso()

  return (
    <>
      <section className="heroe-video">
        <img className="respaldo" src="/video/heroe-poster.webp" alt="" />
        {conVideo && (
          <video ref={video} autoPlay muted loop playsInline preload="metadata" poster="/video/heroe-poster.webp" aria-hidden="true">
            <source src="/video/heroe.mp4" type="video/mp4" />
          </video>
        )}
        <div className="contenedor">
          <div style={{ maxWidth: 640 }}>
            <span className="etiqueta-seccion">Pasajes de bus interprovincial</span>
            <h1 className="mt-8">Tu asiento, tu ruta, <span style={{ color: 'var(--naranja)' }}>tu Perú.</span></h1>
            <p>Compara horarios y precios, elige tu asiento en el mapa del bus y recibe tu boleto al instante. Más de 40 rutas entre 14 ciudades.</p>
            <div className="chips-heroe">
              <span><Armchair size={15} />VIP 180°, Cama y Semicama</span>
              <span><ShieldCheck size={15} />Tarjeta, Yape y Plin</span>
              <span><QrCode size={15} />Boleto digital</span>
            </div>
          </div>
        </div>
        {conVideo && <button className="pausa" onClick={alternarVideo} aria-label={pausado ? 'Reproducir video' : 'Pausar video'}>
          {pausado ? <Play size={16} /> : <Pause size={16} />}
        </button>}
      </section>

      <div className="contenedor">
        <BuscadorViajes />
      </div>

      <section className="seccion">
        <div className="contenedor">
          <div className="fila-entre" style={{ alignItems: 'end', flexWrap: 'wrap' }}>
            <div>
              <span className="etiqueta-seccion">Destinos más buscados</span>
              <h2 className="mt-8">¿A dónde viajas esta vez?</h2>
            </div>
            <span className="suave">Precios por persona desde</span>
          </div>
          <div className="grid-4 mt-24">
            {populares.length === 0 && Array.from({ length: 7 }).map((_, i) => <div key={i} className="esqueleto" style={{ height: 190 }} />)}
            {populares.map((r, i) => (
              <button
                key={r.id}
                className={`tarjeta-foto ${i === 0 ? 'grande-2' : ''}`}
                onClick={() => navegar(`/viajes?origen=${r.origen.ciudad}&destino=${r.destino.ciudad}&fecha=${fecha}`)}
              >
                <img src={imagenDestino(r.destino.ciudad)} alt={`Vista de ${r.destino.ciudad}`} loading="lazy" />
                <span className="chip" style={{ alignSelf: 'flex-start', marginBottom: 'auto' }}>
                  {r.duracionTexto} · {r.distanciaKm} km
                </span>
                <span style={{ opacity: .85, fontSize: 13.5 }}>Desde {r.origen.ciudad}</span>
                <h3>{r.destino.ciudad}</h3>
                <div className="fila-entre mt-8">
                  <span className="precio">{solesCorto(r.precioDesde)}</span>
                  <ArrowRight size={18} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="seccion seccion-arena">
        <div className="contenedor">
          <span className="etiqueta-seccion">Por qué ViajaPe</span>
          <h2 className="mt-8">Comprar tu pasaje nunca fue tan simple</h2>
          <div className="grid-4 mt-32">
            {beneficios.map(({ icono: Icono, titulo, texto }) => (
              <div className="beneficio" key={titulo}>
                <div className="icono"><Icono size={22} /></div>
                <div>
                  <h3 style={{ fontSize: 17 }}>{titulo}</h3>
                  <p className="suave mt-8" style={{ fontSize: 14.5 }}>{texto}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      <section className="seccion">
        <div className="contenedor">
          <span className="etiqueta-seccion">Explora ViajaPe</span>
          <h2 className="mt-8">Todo para planear tu viaje</h2>
          <div className="grid-3 mt-24">
            {[
              { a: '/destinos', i: Compass, t: 'Destinos', d: 'Fotos, imperdibles y precios de las 14 ciudades a las que llegamos.' },
              { a: '/terminales', i: Building2, t: 'Terminales', d: 'Mapa con la dirección de cada terminal y cómo llegar.' },
              { a: '/ayuda', i: LifeBuoy, t: 'Centro de ayuda', d: 'Pagos, anulaciones, equipaje y viajes con menores.' }
            ].map(({ a, i: Icono, t, d }) => (
              <Link key={a} to={a} className="tarjeta relleno" style={{ color: 'inherit' }}>
                <div className="beneficio">
                  <div className="icono"><Icono size={22} /></div>
                  <div><h3 style={{ fontSize: 17 }}>{t}</h3><p className="suave mt-8" style={{ fontSize: 14.5 }}>{d}</p></div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="seccion" style={{ paddingTop: 0 }}>
        <div className="contenedor">
          <div className="tarjeta relleno fila-entre" style={{ flexWrap: 'wrap', gap: 20, background: 'linear-gradient(120deg, #fff 0%, #fff4ee 100%)' }}>
            <div className="fila" style={{ gap: 16 }}>
              <div className="beneficio"><div className="icono" style={{ background: 'var(--navy-50)', color: 'var(--navy)' }}><MapPinned size={22} /></div></div>
              <div>
                <h3>Primer piso VIP 180° o segundo piso panorámico</h3>
                <p className="suave">Compara ambos pisos antes de elegir. El primer piso es más estable en curvas; el segundo, más económico.</p>
              </div>
            </div>
            <span className="chip chip-naranja"><BadgePercent size={15} />Precios finales, sin cargos ocultos</span>
          </div>
        </div>
      </section>
    </>
  )
}
