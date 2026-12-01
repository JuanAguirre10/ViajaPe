import { BusFront, MapPin } from 'lucide-react'
import { capitalizar, fechaLarga, hora, soles } from '../formato'

export default function ResumenOrden({ orden, children }) {
  return (
    <aside className="resumen tarjeta relleno">
      <div className="fila-entre">
        <span className="etiqueta-seccion">Resumen de compra</span>
        <span className="chip chip-gris num">{orden.codigo}</span>
      </div>
      <h3 className="mt-8">{orden.origen} → {orden.destino}</h3>
      <p className="suave">{capitalizar(fechaLarga(orden.fechaSalida))}</p>
      <div className="col mt-16" style={{ gap: 10 }}>
        <div className="fila"><MapPin size={17} color="var(--navy)" /><span><strong className="num">{hora(orden.fechaSalida)}</strong> {orden.terminalOrigen}</span></div>
        <div className="fila"><MapPin size={17} color="var(--naranja)" /><span><strong className="num">{hora(orden.fechaLlegada)}</strong> {orden.terminalDestino}</span></div>
        <div className="fila tenue"><BusFront size={16} />Bus {orden.busPlaca}</div>
      </div>
      <div style={{ borderTop: '1px solid var(--borde)', margin: '16px 0' }} />
      <div className="col" style={{ gap: 8 }}>
        {orden.boletos.map((b) => (
          <div key={b.id} className="fila-entre">
            <span>Asiento {b.asiento} <span className="tenue">· Piso {b.piso} · {b.servicio}</span></span>
            <span className="num">{soles(b.precio)}</span>
          </div>
        ))}
      </div>
      <div className="fila-entre mt-16">
        <span className="suave">Total a pagar</span>
        <span className="precio-grande" style={{ fontSize: 28 }}>{soles(orden.total)}</span>
      </div>
      {children}
    </aside>
  )
}
