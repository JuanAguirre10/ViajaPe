import { QRCodeSVG } from 'qrcode.react'
import { capitalizar, fechaLarga, hora, soles } from '../formato'

export default function Boleto({ boleto }) {
  const anulado = boleto.estado === 'Anulado'
  return (
    <article className="boleto" style={anulado ? { opacity: .6 } : undefined}>
      <div className="boleto-cabecera">
        <div className="logo" style={{ color: '#fff', fontSize: 20 }}>
          <img src="/isotipo-blanco.svg" alt="" style={{ width: 30 }} />
          <div>Viaja<span>Pe</span></div>
        </div>
        <span className="num" style={{ letterSpacing: '.08em', fontWeight: 600 }}>{boleto.codigo}</span>
      </div>
      <div className="boleto-principal">
        <div className="fila-entre" style={{ flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div className="hora" style={{ fontSize: 30 }}>{hora(boleto.fechaSalida)}</div>
            <strong style={{ color: 'var(--navy)' }}>{boleto.origen}</strong>
            <div className="tenue">{boleto.terminalOrigen}</div>
          </div>
          <div style={{ flex: 1, minWidth: 80 }}><div className="trayecto" /></div>
          <div style={{ textAlign: 'right' }}>
            <div className="hora" style={{ fontSize: 30 }}>{hora(boleto.fechaLlegada)}</div>
            <strong style={{ color: 'var(--navy)' }}>{boleto.destino}</strong>
            <div className="tenue">{boleto.terminalDestino}</div>
          </div>
        </div>
        <div className="grid-3 mt-24" style={{ gap: 14 }}>
          <div className="boleto-dato"><small>Pasajero</small><strong>{boleto.pasajero}</strong></div>
          <div className="boleto-dato"><small>{boleto.tipoDocumento}</small><strong className="num">{boleto.numeroDocumento}</strong></div>
          <div className="boleto-dato"><small>Fecha</small><strong>{capitalizar(fechaLarga(boleto.fechaSalida))}</strong></div>
          <div className="boleto-dato"><small>Embarque</small><strong className="num">{hora(boleto.horaEmbarque)}</strong></div>
          <div className="boleto-dato"><small>Servicio</small><strong>{boleto.servicio}</strong></div>
          <div className="boleto-dato"><small>Bus</small><strong className="num">{boleto.busPlaca}</strong></div>
        </div>
        <div className="fila mt-16" style={{ flexWrap: 'wrap' }}>
          {anulado ? <span className="chip chip-rojo">Anulado</span>
            : boleto.embarcado ? <span className="chip chip-verde">Embarcado</span>
            : <span className="chip chip-verde">Pagado</span>}
          {boleto.esMenor && <span className="chip chip-ambar">Menor de edad</span>}
          <span className="tenue">Precio {soles(boleto.precio)} · Orden {boleto.ordenCodigo}</span>
        </div>
      </div>
      <div className="boleto-talon">
        <span className="tenue" style={{ fontWeight: 600, letterSpacing: '.06em' }}>ASIENTO</span>
        <div className="asiento-enorme">{boleto.asiento}</div>
        <span className="chip">Piso {boleto.piso}</span>
        <div style={{ background: '#fff', padding: 8, borderRadius: 10, border: '1px solid var(--borde)' }}>
          <QRCodeSVG value={boleto.codigo} size={104} fgColor="#0b3d5c" />
        </div>
      </div>
    </article>
  )
}
