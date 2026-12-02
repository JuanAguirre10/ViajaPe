import { useState } from 'react'
import { Armchair, Pencil, Plus, Power } from 'lucide-react'
import { api } from '../../api'
import { Alerta, Campo, Modal, Toast, useTitulo } from '../../componentes/Comunes'
import Paginacion, { usePaginacion } from '../../componentes/Paginacion'
import MapaAsientos from '../../componentes/MapaAsientos'
import { Confirmar, EstadoActivo, FormularioModal, useCrud } from './Crud'

const SERVICIOS = ['VIP 180°', 'Cama 160°', 'Semicama 140°']
const vacio = { placa: '', marca: '', modelo: '', pisos: 2, asientosPiso1: 12, asientosPiso2: 42, servicioPiso1: 'VIP 180°', servicioPiso2: 'Cama 160°' }

export default function BusesAdmin() {
  useTitulo('Buses')
  const { items: buses, error, setError, cargar } = useCrud('/api/buses', { todos: true })
  const pag = usePaginacion(buses, 10)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(vacio)
  const [errorForm, setErrorForm] = useState('')
  const [errores, setErrores] = useState({})
  const [distribucion, setDistribucion] = useState(null)
  const [desactivar, setDesactivar] = useState(null)
  const [aviso, setAviso] = useState('')

  const abrir = (b) => {
    setEditando(b || {})
    setForm(b ? { ...b, servicioPiso2: b.servicioPiso2 || 'Cama 160°' } : vacio)
    setErrorForm('')
    setErrores({})
  }

  const guardar = async () => {
    setErrorForm('')
    setErrores({})
    const dos = Number(form.pisos) === 2
    const cuerpo = {
      placa: form.placa.toUpperCase(), marca: form.marca, modelo: form.modelo, pisos: Number(form.pisos),
      asientosPiso1: Number(form.asientosPiso1) || 0, asientosPiso2: dos ? Number(form.asientosPiso2) || 0 : 0,
      servicioPiso1: form.servicioPiso1, servicioPiso2: dos ? form.servicioPiso2 : null
    }
    try {
      await api(editando.id ? `/api/buses/${editando.id}` : '/api/buses', { metodo: editando.id ? 'PUT' : 'POST', cuerpo })
      setEditando(null)
      setAviso(editando.id ? 'Bus actualizado' : 'Bus registrado')
      cargar()
    } catch (e) {
      setErrorForm(e.message)
      setErrores(e.errores)
    }
  }

  const confirmarDesactivar = async () => {
    try {
      await api(`/api/buses/${desactivar.id}`, { metodo: 'DELETE' })
      setAviso('Bus desactivado')
      cargar()
    } catch (e) {
      setError(e.message)
    }
    setDesactivar(null)
  }

  const cambiar = (c) => (e) => setForm({ ...form, [c]: e.target.value })

  return (
    <>
      <span className="etiqueta-seccion">Configuración</span>
      <div className="fila-entre mt-8" style={{ flexWrap: 'wrap' }}>
        <h2>Flota de buses</h2>
        <button className="boton boton-primario" onClick={() => abrir(null)}><Plus size={17} />Nuevo bus</button>
      </div>
      {error && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}

      <div className="tarjeta mt-24">
        {!buses ? <div className="esqueleto" style={{ height: 260, margin: 16 }} /> : (
          <>
          <div className="tabla-envoltura">
            <table className="tabla tabla-responsiva">
              <thead><tr><th>Placa</th><th>Modelo</th><th>Pisos</th><th>Piso 1</th><th>Piso 2</th><th>Total</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {pag.items.map((b) => (
                  <tr key={b.id}>
                    <td data-etiqueta="Placa" className="num"><strong>{b.placa}</strong></td>
                    <td data-etiqueta="Modelo">{b.marca}<div className="tenue">{b.modelo}</div></td>
                    <td data-etiqueta="Pisos">{b.pisos}</td>
                    <td data-etiqueta="Piso 1">{b.asientosPiso1}<div className="tenue">{b.servicioPiso1}</div></td>
                    <td data-etiqueta="Piso 2">{b.pisos === 2 ? <>{b.asientosPiso2}<div className="tenue">{b.servicioPiso2}</div></> : <span className="tenue">—</span>}</td>
                    <td data-etiqueta="Total" className="num"><strong>{b.totalAsientos}</strong></td>
                    <td data-etiqueta="Estado"><EstadoActivo activo={b.activo} /></td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div className="fila" style={{ gap: 6 }}>
                        <button className="boton boton-secundario boton-sm" onClick={() => setDistribucion(b)}><Armchair size={15} />Distribución</button>
                        <button className="boton boton-fantasma boton-sm boton-icono" aria-label="Editar" title="Editar" onClick={() => abrir(b)}><Pencil size={15} /></button>
                        {b.activo && <button className="boton boton-peligro boton-sm boton-icono" aria-label="Desactivar" title="Desactivar" onClick={() => setDesactivar(b)}><Power size={15} /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pag.pagina} totalPaginas={pag.totalPaginas} total={pag.total} tamano={pag.tamano} onPagina={pag.setPagina} onTamano={pag.setTamano} nombre="buses" />
          </>
        )}
      </div>

      {editando && (
        <FormularioModal titulo={editando.id ? `Editar bus ${editando.placa}` : 'Nuevo bus'} onCerrar={() => setEditando(null)} onGuardar={guardar} error={errorForm}>
          <div className="grid-3">
            <Campo etiqueta="Placa" error={errores.placa}>
              <input className="entrada num" placeholder="ABC-123" maxLength={7} value={form.placa} onChange={(e) => setForm({ ...form, placa: e.target.value.toUpperCase() })} />
            </Campo>
            <Campo etiqueta="Marca" error={errores.marca}><input className="entrada" value={form.marca} onChange={cambiar('marca')} /></Campo>
            <Campo etiqueta="Modelo" error={errores.modelo}><input className="entrada" value={form.modelo} onChange={cambiar('modelo')} /></Campo>
          </div>
          <Campo etiqueta="Pisos" error={errores.pisos}>
            <div className="pestanas" style={{ alignSelf: 'flex-start' }}>
              {[1, 2].map((p) => <button type="button" key={p} className={Number(form.pisos) === p ? 'activa' : ''} onClick={() => setForm({ ...form, pisos: p })}>{p === 1 ? 'Un piso' : 'Dos pisos'}</button>)}
            </div>
          </Campo>
          <div className="grid-2">
            <Campo etiqueta="Asientos piso 1" error={errores.asientosPiso1}><input type="number" className="entrada" value={form.asientosPiso1} onChange={cambiar('asientosPiso1')} /></Campo>
            <Campo etiqueta="Servicio piso 1" error={errores.servicioPiso1}>
              <select className="entrada" value={form.servicioPiso1} onChange={cambiar('servicioPiso1')}>{SERVICIOS.map((s) => <option key={s}>{s}</option>)}</select>
            </Campo>
            {Number(form.pisos) === 2 && (
              <>
                <Campo etiqueta="Asientos piso 2" error={errores.asientosPiso2}><input type="number" className="entrada" value={form.asientosPiso2} onChange={cambiar('asientosPiso2')} /></Campo>
                <Campo etiqueta="Servicio piso 2" error={errores.servicioPiso2}>
                  <select className="entrada" value={form.servicioPiso2} onChange={cambiar('servicioPiso2')}>{SERVICIOS.map((s) => <option key={s}>{s}</option>)}</select>
                </Campo>
              </>
            )}
          </div>
        </FormularioModal>
      )}

      {distribucion && (
        <Modal titulo={`Distribución · ${distribucion.placa}`} onCerrar={() => setDistribucion(null)} ancho={760}>
          <p className="suave" style={{ marginBottom: 16 }}>{distribucion.marca} {distribucion.modelo} · {distribucion.totalAsientos} asientos</p>
          <MapaAsientos viaje={{ bus: distribucion, precioPiso1: 0, precioPiso2: 0 }} ocupados={[]} seleccionados={[]} onAlternar={() => {}} />
        </Modal>
      )}

      {desactivar && (
        <Confirmar titulo="Desactivar bus" texto={`El bus ${desactivar.placa} ya no podrá asignarse a nuevos viajes.`}
          onCerrar={() => setDesactivar(null)} onConfirmar={confirmarDesactivar} />
      )}
      <Toast mensaje={aviso} onCerrar={() => setAviso('')} />
    </>
  )
}
