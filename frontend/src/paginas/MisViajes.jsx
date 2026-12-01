import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Ban, Bus, CalendarClock } from 'lucide-react'
import Boleto from '../componentes/Boleto'
import { Alerta, Campo, Cargando, Modal, Toast, Vacio, useTitulo } from '../componentes/Comunes'
import { api } from '../api'

function cuentaRegresiva(fecha) {
  const ms = new Date(fecha) - new Date()
  if (ms <= 0) return null
  const horas = Math.floor(ms / 3600000)
  if (horas < 1) return `Sale en ${Math.ceil(ms / 60000)} min`
  if (horas < 48) return `Sale en ${horas} h`
  return `Sale en ${Math.floor(horas / 24)} días`
}

export default function MisViajes() {
  const [boletos, setBoletos] = useState(null)
  const [pestana, setPestana] = useState('proximos')
  const [anulando, setAnulando] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [mostrar, setMostrar] = useState(5)
  useTitulo('Mis viajes')

  const cargar = () => api('/api/boletos/mis-boletos').then(setBoletos).catch((e) => setError(e.message))
  useEffect(() => { cargar() }, [])

  const grupos = useMemo(() => {
    const ahora = new Date()
    const lista = boletos || []
    return {
      proximos: lista.filter((b) => b.estado === 'Pagado' && new Date(b.fechaSalida) > ahora),
      pasados: lista.filter((b) => b.estado === 'Pagado' && new Date(b.fechaSalida) <= ahora).reverse(),
      anulados: lista.filter((b) => b.estado === 'Anulado')
    }
  }, [boletos])

  const anular = async () => {
    setError('')
    try {
      await api(`/api/boletos/${anulando.id}/anular`, { metodo: 'PUT', cuerpo: { motivo } })
      setAnulando(null)
      setMotivo('')
      setAviso('Boleto anulado correctamente')
      cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  if (!boletos && !error) return <Cargando />
  const todos = grupos[pestana]
  const lista = todos.slice(0, mostrar)

  return (
    <div className="contenedor mt-32" style={{ maxWidth: 960 }}>
      <div className="fila-entre" style={{ flexWrap: 'wrap' }}>
        <div>
          <span className="etiqueta-seccion">Tu cuenta</span>
          <h2 className="mt-8">Mis viajes</h2>
        </div>
        <div className="pestanas" role="tablist">
          {[['proximos', 'Próximos'], ['pasados', 'Pasados'], ['anulados', 'Anulados']].map(([id, nombre]) => (
            <button key={id} className={pestana === id ? 'activa' : ''} onClick={() => { setPestana(id); setMostrar(5) }} role="tab" aria-selected={pestana === id}>
              {nombre} · {grupos[id].length}
            </button>
          ))}
        </div>
      </div>

      {error && !anulando && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}

      <div className="col mt-24" style={{ gap: 20 }}>
        {lista.length === 0 && (
          <div className="tarjeta-plana">
            <Vacio icono={Bus} titulo={pestana === 'proximos' ? 'Aún no tienes viajes programados' : 'No hay boletos en esta sección'} texto="Cuando compres un pasaje aparecerá aquí con su código QR.">
              <Link to="/" className="boton boton-primario">Buscar viajes</Link>
            </Vacio>
          </div>
        )}
        {lista.map((b) => (
          <div key={b.id}>
            {pestana === 'proximos' && (
              <div className="fila-entre" style={{ marginBottom: 10, flexWrap: 'wrap' }}>
                <span className="chip chip-naranja"><CalendarClock size={14} />{cuentaRegresiva(b.fechaSalida)}</span>
                <button className="boton boton-peligro boton-sm" onClick={() => { setAnulando(b); setError('') }}><Ban size={15} />Anular</button>
              </div>
            )}
            <Boleto boleto={b} />
          </div>
        ))}
        {todos.length > lista.length && (
          <div style={{ textAlign: 'center' }}>
            <p className="tenue">Mostrando {lista.length} de {todos.length} boletos</p>
            <button className="boton boton-secundario mt-8" onClick={() => setMostrar((m) => m + 5)}>Ver más boletos</button>
          </div>
        )}
      </div>

      {anulando && (
        <Modal titulo={`Anular boleto ${anulando.codigo}`} onCerrar={() => setAnulando(null)}
          pie={<>
            <button className="boton boton-secundario" onClick={() => setAnulando(null)}>Volver</button>
            <button className="boton boton-peligro" onClick={anular} disabled={motivo.trim().length < 5}>Anular boleto</button>
          </>}>
          <p className="suave">Asiento {anulando.asiento} · {anulando.origen} → {anulando.destino}. Puedes anular hasta 6 horas antes de la salida; el asiento quedará libre para otros pasajeros.</p>
          <div className="mt-16">
            <Campo etiqueta="Motivo">
              <textarea className="entrada" rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ejemplo: cambio de planes" />
            </Campo>
          </div>
          {error && <div className="mt-16"><Alerta tipo="error">{error}</Alerta></div>}
        </Modal>
      )}
      <Toast mensaje={aviso} onCerrar={() => setAviso('')} />
    </div>
  )
}
