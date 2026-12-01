import { useState } from 'react'
import { Ban, CheckCircle2, ScanLine, Search } from 'lucide-react'
import { api } from '../../api'
import { Alerta, Campo, Modal, Toast, useTitulo } from '../../componentes/Comunes'
import Boleto from '../../componentes/Boleto'

export default function Embarque() {
  useTitulo('Embarque')
  const [codigo, setCodigo] = useState('')
  const [boleto, setBoleto] = useState(null)
  const [error, setError] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [anulando, setAnulando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [aviso, setAviso] = useState('')

  const buscar = async (e) => {
    e?.preventDefault()
    const valor = codigo.trim().toUpperCase()
    if (!valor) return
    setBuscando(true)
    setError('')
    setBoleto(null)
    try {
      setBoleto(await api(`/api/boletos/${encodeURIComponent(valor)}`))
    } catch (err) {
      setError(err.message)
    } finally {
      setBuscando(false)
    }
  }

  const embarcar = async () => {
    setError('')
    try {
      setBoleto(await api(`/api/boletos/${boleto.codigo}/embarque`, { metodo: 'PUT' }))
      setAviso(`Embarque registrado: asiento ${boleto.asiento}`)
    } catch (err) {
      setError(err.message)
    }
  }

  const anular = async () => {
    setError('')
    try {
      setBoleto(await api(`/api/boletos/${boleto.id}/anular`, { metodo: 'PUT', cuerpo: { motivo } }))
      setAnulando(false)
      setMotivo('')
      setAviso('Boleto anulado')
    } catch (err) {
      setError(err.message)
      setAnulando(false)
    }
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <span className="etiqueta-seccion">Operación</span>
      <h2 className="mt-8">Control de embarque</h2>
      <p className="suave mt-8">Escanea el QR del boleto o escribe su código para validar al pasajero antes de subir al bus.</p>

      <form className="tarjeta relleno mt-24 fila" style={{ alignItems: 'end', flexWrap: 'wrap' }} onSubmit={buscar}>
        <div className="campo" style={{ flex: 1, minWidth: 220 }}>
          <label>Código del boleto</label>
          <div className="con-icono">
            <ScanLine size={18} />
            <input className="entrada num" placeholder="VJP-XXXXXX" value={codigo} autoFocus
              onChange={(e) => setCodigo(e.target.value.toUpperCase())} style={{ letterSpacing: '.06em' }} />
          </div>
        </div>
        <button className="boton boton-navy" disabled={buscando || !codigo.trim()}><Search size={17} />{buscando ? 'Buscando…' : 'Validar'}</button>
      </form>

      {error && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}

      {boleto && (
        <div className="mt-24">
          <div className="fila-entre" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
            {boleto.estado === 'Pagado' && !boleto.embarcado && <Alerta tipo="ok">Boleto válido. Verifica el documento del pasajero.</Alerta>}
            {boleto.embarcado && <Alerta tipo="info">Este pasajero ya embarcó.</Alerta>}
            {boleto.estado === 'Anulado' && <Alerta tipo="error">Boleto anulado{boleto.motivoAnulacion ? `: ${boleto.motivoAnulacion}` : ''}.</Alerta>}
            <div className="fila">
              {boleto.estado === 'Pagado' && !boleto.embarcado && (
                <>
                  <button className="boton boton-peligro" onClick={() => setAnulando(true)}><Ban size={16} />Anular</button>
                  <button className="boton boton-primario" onClick={embarcar}><CheckCircle2 size={17} />Registrar embarque</button>
                </>
              )}
            </div>
          </div>
          <Boleto boleto={boleto} />
        </div>
      )}

      {anulando && (
        <Modal titulo={`Anular boleto ${boleto.codigo}`} onCerrar={() => setAnulando(false)}
          pie={<><button className="boton boton-secundario" onClick={() => setAnulando(false)}>Volver</button><button className="boton boton-peligro" disabled={motivo.trim().length < 5} onClick={anular}>Anular boleto</button></>}>
          <p className="suave">El asiento {boleto.asiento} quedará libre para la venta.</p>
          <div className="mt-16">
            <Campo etiqueta="Motivo">
              <textarea className="entrada" rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ejemplo: el pasajero solicitó la anulación en counter" />
            </Campo>
          </div>
        </Modal>
      )}
      <Toast mensaje={aviso} onCerrar={() => setAviso('')} />
    </div>
  )
}
