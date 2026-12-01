import { Link } from 'react-router-dom'
import { BusFront, Check, Coffee, Luggage, Plug, ShieldCheck, Snowflake, Tv, Wifi, Armchair } from 'lucide-react'
import { flota, servicios } from '../destinos'
import { useTitulo } from '../componentes/Comunes'

const abordo = [
  { icono: Wifi, titulo: 'Wifi a bordo', texto: 'Conexión durante el viaje en todas las rutas troncales.' },
  { icono: Plug, titulo: 'Cargador USB', texto: 'Un puerto por asiento para que llegues con batería.' },
  { icono: Tv, titulo: 'Entretenimiento', texto: 'Pantallas con películas en los buses de dos pisos.' },
  { icono: Snowflake, titulo: 'Clima controlado', texto: 'Aire acondicionado y calefacción según la ruta.' },
  { icono: Coffee, titulo: 'Servicio a bordo', texto: 'Alimentación en viajes de más de seis horas.' },
  { icono: ShieldCheck, titulo: 'Viaje seguro', texto: 'Dos conductores en rutas largas y monitoreo GPS.' }
]

export default function Servicios() {
  useTitulo('Servicios y flota')
  return (
    <>
      <section className="banner">
        <img src="/img/servicios/bus.webp" alt="" />
        <div className="contenedor">
          <span className="etiqueta-seccion">Servicios y flota</span>
          <h1 className="mt-8">Elige cómo quieres viajar</h1>
          <p>Tres tipos de asiento y buses de uno y dos pisos. En el mapa del bus ves exactamente qué servicio tiene cada piso antes de pagar.</p>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <span className="etiqueta-seccion">Tipos de asiento</span>
          <h2 className="mt-8">Del VIP 180° al semicama</h2>
          <div className="grid-3 mt-24">
            {servicios.map((s) => (
              <article key={s.id} className="tarjeta servicio">
                <div className="foto">
                  <img src={s.imagen} alt={`Asiento ${s.nombre}`} loading="lazy" />
                  <span className="chip"><Armchair size={14} />{s.nombre}</span>
                </div>
                <div className="relleno">
                  <h3>{s.nombre}</h3>
                  <p className="suave mt-8">{s.resumen}</p>
                  <ul>{s.detalles.map((d) => <li key={d}><Check size={16} />{d}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="seccion seccion-arena">
        <div className="contenedor">
          <span className="etiqueta-seccion">A bordo</span>
          <h2 className="mt-8">Todo lo que incluye tu pasaje</h2>
          <div className="grid-3 mt-24">
            {abordo.map(({ icono: Icono, titulo, texto }) => (
              <div className="beneficio" key={titulo}>
                <div className="icono"><Icono size={22} /></div>
                <div><h3 style={{ fontSize: 17 }}>{titulo}</h3><p className="suave mt-8" style={{ fontSize: 14.5 }}>{texto}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <span className="etiqueta-seccion">Nuestra flota</span>
          <h2 className="mt-8">16 buses en operación</h2>
          <div className="grid-4 mt-24">
            {flota.map((b) => (
              <div key={b.modelo} className="tarjeta relleno">
                <div className="kpi" style={{ padding: 0 }}><div className="icono"><BusFront size={20} /></div></div>
                <h3 className="mt-16" style={{ fontSize: 17 }}>{b.modelo}</h3>
                <p className="tenue">{b.tipo} · {b.asientos} asientos</p>
                <p className="suave mt-8" style={{ fontSize: 14 }}>{b.distribucion}</p>
                <p className="tenue mt-8">{b.rutas}</p>
              </div>
            ))}
          </div>

          <div className="tarjeta relleno mt-32 fila-entre" style={{ flexWrap: 'wrap', gap: 20 }}>
            <div className="fila" style={{ gap: 16 }}>
              <div className="beneficio"><div className="icono"><Luggage size={22} /></div></div>
              <div>
                <h3>Equipaje incluido</h3>
                <p className="suave">20 kg en bodega y 5 kg de mano por pasajero. El exceso se paga en el terminal.</p>
              </div>
            </div>
            <Link to="/ayuda" className="boton boton-secundario">Ver políticas de viaje</Link>
          </div>
        </div>
      </section>
    </>
  )
}
