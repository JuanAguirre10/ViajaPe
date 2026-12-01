# Plan de trabajo ViajaPe

Presentación: miércoles 2 de diciembre de 2026, 15 minutos, grupo de 5.

## 1. Qué hace el sistema

Un cliente busca un viaje (origen, destino, fecha), elige su asiento en el mapa del bus, registra los datos del pasajero, paga (pago simulado) y recibe su boleto con código. El vendedor de counter puede vender en ventanilla y el administrador gestiona terminales, rutas, buses, viajes y ve los reportes.

Roles:

| Rol | Puede |
|---|---|
| Admin | Gestionar terminales, rutas, buses y viajes. Ver reportes. Gestionar usuarios |
| Vendedor | Vender y anular boletos en counter. Consultar viajes |
| Cliente | Registrarse, comprar pasajes, ver y descargar sus boletos |

## 2. Arquitectura

```
Frontend (React)
      |
      v
API Gateway (Ocelot, valida JWT)  :5000
      |
      +--> Auth       :5101   esquema auth
      +--> Catalogo   :5102   esquema catalogo
      +--> Ventas     :5103   esquema ventas    --> consulta Catalogo
      +--> Pagos      :5104   esquema pagos     --> confirma en Ventas
                       |
                       v
                SQL Server (ViajaPeDB)
```

- Cada microservicio es una solución en capas: `Entidades`, `Datos`, `Negocio`, `Api`.
- Cada servicio es dueño de sus tablas (su propio `DbContext` y su propio esquema). Ningún servicio lee tablas de otro: si necesita un dato, lo pide por HTTP.
- DTOs para todo lo que entra y sale, mapeados con AutoMapper. Validaciones con Data Annotations.
- EF Core Code First con migraciones y datos iniciales.
- El token lo emite Auth; el gateway y cada servicio lo validan con la misma clave.
- Nada sensible en el código: cadena de conexión, clave JWT y URLs de los servicios van en variables de entorno (`ConnectionStrings__Default`, `Jwt__Key`, `Servicios__CatalogoUrl`, etc.). En el repo solo va `appsettings.Development.json` con valores locales (SQL Server con autenticación de Windows y una clave de desarrollo) y `.env.example` con las variables que se configuran en la nube.

## 3. Roles del equipo

| Integrante | Rol principal | Rol secundario |
|---|---|---|
| JuanAguirre10 | Líder técnico y arquitecto | DevOps: despliegue, variables de entorno, merges |
| Cramess | Backend Catálogo | Base de datos: modelo E-R, migraciones y datos iniciales |
| DYickcito | Backend Ventas | QA: pruebas del flujo completo de compra |
| sant1ago-sl | Backend Pagos y reportes | Documentación: diapositivas y guion |
| jru-dev | Frontend y UX | Demo en vivo |

## 4. Reparto

Cada uno es dueño de una carpeta y trabaja en su rama. Así no se pisan archivos.

| Integrante | Rama | Carpeta | Responsabilidad |
|---|---|---|---|
| JuanAguirre10 | `juanaguirre10` | `gateway/`, `services/auth/` | Gateway Ocelot, registro, login, JWT y roles. Despliegue en la nube, variables de entorno, merges a `develop` y `main`. Diagrama de arquitectura |
| Cramess | `cramess` | `services/catalogo/` | Terminales, rutas, buses con su distribución de asientos, viajes programados y búsqueda de viajes |
| DYickcito | `dyickcito` | `services/ventas/` | Asientos ocupados por viaje, reserva temporal del asiento, pasajeros, boletos con código, anulación (eliminación lógica), mis boletos |
| sant1ago-sl | `sant1ago-sl` | `services/pagos/` | Pago simulado (tarjeta y Yape), comprobante, confirmación del boleto en Ventas, endpoints de reportes (ventas por ruta, por día, ocupación) con un procedimiento almacenado |
| jru-dev | `jru-dev` | `frontend/` | Login y registro, búsqueda, mapa de asientos, compra y pago, mis boletos, panel admin y gráficos |

Si alguien termina antes, apoya al frontend con las pantallas de su propio servicio.

## 5. Contratos (rutas de la API)

Todas se llaman por el gateway (`http://localhost:5000` en local) con el prefijo `/api`.

**Auth**
- `POST /api/auth/registro` y `POST /api/auth/login` (públicos) devuelven `token`, `expira` y `usuario`
- `GET /api/auth/perfil`
- `GET|POST /api/usuarios`, `PUT|DELETE /api/usuarios/{id}`, `GET /api/usuarios/resumen` (Admin)

**Catálogo**
- `GET /api/terminales`, `GET /api/terminales/ciudades`, `GET /api/rutas`, `GET /api/rutas/{id}/mapa` (públicos)
- `GET /api/viajes/buscar?origen=&destino=&fecha=` y `GET /api/viajes/calendario?origen=&destino=&fecha=` (públicos)
- `GET /api/viajes/{id}` (público), `GET /api/viajes?desde=&hasta=&rutaId=` (Admin, Vendedor)
- `POST|PUT|DELETE` de terminales, rutas, buses y viajes (Admin)

**Ventas**
- `GET /api/asientos/{viajeId}` y `GET /api/asientos/ocupacion?ids=` (públicos)
- `POST /api/ordenes` reserva los asientos por 10 minutos
- `PUT /api/ordenes/{id}/pasajeros`, `GET /api/ordenes/{id}`, `DELETE /api/ordenes/{id}`
- `GET /api/boletos/mis-boletos`, `GET /api/boletos/{codigo}`, `PUT /api/boletos/{id}/anular`
- `GET /api/boletos/manifiesto/{viajeId}`, `PUT /api/boletos/{codigo}/embarque` (Admin, Vendedor)
- `GET /api/boletos/resumen` (Admin)
- `PUT /api/ordenes/{id}/confirmar` y `GET /api/ordenes/{id}/interno`: solo entre servicios, con la cabecera `X-Clave-Interna`

**Pagos**
- `POST /api/pagos` (pago simulado; 201 aprobado, 422 rechazado)
- `GET /api/pagos`, `GET /api/pagos/orden/{ordenId}`
- `GET /api/reportes/resumen`, `/ventas-por-dia`, `/ventas-por-ruta`, `/ventas-por-metodo` (Admin, con procedimientos almacenados)

Puertos locales: gateway 5000, auth 5101, catálogo 5102, ventas 5103, pagos 5104, frontend 5173.

## 6. Flujo con Git

1. Cada uno trabaja solo en su rama y en su carpeta.
2. Antes de empezar el día: `git pull origin develop` en su rama.
3. Al terminar algo que funcione: push a su rama y pull request hacia `develop`.
4. Juan revisa y une a `develop`, que es el entorno de pruebas.
5. Cuando `develop` está estable y desplegado, se une a `main`. `main` es lo que se presenta.
6. Commits cortos y en español: `Agrega busqueda de viajes`, `Corrige validacion de asiento`.

## 7. Cronograma

| Cuándo | Qué |
|---|---|
| Lun 30 noche | Servicios, gateway y frontend construidos y probados en local |
| Mar 1 mañana y tarde | Cada uno sube su parte a su rama y abre su pull request a `develop` hasta las 18:00 |
| Mar 1 noche | Integración, despliegue, datos de prueba, diagramas y diapositivas |
| Mié 2 mañana | `develop` a `main`, ensayo de la demo |

## 8. Presentación (15 min, 3 min cada uno)

| Integrante | Parte |
|---|---|
| JuanAguirre10 | Arquitectura, justificación de API + microservicios, gateway y seguridad JWT |
| Cramess | Modelo E-R y catálogo |
| DYickcito | Flujo cliente-servidor de una compra, de la búsqueda al boleto |
| sant1ago-sl | Pagos, reportes, DTOs y AutoMapper |
| jru-dev | Demo en vivo y desafíos con sus soluciones |

## 9. Cómo cubrimos la rúbrica

| Requisito | Dónde |
|---|---|
| App y BD en la nube | Servicios y gateway desplegados, SQL Server en la nube, frontend publicado |
| Usuarios y roles | Auth + JWT, `[Authorize(Roles = ...)]` en cada servicio |
| Data Annotations, DTOs, AutoMapper | Todos los servicios |
| Variables de entorno y buenas prácticas | Secretos fuera del repo, capas, DTOs, hash de contraseñas |
| Modelo E-R | `docs/` |
| Diagrama de arquitectura | `docs/` |
| Justificación tecnológica | Sección 2 y la presentación |
| Opcional: pago simulado y gráficos | Pagos y panel admin |
