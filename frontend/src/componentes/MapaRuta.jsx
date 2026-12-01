import { useEffect, useMemo, useState } from 'react'
import Map, { Layer, Marker, Source } from 'react-map-gl/maplibre'
import { api } from '../api'

const ESTILO = 'https://tiles.openfreemap.org/styles/positron'

export default function MapaRuta({ rutaId, alto = 280 }) {
  const [mapa, setMapa] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let vigente = true
    setMapa(null)
    api(`/api/rutas/${rutaId}/mapa`).then((d) => vigente && setMapa(d)).catch(() => vigente && setError(true))
    return () => { vigente = false }
  }, [rutaId])

  const limites = useMemo(() => {
    if (!mapa) return null
    const lng = mapa.coordenadas.map((c) => c[0])
    const lat = mapa.coordenadas.map((c) => c[1])
    return [[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]]
  }, [mapa])

  if (error) return null
  if (!mapa) return <div className="esqueleto" style={{ height: alto }} />

  const linea = { type: 'Feature', geometry: { type: 'LineString', coordinates: mapa.coordenadas } }

  return (
    <div className="mapa-ruta" style={{ height: alto }}>
      <Map
        initialViewState={{ bounds: limites, fitBoundsOptions: { padding: 40 } }}
        mapStyle={ESTILO}
        style={{ width: '100%', height: '100%' }}
        attributionControl={{ compact: true }}
        cooperativeGestures
      >
        <Source id="ruta" type="geojson" data={linea}>
          <Layer id="ruta-borde" type="line" paint={{ 'line-color': '#ffffff', 'line-width': 7 }} layout={{ 'line-cap': 'round', 'line-join': 'round' }} />
          <Layer id="ruta-linea" type="line" paint={{ 'line-color': '#0b3d5c', 'line-width': 4 }} layout={{ 'line-cap': 'round', 'line-join': 'round' }} />
        </Source>
        <Marker longitude={Number(mapa.origen.longitud)} latitude={Number(mapa.origen.latitud)}>
          <div className="marcador origen" title={mapa.origen.nombre} />
        </Marker>
        <Marker longitude={Number(mapa.destino.longitud)} latitude={Number(mapa.destino.latitud)}>
          <div className="marcador destino" title={mapa.destino.nombre} />
        </Marker>
      </Map>
    </div>
  )
}
