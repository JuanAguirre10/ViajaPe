import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CalendarPlus, Check, MessageCircle, Printer, Ticket } from 'lucide-react'
import Boleto from '../componentes/Boleto'
import { Cargando, Pasos, useTitulo } from '../componentes/Comunes'
import { useSesion } from '../contexto/Sesion'
import { api } from '../api'
import { capitalizar, fechaLarga, hora, soles } from '../formato'

function descargarCalendario(orden) {
  const f = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const contenido = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ViajaPe//ES', 'BEGIN:VEVENT',
    `UID:${orden.codigo}@viajape.pe`, `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(orden.fechaSalida)}`, `DTEND:${f(orden.fechaLlegada)}`,
    `SUMMARY:Viaje ${orden.origen} - ${orden.destino}`,
    `LOCATION:${orden.terminalOrigen}`,
    `DESCRIPTION:Orden ${orden.codigo}. Asientos ${orden.boletos.map((b) => b.asiento).join(', ')}. Llega 45 minutos antes.`,
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n')
  const enlace = document.createElement('a')
  enlace.href = URL.createObjectURL(new Blob([contenido], { type: 'text/calendar' }))
  enlace.download = `viaje-${orden.codigo}.ics`
  enlace.click()
}

export default function Confirmacion() {
  useTitulo('Compra confirmada')
  const { ordenId } = useParams()
  const { esPersonal } = useSesion()
  const [orden, setOrden] = useState(null)
  const [pago, setPago] = useState(null)

  useEffect(() => {
    api(`/api/ordenes/${ordenId}`).then(setOrden)
    try { setPago(JSON.parse(sessionStorage.getItem(`viajape.pago.${ordenId}`))) } catch { setPago(null) }
    api(`/api/pagos/orden/${ordenId}`).then((p) => setPago(p.find((x) => x.estado === 'Aprobado') || null)).catch(() => {})
  }, [ordenId])

  if (!orden) return <Cargando />

  const mensaje = encodeURIComponent(
    `Mi viaje ${orden.origen} - ${orden.destino}, ${capitalizar(fechaLarga(orden.fechaSalida))} a las ${hora(orden.fechaSalida)}. Asientos ${orden.boletos.map((b) => b.asiento).join(', ')}. Código ${orden.codigo}.`
  )

  return (
    <div className="contenedor mt-24" style={{ maxWidth: 920 }}>
      <div className="fila-entre no-imprimir" style={{ flexWrap: 'wrap' }}>
        <span />
        <Pasos actual={4} />
      </div>
      <div className="tarjeta relleno mt-24 no-imprimir" style={{ textAlign: 'center' }}>
        <div className="exito-icono"><Check size={36} /></div>
        <h2 className="mt-16">¡Listo, tu viaje está confirmado!</h2>
        <p className="suave mt-8">
          {orden.boletos.length} {orden.boletos.length === 1 ? 'boleto' : 'boletos'} para {orden.origen} → {orden.destino}.
          {orden.compradorCorreo && ` Enviamos una copia a ${orden.compradorCorreo}.`}
        </p>
        {pago && (
          <div className="fila mt-16" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            <span className="chip">{pago.tipoComprobante} {pago.numeroComprobante}</span>
            <span className="chip chip-gris">{pago.detalle}</span>
            <span className="chip chip-verde">{soles(pago.monto)}</span>
            <span className="chip chip-gris num">Operación {pago.numeroOperacion}</span>
          </div>
        )}
        <div className="fila mt-24" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="boton boton-secundario" onClick={() => window.print()}><Printer size={17} />Imprimir o guardar PDF</button>
          <a className="boton boton-secundario" href={`https://wa.me/?text=${mensaje}`} target="_blank" rel="noreferrer"><MessageCircle size={17} />Compartir por WhatsApp</a>
          <button className="boton boton-secundario" onClick={() => descargarCalendario(orden)}><CalendarPlus size={17} />Agregar al calendario</button>
          {esPersonal
            ? <Link className="boton boton-navy" to="/" style={{ color: '#fff' }}>Nueva venta</Link>
            : <Link className="boton boton-navy" to="/mis-viajes" style={{ color: '#fff' }}><Ticket size={17} />Mis viajes</Link>}
        </div>
      </div>
      <div className="col mt-24" style={{ gap: 20 }}>
        {orden.boletos.map((b) => <Boleto key={b.id} boleto={b} />)}
      </div>
      <div className="alerta alerta-info mt-24 no-imprimir">
        <span>Preséntate en el terminal 45 minutos antes con tu documento de identidad. Muestra el código QR al embarcar.</span>
      </div>
    </div>
  )
}
