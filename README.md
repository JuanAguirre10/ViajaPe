# ViajaPe

Plataforma de venta de pasajes de bus interprovincial a nivel nacional.

## Stack

- Backend: .NET 10, ASP.NET Core Web API, microservicios en capas
- API Gateway: Ocelot
- Base de datos: SQL Server con EF Core Code First
- Seguridad: JWT con roles
- Frontend: React + Vite

## Estructura

```
gateway/              API Gateway (Ocelot), punto de entrada único
services/auth/        Usuarios, roles y login
services/catalogo/    Terminales, rutas, buses y viajes
services/ventas/      Reserva de asientos y boletos
services/pagos/       Pagos simulados y reportes
frontend/             Aplicación web
docs/                 Plan, diagramas y modelo E-R
```

## Ramas

- `main`: versión estable, la que se presenta
- `develop`: integración y pruebas
- una rama por integrante, que se une a `develop` mediante pull request

El plan de trabajo está en [docs/PLAN.md](docs/PLAN.md).
