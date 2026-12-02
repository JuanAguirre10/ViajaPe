import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import '../paginacion.css'

export function usePaginacion(lista, tamanoInicial = 10, reinicio = []) {
  const [pagina, setPagina] = useState(1)
  const [tamano, setTamano] = useState(tamanoInicial)
  const total = lista?.length || 0
  const totalPaginas = Math.max(1, Math.ceil(total / tamano))

  useEffect(() => { setPagina(1) }, [tamano, ...reinicio])
  useEffect(() => { if (pagina > totalPaginas) setPagina(totalPaginas) }, [pagina, totalPaginas])

  const items = useMemo(() => (lista || []).slice((pagina - 1) * tamano, pagina * tamano), [lista, pagina, tamano])
  return { items, pagina, setPagina, tamano, setTamano, total, totalPaginas }
}

function paginasVisibles(actual, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const paginas = new Set([1, total, actual, actual - 1, actual + 1])
  if (actual <= 3) [2, 3, 4].forEach((p) => paginas.add(p))
  if (actual >= total - 2) [total - 1, total - 2, total - 3].forEach((p) => paginas.add(p))
  const ordenadas = [...paginas].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const resultado = []
  ordenadas.forEach((p, i) => {
    if (i > 0 && p - ordenadas[i - 1] > 1) resultado.push('…' + p)
    resultado.push(p)
  })
  return resultado
}

export default function Paginacion({ pagina, totalPaginas, total, tamano, onPagina, onTamano, nombre = 'registros', tamanos = [10, 20, 50] }) {
  if (!total) return null
  const desde = (pagina - 1) * tamano + 1
  const hasta = Math.min(pagina * tamano, total)

  return (
    <nav className="paginacion" aria-label="Paginación">
      <span className="paginacion-resumen">
        Mostrando <strong>{desde.toLocaleString('es-PE')}–{hasta.toLocaleString('es-PE')}</strong> de <strong>{total.toLocaleString('es-PE')}</strong> {nombre}
      </span>
      <div className="paginacion-controles">
        {onTamano && (
          <select className="entrada paginacion-tamano" value={tamano} onChange={(e) => onTamano(Number(e.target.value))} aria-label="Filas por página">
            {tamanos.map((t) => <option key={t} value={t}>{t} por página</option>)}
          </select>
        )}
        <button className="paginacion-boton solo-amplio" onClick={() => onPagina(1)} disabled={pagina === 1} aria-label="Primera página"><ChevronsLeft size={16} /></button>
        <button className="paginacion-boton" onClick={() => onPagina(pagina - 1)} disabled={pagina === 1} aria-label="Página anterior"><ChevronLeft size={16} /></button>
        <span className="paginacion-numeros">
          {paginasVisibles(pagina, totalPaginas).map((p) =>
            typeof p === 'string'
              ? <span key={p} className="paginacion-salto">…</span>
              : <button key={p} className={`paginacion-boton ${p === pagina ? 'activa' : ''}`} onClick={() => onPagina(p)} aria-current={p === pagina ? 'page' : undefined}>{p}</button>
          )}
        </span>
        <span className="paginacion-compacta">{pagina} / {totalPaginas}</span>
        <button className="paginacion-boton" onClick={() => onPagina(pagina + 1)} disabled={pagina >= totalPaginas} aria-label="Página siguiente"><ChevronRight size={16} /></button>
        <button className="paginacion-boton solo-amplio" onClick={() => onPagina(totalPaginas)} disabled={pagina >= totalPaginas} aria-label="Última página"><ChevronsRight size={16} /></button>
      </div>
    </nav>
  )
}
