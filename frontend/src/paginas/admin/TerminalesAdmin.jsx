import { useState } from 'react'
import { ExternalLink, Pencil, Plus, Power } from 'lucide-react'
import { api } from '../../api'
import { Alerta, Campo, Toast, useTitulo } from '../../componentes/Comunes'
import Paginacion, { usePaginacion } from '../../componentes/Paginacion'
import { Confirmar, EstadoActivo, FormularioModal, useCrud } from './Crud'

const vacio = { nombre: '', ciudad: '', departamento: '', direccion: '', latitud: '', longitud: '' }

export default function TerminalesAdmin() {
  useTitulo('Terminales')
  const { items: terminales, error, setError, cargar } = useCrud('/api/terminales', { todos: true })
  const pag = usePaginacion(terminales, 10)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(vacio)
  const [errorForm, setErrorForm] = useState('')
  const [errores, setErrores] = useState({})
  const [desactivar, setDesactivar] = useState(null)
  const [aviso, setAviso] = useState('')

  const abrir = (t) => {
    setEditando(t || {})
    setForm(t ? { ...t } : vacio)
    setErrorForm('')
    setErrores({})
  }

  const guardar = async () => {
    setErrorForm('')
    setErrores({})
    const cuerpo = { nombre: form.nombre, ciudad: form.ciudad, departamento: form.departamento, direccion: form.direccion, latitud: Number(form.latitud) || 0, longitud: Number(form.longitud) || 0 }
    try {
      await api(editando.id ? `/api/terminales/${editando.id}` : '/api/terminales', { metodo: editando.id ? 'PUT' : 'POST', cuerpo })
      setEditando(null)
      setAviso(editando.id ? 'Terminal actualizado' : 'Terminal registrado')
      cargar()
    } catch (e) {
      setErrorForm(e.message)
      setErrores(e.errores)
    }
  }

  const confirmarDesactivar = async () => {
    try {
      await api(`/api/terminales/${desactivar.id}`, { metodo: 'DELETE' })
      setAviso('Terminal desactivado')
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
        <h2>Terminales</h2>
        <button className="boton boton-primario" onClick={() => abrir(null)}><Plus size={17} />Nuevo terminal</button>
      </div>
      {error && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}

      <div className="tarjeta mt-24">
        {!terminales ? <div className="esqueleto" style={{ height: 260, margin: 16 }} /> : (
          <>
          <div className="tabla-envoltura">
            <table className="tabla tabla-responsiva">
              <thead><tr><th>Terminal</th><th>Ciudad</th><th>Dirección</th><th>Coordenadas</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {pag.items.map((t) => (
                  <tr key={t.id}>
                    <td data-etiqueta="Terminal"><strong>{t.nombre}</strong></td>
                    <td data-etiqueta="Ciudad">{t.ciudad}<div className="tenue">{t.departamento}</div></td>
                    <td data-etiqueta="Dirección">{t.direccion}</td>
                    <td data-etiqueta="Coordenadas">
                      <a className="fila num" style={{ gap: 4, fontSize: 13 }} href={`https://www.openstreetmap.org/?mlat=${t.latitud}&mlon=${t.longitud}#map=16/${t.latitud}/${t.longitud}`} target="_blank" rel="noreferrer">
                        {Number(t.latitud).toFixed(4)}, {Number(t.longitud).toFixed(4)}<ExternalLink size={13} />
                      </a>
                    </td>
                    <td data-etiqueta="Estado"><EstadoActivo activo={t.activo} /></td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div className="fila" style={{ gap: 6 }}>
                        <button className="boton boton-fantasma boton-sm boton-icono" aria-label="Editar" title="Editar" onClick={() => abrir(t)}><Pencil size={15} /></button>
                        {t.activo && <button className="boton boton-peligro boton-sm boton-icono" aria-label="Desactivar" title="Desactivar" onClick={() => setDesactivar(t)}><Power size={15} /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pag.pagina} totalPaginas={pag.totalPaginas} total={pag.total} tamano={pag.tamano} onPagina={pag.setPagina} onTamano={pag.setTamano} nombre="terminales" />
          </>
        )}
      </div>

      {editando && (
        <FormularioModal titulo={editando.id ? 'Editar terminal' : 'Nuevo terminal'} onCerrar={() => setEditando(null)} onGuardar={guardar} error={errorForm}>
          <Campo etiqueta="Nombre" error={errores.nombre}><input className="entrada" value={form.nombre} onChange={cambiar('nombre')} /></Campo>
          <div className="grid-2">
            <Campo etiqueta="Ciudad" error={errores.ciudad}><input className="entrada" value={form.ciudad} onChange={cambiar('ciudad')} /></Campo>
            <Campo etiqueta="Departamento" error={errores.departamento}><input className="entrada" value={form.departamento} onChange={cambiar('departamento')} /></Campo>
          </div>
          <Campo etiqueta="Dirección" error={errores.direccion}><input className="entrada" value={form.direccion} onChange={cambiar('direccion')} /></Campo>
          <div className="grid-2">
            <Campo etiqueta="Latitud" error={errores.latitud}><input type="number" step="0.000001" className="entrada" value={form.latitud} onChange={cambiar('latitud')} /></Campo>
            <Campo etiqueta="Longitud" error={errores.longitud}><input type="number" step="0.000001" className="entrada" value={form.longitud} onChange={cambiar('longitud')} /></Campo>
          </div>
        </FormularioModal>
      )}

      {desactivar && (
        <Confirmar titulo="Desactivar terminal" texto={`${desactivar.nombre} dejará de estar disponible para nuevas rutas.`}
          onCerrar={() => setDesactivar(null)} onConfirmar={confirmarDesactivar} />
      )}
      <Toast mensaje={aviso} onCerrar={() => setAviso('')} />
    </>
  )
}
