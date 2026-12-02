import { useEffect, useState } from 'react'
import { Map as IconoMapa, Pencil, Plus, Power } from 'lucide-react'
import { api } from '../../api'
import { Alerta, Campo, Modal, Toast, useTitulo } from '../../componentes/Comunes'
import Paginacion, { usePaginacion } from '../../componentes/Paginacion'
import MapaRuta from '../../componentes/MapaRuta'
import { Confirmar, EstadoActivo, FormularioModal, useCrud } from './Crud'
import { solesCorto } from '../../formato'

const vacio = { origenId: '', destinoId: '', distanciaKm: '', duracionMinutos: '' }

export default function RutasAdmin() {
  useTitulo('Rutas')
  const { items: rutas, error, setError, cargar } = useCrud('/api/rutas', { todos: true })
  const [terminales, setTerminales] = useState([])
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(vacio)
  const [errorForm, setErrorForm] = useState('')
  const [errores, setErrores] = useState({})
  const [mapa, setMapa] = useState(null)
  const [desactivar, setDesactivar] = useState(null)
  const [aviso, setAviso] = useState('')
  const [filtro, setFiltro] = useState('')

  useEffect(() => { api('/api/terminales').then(setTerminales).catch(() => {}) }, [])

  const abrir = (r) => {
    setEditando(r || {})
    setForm(r ? { origenId: r.origen.id, destinoId: r.destino.id, distanciaKm: r.distanciaKm, duracionMinutos: r.duracionMinutos } : vacio)
    setErrorForm('')
    setErrores({})
  }

  const guardar = async () => {
    setErrorForm('')
    setErrores({})
    const cuerpo = { origenId: Number(form.origenId) || 0, destinoId: Number(form.destinoId) || 0, distanciaKm: Number(form.distanciaKm) || 0, duracionMinutos: Number(form.duracionMinutos) || 0 }
    try {
      await api(editando.id ? `/api/rutas/${editando.id}` : '/api/rutas', { metodo: editando.id ? 'PUT' : 'POST', cuerpo })
      setEditando(null)
      setAviso(editando.id ? 'Ruta actualizada' : 'Ruta creada')
      cargar()
    } catch (e) {
      setErrorForm(e.message)
      setErrores(e.errores)
    }
  }

  const confirmarDesactivar = async () => {
    try {
      await api(`/api/rutas/${desactivar.id}`, { metodo: 'DELETE' })
      setAviso('Ruta desactivada')
      cargar()
    } catch (e) {
      setError(e.message)
    }
    setDesactivar(null)
  }

  const cambiar = (c) => (e) => setForm({ ...form, [c]: e.target.value })
  const visibles = (rutas || []).filter((r) => !filtro || `${r.origen.ciudad} ${r.destino.ciudad}`.toLowerCase().includes(filtro.toLowerCase()))
  const pag = usePaginacion(visibles, 10, [filtro])

  return (
    <>
      <span className="etiqueta-seccion">Configuración</span>
      <div className="fila-entre mt-8" style={{ flexWrap: 'wrap' }}>
        <h2>Rutas</h2>
        <div className="fila">
          <input className="entrada" style={{ width: 220, height: 40 }} placeholder="Buscar ciudad" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
          <button className="boton boton-primario" onClick={() => abrir(null)}><Plus size={17} />Nueva ruta</button>
        </div>
      </div>
      {error && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}

      <div className="tarjeta mt-24">
        {!rutas ? <div className="esqueleto" style={{ height: 260, margin: 16 }} /> : (
          <>
          <div className="tabla-envoltura">
            <table className="tabla tabla-responsiva">
              <thead><tr><th>Origen</th><th>Destino</th><th>Distancia</th><th>Duración</th><th>Desde</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {pag.items.map((r) => (
                  <tr key={r.id}>
                    <td data-etiqueta="Origen"><strong>{r.origen.ciudad}</strong><div className="tenue">{r.origen.nombre}</div></td>
                    <td data-etiqueta="Destino"><strong>{r.destino.ciudad}</strong><div className="tenue">{r.destino.nombre}</div></td>
                    <td data-etiqueta="Distancia" className="num">{r.distanciaKm} km</td>
                    <td data-etiqueta="Duración">{r.duracionTexto}</td>
                    <td data-etiqueta="Desde" className="num">{r.precioDesde ? solesCorto(r.precioDesde) : <span className="tenue">Sin salidas</span>}</td>
                    <td data-etiqueta="Estado"><EstadoActivo activo={r.activo} /></td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div className="fila" style={{ gap: 6 }}>
                        <button className="boton boton-secundario boton-sm" onClick={() => setMapa(r)}><IconoMapa size={15} />Mapa</button>
                        <button className="boton boton-fantasma boton-sm boton-icono" aria-label="Editar" title="Editar" onClick={() => abrir(r)}><Pencil size={15} /></button>
                        {r.activo && <button className="boton boton-peligro boton-sm boton-icono" aria-label="Desactivar" title="Desactivar" onClick={() => setDesactivar(r)}><Power size={15} /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pag.pagina} totalPaginas={pag.totalPaginas} total={pag.total} tamano={pag.tamano} onPagina={pag.setPagina} onTamano={pag.setTamano} nombre="rutas" />
          </>
        )}
      </div>

      {editando && (
        <FormularioModal titulo={editando.id ? 'Editar ruta' : 'Nueva ruta'} onCerrar={() => setEditando(null)} onGuardar={guardar} error={errorForm}>
          <div className="grid-2">
            <Campo etiqueta="Terminal de origen" error={errores.origenId}>
              <select className="entrada" value={form.origenId} onChange={cambiar('origenId')}>
                <option value="">Selecciona</option>
                {terminales.map((t) => <option key={t.id} value={t.id}>{t.ciudad} · {t.nombre}</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Terminal de destino" error={errores.destinoId}>
              <select className="entrada" value={form.destinoId} onChange={cambiar('destinoId')}>
                <option value="">Selecciona</option>
                {terminales.map((t) => <option key={t.id} value={t.id}>{t.ciudad} · {t.nombre}</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Distancia (km)" error={errores.distanciaKm}>
              <input type="number" className="entrada" value={form.distanciaKm} onChange={cambiar('distanciaKm')} />
            </Campo>
            <Campo etiqueta="Duración (minutos)" error={errores.duracionMinutos} ayuda={form.duracionMinutos ? `${Math.floor(form.duracionMinutos / 60)} h ${form.duracionMinutos % 60} min` : null}>
              <input type="number" className="entrada" value={form.duracionMinutos} onChange={cambiar('duracionMinutos')} />
            </Campo>
          </div>
        </FormularioModal>
      )}

      {mapa && (
        <Modal titulo={`${mapa.origen.ciudad} → ${mapa.destino.ciudad}`} onCerrar={() => setMapa(null)} ancho={760}>
          <p className="suave">{mapa.distanciaKm} km · {mapa.duracionTexto} · {mapa.origen.nombre} → {mapa.destino.nombre}</p>
          <div className="mt-16"><MapaRuta rutaId={mapa.id} alto={420} /></div>
        </Modal>
      )}

      {desactivar && (
        <Confirmar titulo="Desactivar ruta" texto={`La ruta ${desactivar.origen.ciudad} → ${desactivar.destino.ciudad} dejará de mostrarse en las búsquedas.`}
          onCerrar={() => setDesactivar(null)} onConfirmar={confirmarDesactivar} />
      )}
      <Toast mensaje={aviso} onCerrar={() => setAviso('')} />
    </>
  )
}
