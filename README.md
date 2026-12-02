# ViajaPe

Plataforma de venta de pasajes de bus interprovincial a nivel nacional.

## En línea

- Aplicación: https://viajape.vercel.app
- Estado de los microservicios: https://viajape.vercel.app/estado
- Swagger: http://viajape-auth.runasp.net/swagger, http://viajape-catalogo.runasp.net/swagger, http://viajape-ventas.runasp.net/swagger, http://viajape-pagos.runasp.net/swagger

El frontend está en Vercel y reenvía `/api` al gateway Ocelot (`viajape-gateway.runasp.net`). El gateway y los cuatro microservicios están en MonsterASP con SQL Server.

El despliegue sale de este repositorio: cada push a `main` publica el frontend en Vercel (proyecto conectado a la carpeta `frontend`) y GitHub Actions (`.github/workflows/desplegar.yml`) compila el gateway y los cuatro microservicios y los sube a MonsterASP por WebDeploy. Las claves de producción son variables de entorno del hosting y secretos del repositorio.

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

## Cómo ejecutarlo en local

Requisitos: .NET SDK 10, SQL Server (instancia `.\SQLEXPRESS` con autenticación de Windows) y Node.js 20 o superior.

Cada servicio crea su esquema, aplica sus migraciones y carga sus datos iniciales al arrancar. Abre una terminal por servicio:

```bash
dotnet run --project services/auth/ViajaPe.Auth.Api
dotnet run --project services/catalogo/ViajaPe.Catalogo.Api
dotnet run --project services/ventas/ViajaPe.Ventas.Api
dotnet run --project services/pagos/ViajaPe.Pagos.Api
dotnet run --project gateway/ViajaPe.Gateway
```

Luego el frontend:

```bash
cd frontend
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173` y el gateway en `http://localhost:5000` (en `http://localhost:5000/estado` se ve si los cuatro servicios responden). Cada servicio tiene Swagger en `/swagger`.

Para cargar el historial de ventas de demostración:

```bash
sqlcmd -S .\SQLEXPRESS -E -d ViajaPeDB -f 65001 -i docs/datos-demo.sql
```

## Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Admin | admin@viajape.pe | Admin2026* |
| Vendedor | ventas.lima@viajape.pe | Vendedor2026* |
| Cliente | maria.fernandez@gmail.com | Cliente2026* |

Tarjeta de prueba rechazada: `4000 0000 0000 0002`. Cualquier otra tarjeta válida, por ejemplo `4242 4242 4242 4242`, se aprueba.

## Variables de entorno en la nube

Ver `.env.example`. La cadena de conexión, la clave JWT y la clave interna entre servicios nunca se suben al repositorio.

Diseño técnico, modelo E-R y arquitectura: [docs/DISENO.md](docs/DISENO.md).
