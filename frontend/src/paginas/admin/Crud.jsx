import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api'
import { Alerta, Modal } from '../../componentes/Comunes'

export function useCrud(ruta, consulta) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const clave = JSON.stringify(consulta || {})

  const cargar = useCallback(() => {
    setError('')
    return api(ruta, { consulta: JSON.parse(clave) }).then(setItems).catch((e) => { setError(e.message); setItems([]) })
  }, [ruta, clave])

  useEffect(() => { cargar() }, [cargar])

  return { items, error, setError, cargar }
}

export function FormularioModal({ titulo, onCerrar, onGuardar, children, error }) {
  const [guardando, setGuardando] = useState(false)
  const guardar = async () => {
    setGuardando(true)
    try { await onGuardar() } finally { setGuardando(false) }
  }
  return (
    <Modal titulo={titulo} onCerrar={onCerrar}
      pie={<><button className="boton boton-secundario" onClick={onCerrar}>Cancelar</button><button className="boton boton-primario" onClick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button></>}>
      <form className="col" style={{ gap: 14 }} onSubmit={(e) => { e.preventDefault(); guardar() }}>
        {children}
        <Alerta tipo="error">{error}</Alerta>
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}

export function Confirmar({ titulo, texto, accion = 'Desactivar', onCerrar, onConfirmar }) {
  return (
    <Modal titulo={titulo} onCerrar={onCerrar}
      pie={<><button className="boton boton-secundario" onClick={onCerrar}>Volver</button><button className="boton boton-peligro" onClick={onConfirmar}>{accion}</button></>}>
      <p>{texto}</p>
    </Modal>
  )
}

export function EstadoActivo({ activo }) {
  return activo ? <span className="chip chip-verde">Activo</span> : <span className="chip chip-gris">Inactivo</span>
}
