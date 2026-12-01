import { useEffect, useState } from 'react'
import { Pencil, Power, UserPlus } from 'lucide-react'
import { api } from '../../api'
import { useSesion } from '../../contexto/Sesion'
import { Alerta, Campo, Toast, useTitulo } from '../../componentes/Comunes'
import Paginacion, { usePaginacion } from '../../componentes/Paginacion'
import { Confirmar, EstadoActivo, FormularioModal, useCrud } from './Crud'
import { fechaCorta } from '../../formato'

const ROLES = ['Admin', 'Vendedor', 'Cliente']
const chipRol = { Admin: 'chip-naranja', Vendedor: '', Cliente: 'chip-gris' }
const vacio = { nombres: '', apellidos: '', dni: '', correo: '', telefono: '', clave: '', rol: 'Vendedor', activo: true }

export default function UsuariosAdmin() {
  useTitulo('Usuarios')
  const { usuario: actual } = useSesion()
  const [rol, setRol] = useState('')
  const [buscar, setBuscar] = useState('')
  const [termino, setTermino] = useState('')
  const { items: usuarios, error, setError, cargar } = useCrud('/api/usuarios', { rol, buscar: termino })
  const pag = usePaginacion(usuarios, 10, [rol, termino])
  const [resumen, setResumen] = useState({})
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(vacio)
  const [errorForm, setErrorForm] = useState('')
  const [errores, setErrores] = useState({})
  const [desactivar, setDesactivar] = useState(null)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    const t = setTimeout(() => setTermino(buscar.trim()), 300)
    return () => clearTimeout(t)
  }, [buscar])

  useEffect(() => { api('/api/usuarios/resumen').then(setResumen).catch(() => {}) }, [usuarios])

  const abrir = (u) => {
    setEditando(u || {})
    setForm(u ? { ...vacio, ...u, telefono: u.telefono || '' } : vacio)
    setErrorForm('')
    setErrores({})
  }

  const guardar = async () => {
    setErrorForm('')
    setErrores({})
    const telefono = form.telefono || null
    try {
      if (editando.id) {
        await api(`/api/usuarios/${editando.id}`, { metodo: 'PUT', cuerpo: { nombres: form.nombres, apellidos: form.apellidos, telefono, rol: form.rol, activo: form.activo } })
      } else {
        await api('/api/usuarios', { metodo: 'POST', cuerpo: { nombres: form.nombres, apellidos: form.apellidos, dni: form.dni, correo: form.correo, telefono, clave: form.clave, rol: form.rol } })
      }
      setEditando(null)
      setAviso(editando.id ? 'Usuario actualizado' : 'Usuario creado')
      cargar()
    } catch (e) {
      setErrorForm(e.message)
      setErrores(e.errores)
    }
  }

  const confirmarDesactivar = async () => {
    try {
      await api(`/api/usuarios/${desactivar.id}`, { metodo: 'DELETE' })
      setAviso('Usuario desactivado')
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
        <h2>Usuarios</h2>
        <button className="boton boton-primario" onClick={() => abrir(null)}><UserPlus size={17} />Nuevo usuario</button>
      </div>

      <div className="grid-3 mt-24">
        {ROLES.map((r) => (
          <button key={r} className={`tarjeta kpi`} style={{ textAlign: 'left', cursor: 'pointer', border: rol === r ? '2px solid var(--navy)' : undefined }} onClick={() => setRol(rol === r ? '' : r)}>
            <span className="tenue" style={{ fontWeight: 600 }}>{r === 'Admin' ? 'Administradores' : r === 'Vendedor' ? 'Vendedores' : 'Clientes'}</span>
            <div className="valor mt-8">{resumen[r] ?? 0}</div>
            <span className="tenue">activos</span>
          </button>
        ))}
      </div>

      <div className="tarjeta-plana relleno-sm mt-16 fila" style={{ flexWrap: 'wrap' }}>
        <input className="entrada" style={{ maxWidth: 320, height: 40 }} placeholder="Buscar por nombre, correo o DNI" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        <div className="pestanas">
          <button className={rol === '' ? 'activa' : ''} onClick={() => setRol('')}>Todos</button>
          {ROLES.map((r) => <button key={r} className={rol === r ? 'activa' : ''} onClick={() => setRol(r)}>{r}</button>)}
        </div>
      </div>

      {error && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}

      <div className="tarjeta mt-16">
        {!usuarios ? <div className="esqueleto" style={{ height: 240, margin: 16 }} /> : (
          <>
          <div className="tabla-envoltura">
            <table className="tabla tabla-responsiva">
              <thead><tr><th>Usuario</th><th>DNI</th><th>Celular</th><th>Rol</th><th>Registro</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {usuarios.length === 0 && <tr><td colSpan={7} className="suave">No se encontraron usuarios.</td></tr>}
                {pag.items.map((u) => (
                  <tr key={u.id}>
                    <td data-etiqueta="Usuario"><strong>{u.nombreCompleto}</strong><div className="tenue">{u.correo}</div></td>
                    <td data-etiqueta="DNI" className="num">{u.dni}</td>
                    <td data-etiqueta="Celular" className="num">{u.telefono || <span className="tenue">—</span>}</td>
                    <td data-etiqueta="Rol"><span className={`chip ${chipRol[u.rol]}`}>{u.rol}</span></td>
                    <td data-etiqueta="Registro" className="tenue">{fechaCorta(u.fechaRegistro)}</td>
                    <td data-etiqueta="Estado"><EstadoActivo activo={u.activo} /></td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div className="fila" style={{ gap: 6 }}>
                        <button className="boton boton-fantasma boton-sm boton-icono" aria-label="Editar" title="Editar" onClick={() => abrir(u)}><Pencil size={15} /></button>
                        {u.activo && u.id !== actual?.id && <button className="boton boton-peligro boton-sm boton-icono" aria-label="Desactivar" title="Desactivar" onClick={() => setDesactivar(u)}><Power size={15} /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pag.pagina} totalPaginas={pag.totalPaginas} total={pag.total} tamano={pag.tamano} onPagina={pag.setPagina} onTamano={pag.setTamano} nombre="usuarios" />
          </>
        )}
      </div>

      {editando && (
        <FormularioModal titulo={editando.id ? `Editar a ${editando.nombres}` : 'Nuevo usuario'} onCerrar={() => setEditando(null)} onGuardar={guardar} error={errorForm}>
          <div className="grid-2">
            <Campo etiqueta="Nombres" error={errores.nombres}><input className="entrada" value={form.nombres} onChange={cambiar('nombres')} /></Campo>
            <Campo etiqueta="Apellidos" error={errores.apellidos}><input className="entrada" value={form.apellidos} onChange={cambiar('apellidos')} /></Campo>
            {!editando.id && (
              <>
                <Campo etiqueta="DNI" error={errores.dni}><input className="entrada num" maxLength={8} inputMode="numeric" value={form.dni} onChange={(e) => setForm({ ...form, dni: e.target.value.replace(/\D/g, '') })} /></Campo>
                <Campo etiqueta="Correo" error={errores.correo}><input type="email" className="entrada" value={form.correo} onChange={cambiar('correo')} /></Campo>
              </>
            )}
            <Campo etiqueta="Celular" error={errores.telefono}><input className="entrada num" maxLength={9} inputMode="numeric" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value.replace(/\D/g, '') })} /></Campo>
            <Campo etiqueta="Rol" error={errores.rol}>
              <select className="entrada" value={form.rol} onChange={cambiar('rol')}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
            </Campo>
            {!editando.id && (
              <Campo etiqueta="Contraseña inicial" error={errores.clave} ayuda="Mínimo 8 caracteres.">
                <input type="password" className="entrada" value={form.clave} onChange={cambiar('clave')} autoComplete="new-password" />
              </Campo>
            )}
            {editando.id && (
              <Campo etiqueta="Estado">
                <select className="entrada" value={form.activo ? '1' : '0'} onChange={(e) => setForm({ ...form, activo: e.target.value === '1' })}>
                  <option value="1">Activo</option>
                  <option value="0">Inactivo</option>
                </select>
              </Campo>
            )}
          </div>
        </FormularioModal>
      )}

      {desactivar && (
        <Confirmar titulo="Desactivar usuario" texto={`${desactivar.nombreCompleto} ya no podrá ingresar al sistema.`}
          onCerrar={() => setDesactivar(null)} onConfirmar={confirmarDesactivar} />
      )}
      <Toast mensaje={aviso} onCerrar={() => setAviso('')} />
    </>
  )
}
