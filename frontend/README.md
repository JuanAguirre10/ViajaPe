# ViajaPe Frontend

Aplicación web de ViajaPe hecha con React y Vite. Consume la API a través del gateway.

## Ejecutar

```bash
npm install
npm run dev
```

Queda en `http://localhost:5173`. La dirección del gateway se toma de la variable `VITE_API_URL` (por defecto `http://localhost:5000`).

## Pantallas

- Inicio con buscador y destinos populares
- Resultados con calendario de precios, filtros y asientos libres
- Mapa de asientos del bus de dos pisos y mapa de la ruta
- Datos de pasajeros, pago y boleto digital con código QR
- Mis viajes con anulación
- Panel de gestión: resumen con gráficos, viajes, ventas, embarque, rutas, buses, terminales y usuarios
