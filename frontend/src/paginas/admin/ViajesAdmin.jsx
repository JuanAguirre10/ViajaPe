import { useEffect, useState } from 'react'
import { Ban, CalendarPlus, ClipboardList, Printer } from 'lucide-react'
import { useSesion } from '../../contexto/Sesion'
import { api } from '../../api'
import { Alerta, Campo, Modal, Toast, useTitulo } from '../../componentes/Comunes'
import SalidasTabla from './SalidasTabla'
import { fechaHora, fechaIso, hoyIso } from '../../formato'

const vacio = { rutaId: '', busId: '', fechaSalida: '', precioPiso1: '', precioPiso2: '' }

function Manifiesto({ viaje, onCerrar }) {
  const [boletos, setBoletos] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api(`/api/boletos/manifiesto/${viaje.id}`).then(setBoletos).catch((e) => setError(e.message))
  }, [viaje.id])
  const embarcados = boletos?.filter((b) => b.embarcado).length || 0
  return (
    <Modal titulo={`Manifiesto · ${viaje.origen.ciudad} → ${viaje.destino.ciudad}`} onCerrar={onCerrar} ancho={820}
      pie={<button className="boton boton-secundario" onClick={() => window.print()}><Printer size={16} />Imprimir</button>}>
      <p className="suave">{fechaHora(viaje.fechaSalida)} · Bus {viaje.bus.placa} · {boletos ? `${boletos.length} pasajeros, ${embarcados} embarcados` : 'Cargando…'}</p>
      <Alerta tipo="error">{error}</Alerta>
      {boletos && (
        <div className="tabla-envoltura mt-16">
          <table className="tabla">
            <thead><tr><th>Asiento</th><th>Piso</th><th>Pasajero</th><th>Documento</th><th>Boleto</th><th>Estado</th></tr></thead>
            <tbody>
              {boletos.length === 0 && <tr><td colSpan={6} className="suave">Todavía no hay pasajeros en este viaje.</td></tr>}
              {boletos.map((b) => (
                <tr key={b.id}>
                  <td className="num"><strong>{b.asiento}</strong></td>
                  <td>{b.piso}</td>
                  <td>{b.pasajero}{b.esMenor && <span className="chip chip-ambar" style={{ marginLeft: 6 }}>Menor</span>}</td>
                  <td className="num">{b.tipoDocumento} {b.numeroDocumento}</td>
                  <td className="num">{b.codigo}</td>
                  <td>{b.embarcado ? <span className="chip chip-verde">Embarcado</span> : <span className="chip chip-gris">Pendiente</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  )
}

function Programar({ onCerrar, onGuardado }) {
  const [rutas, setRutas] = useState([])
  const [buses, setBuses] = useState([])
  const [form, setForm] = useState(vacio)
  const [error, setError] = useState('')
  const [errores, setErrores] = useState({})
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    api('/api/rutas').then(setRutas).catch(() => {})
    api('/api/buses').then(setBuses).catch(() => {})
  }, [])

  const bus = buses.find((b) => b.id === Number(form.busId))
  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  const guardar = async () => {
    setGuardando(true)
    setError('')
    setErrores({})
    try {
      await api('/api/viajes', {
        metodo: 'POST',
        cuerpo: {
          rutaId: Number(form.rutaId) || 0,
          busId: Number(form.busId) || 0,
          fechaSalida: form.fechaSalida || null,
          precioPiso1: Number(form.precioPiso1) || 0,
          precioPiso2: bus?.pisos === 2 ? Number(form.precioPiso2) || 0 : 0
        }
      })
      onGuardado()
    } catch (e) {
      setError(e.message)
      setErrores(e.errores)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal titulo="Programar viaje" onCerrar={onCerrar}
      pie={<><button className="boton boton-secundario" onClick={onCerrar}>Cancelar</button><button className="boton boton-primario" onClick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : 'Programar'}</button></>}>
      <div className="col" style={{ gap: 14 }}>
        <Campo etiqueta="Ruta" error={errores.rutaId}>
          <select className="entrada" value={form.rutaId} onChange={cambiar('rutaId')}>
            <option value="">Selecciona una ruta</option>
            {rutas.map((r) => <option key={r.id} value={r.id}>{r.origen.ciudad} → {r.destino.ciudad} ({r.duracionTexto})</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Bus" error={errores.busId}>
          <select className="entrada" value={form.busId} onChange={cambiar('busId')}>
            <option value="">Selecciona un bus</option>
            {buses.map((b) => <option key={b.id} value={b.id}>{b.placa} · {b.marca} {b.modelo} · {b.totalAsientos} asientos</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Fecha y hora de salida" error={errores.fechaSalida}>
          <input type="datetime-local" className="entrada" value={form.fechaSalida} onChange={cambiar('fechaSalida')} />
        </Campo>
        <div className="grid-2">
          <Campo etiqueta={bus?.pisos === 2 ? `Precio piso 1 (${bus.servicioPiso1})` : 'Precio'} error={errores.precioPiso1}>
            <input type="number" min="0" step="5" className="entrada" value={form.precioPiso1} onChange={cambiar('precioPiso1')} />
          </Campo>
          {bus?.pisos === 2 && (
            <Campo etiqueta={`Precio piso 2 (${bus.servicioPiso2})`} error={errores.precioPiso2}>
              <input type="number" min="0" step="5" className="entrada" value={form.precioPiso2} onChange={cambiar('precioPiso2')} />
            </Campo>
          )}
        </div>
        <Alerta tipo="error">{error}</Alerta>
      </div>
    </Modal>
  )
}

export default function ViajesAdmin() {
  useTitulo('Viajes')
  const { esAdmin } = useSesion()
  const [desde, setDesde] = useState(hoyIso())
  const [hasta, setHasta] = useState(fechaIso(new Date(Date.now() + 2 * 86400000)))
  const [rutaId, setRutaId] = useState('')
  const [rutas, setRutas] = useState([])
  const [viajes, setViajes] = useState(null)
  const [error, setError] = useState('')
  const [manifiesto, setManifiesto] = useState(null)
  const [cancelar, setCancelar] = useState(null)
  const [programando, setProgramando] = useState(false)
  const [aviso, setAviso] = useState('')

  const cargar = () => {
    setViajes(null)
    api('/api/viajes', { consulta: { desde, hasta, rutaId } }).then(setViajes).catch((e) => { setError(e.message); setViajes([]) })
  }

  useEffect(() => { api('/api/rutas').then(setRutas).catch(() => {}) }, [])
  useEffect(() => { cargar() }, [desde, hasta, rutaId])

  const confirmarCancelacion = async () => {
    try {
      await api(`/api/viajes/${cancelar.id}`, { metodo: 'DELETE' })
      setCancelar(null)
      setAviso('Viaje cancelado')
      cargar()
    } catch (e) {
      setError(e.message)
      setCancelar(null)
    }
  }

  return (
    <>
      <div className="fila-entre" style={{ flexWrap: 'wrap' }}>
        <div>
          <span className="etiqueta-seccion">Operación</span>
          <h2 className="mt-8">Viajes programados</h2>
        </div>
        {esAdmin && <button className="boton boton-primario" onClick={() => setProgramando(true)}><CalendarPlus size={17} />Programar viaje</button>}
      </div>

      <div className="tarjeta-plana relleno-sm mt-24 fila" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div className="campo"><label>Desde</label><input type="date" className="entrada" value={desde} onChange={(e) => setDesde(e.target.value)} /></div>
        <div className="campo"><label>Hasta</label><input type="date" className="entrada" value={hasta} min={desde} onChange={(e) => setHasta(e.target.value)} /></div>
        <div className="campo" style={{ minWidth: 240 }}>
          <label>Ruta</label>
          <select className="entrada" value={rutaId} onChange={(e) => setRutaId(e.target.value)}>
            <option value="">Todas las rutas</option>
            {rutas.map((r) => <option key={r.id} value={r.id}>{r.origen.ciudad} → {r.destino.ciudad}</option>)}
          </select>
        </div>
        <span className="tenue" style={{ alignSelf: 'end', paddingBottom: 12 }}>{viajes ? `${viajes.length} viajes` : 'Cargando…'}</span>
      </div>

      {error && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}

      <div className="tarjeta mt-16">
        {viajes ? (
          <SalidasTabla paginar viajes={viajes} acciones={(v) => (
            <div className="fila" style={{ gap: 6 }}>
              <button className="boton boton-secundario boton-sm" onClick={() => setManifiesto(v)}><ClipboardList size={15} />Manifiesto</button>
              {esAdmin && v.estado !== 'Cancelado' && new Date(v.fechaSalida) > new Date() && (
                <button className="boton boton-peligro boton-sm boton-icono" title="Cancelar viaje" aria-label="Cancelar viaje" onClick={() => setCancelar(v)}><Ban size={15} /></button>
              )}
            </div>
          )} />
        ) : <div className="esqueleto" style={{ height: 260, margin: 16 }} />}
      </div>

      {manifiesto && <Manifiesto viaje={manifiesto} onCerrar={() => setManifiesto(null)} />}
      {programando && <Programar onCerrar={() => setProgramando(false)} onGuardado={() => { setProgramando(false); setAviso('Viaje programado'); cargar() }} />}
      {cancelar && (
        <Modal titulo="Cancelar viaje" onCerrar={() => setCancelar(null)}
          pie={<><button className="boton boton-secundario" onClick={() => setCancelar(null)}>Volver</button><button className="boton boton-peligro" onClick={confirmarCancelacion}>Cancelar viaje</button></>}>
          <p>¿Cancelar la salida {cancelar.origen.ciudad} → {cancelar.destino.ciudad} del {fechaHora(cancelar.fechaSalida)}? Ya no aparecerá en las búsquedas.</p>
        </Modal>
      )}
      <Toast mensaje={aviso} onCerrar={() => setAviso('')} />
    </>
  )
}
