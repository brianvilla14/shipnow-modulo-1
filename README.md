# ShipNow · Pre-entrega del Módulo 2

API de Node.js, Express y MongoDB para generar y guardar usuarios, repartidores, pedidos y entregas de prueba. Conserva los endpoints de productos y usuarios del módulo anterior.

## Ejecutar en local

Necesitás Node.js 22.12 o superior, npm y una instancia de MongoDB accesible.

1. Cloná este repositorio y abrí una terminal en la carpeta del proyecto.
2. Ejecutá `npm ci`.
3. Copiá `.env.example` a `.env`. En PowerShell usá `Copy-Item .env.example .env`. En Bash usá `cp .env.example .env`.
4. Completá las tres variables. Ejemplo para una instancia local de MongoDB en el puerto predeterminado:

   ```dotenv
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/shipnow_test
   NODE_ENV=development
   ```

5. Ejecutá `npm start`. Con `npm run dev` podés reiniciar la API automáticamente cuando cambie el código.

Con esa configuración, la API escucha en `http://localhost:3000`. Si falta una variable obligatoria, el proceso informa qué clave falta y termina con código 1 antes de abrir el puerto. El servidor espera a que MongoDB esté disponible y a que se inicialicen los modelos.

## Probar los mocks

Usá una base de prueba. El router `/api/mocks` se habilita en `development` y `test`. En `production` devuelve `404`. Todos los endpoints aceptan `qty` entre 1 y 100, con 10 por defecto. Un valor inválido devuelve `400`.

### Vistas previas sin guardar

Abrí los siguientes enlaces con la API en ejecución. Cada solicitud genera un lote independiente y devuelve un array JSON.

| GET | Resultado |
| --- | --- |
| [Usuarios](http://localhost:3000/api/mocks/users?qty=2) · `/api/mocks/users?qty=2` | Alterna clientes y repartidores. |
| [Repartidores](http://localhost:3000/api/mocks/couriers?qty=2) · `/api/mocks/couriers?qty=2` | Solo usuarios con rol `COURIER`. |
| [Pedidos](http://localhost:3000/api/mocks/orders?qty=3) · `/api/mocks/orders?qty=3` | Cada pedido incluye el cliente en `user`, dirección, estado y prioridad. |
| [Entregas](http://localhost:3000/api/mocks/deliveries?qty=3) · `/api/mocks/deliveries?qty=3` | Cada entrega incluye su pedido en `order` y su repartidor en `courier`. |

Ejemplo de `GET /api/mocks/users?qty=2`

```json
[
  {"nombre":"Ana Pérez","email":"mock.682c0dc21200374021e331a1@example.com","rol":"USER"},
  {"nombre":"Luis Gómez","email":"mock.682c0dc21200374021e331a2@example.com","rol":"COURIER"}
]
```

Las vistas de usuarios y repartidores muestran `nombre` y `rol`. Los documentos de MongoDB y los objetos anidados usan los campos originales `name` y `role`. Los mocks nunca crean administradores.

### Insertar en MongoDB

Desde otra terminal, ejecutá estos comandos con curl (en PowerShell usá `curl.exe`). Los POST no necesitan cuerpo y devuelven `201`. Cada llamada agrega registros nuevos sin borrar los anteriores.

Para crear diez usuarios, cinco clientes y cinco repartidores, y consultar el resultado:

```bash
curl -X POST "http://localhost:3000/api/mocks/seed?qty=10"
curl "http://localhost:3000/api/users"
```

Respuesta del POST

```json
{"insertados":10,"coleccion":"usuarios"}
```

Para crear tres pedidos con sus clientes y entregas:

```bash
curl -X POST "http://localhost:3000/api/mocks/seed?scope=all&qty=3"
```

```json
{"insertados":{"clientes":3,"repartidores":2,"pedidos":3,"entregas":3}}
```

Con `scope=all`, cada unidad genera un cliente, un pedido y una entrega. Los estados se alternan entre `IN_TRANSIT`, `PENDING` y `DELIVERED`. Solo las entregas pendientes tienen `courier: null`. Las demás reciben un nuevo repartidor. La prioridad del pedido puede ser `LOW`, `NORMAL` o `HIGH`. El único otro valor admitido de `scope` es `users`, el predeterminado.

En MongoDB Compass podés comprobar que `orders.user` y `deliveries.courier` apuntan a documentos de `users`, y que `deliveries.order` apunta a un documento de `orders`. El repositorio valida el lote antes de escribir y guarda las colecciones en ese orden de dependencia. Si MongoDB se interrumpe durante la carga, pueden quedar registros parciales porque las escrituras no usan una transacción.

### Pruebas de integración

Ejecutá `npm test` después de `npm ci`. Las pruebas levantan su propia API y una instancia temporal de MongoDB, independiente de `.env`. La primera ejecución descarga el binario de MongoDB y requiere conexión a internet.

## Endpoints del módulo 1

| Método | Ruta | Comportamiento |
| --- | --- | --- |
| GET | `/api/products` | Lista productos disponibles. Usá `?status=OUT_OF_STOCK` para consultar los que no tienen stock. |
| GET | `/api/products/:id` | Devuelve un producto por ID, con o sin stock. |
| POST | `/api/products` | Crea un producto a partir de `name`, `price` y `stock`. |
| GET | `/api/users` | Lista los usuarios. |
| GET | `/api/users/:id` | Devuelve un usuario por ID. |
| POST | `/api/users` | Crea un usuario a partir de `name` y `email`, con el rol `USER`. |

Ejemplo de cuerpo JSON para un producto

```json
{"name":"Caja mediana","price":2500,"stock":12}
```

Ejemplo de cuerpo JSON para un usuario

```json
{"name":"Ana Pérez","email":"ana@example.com"}
```

Enviá los cuerpos con `Content-Type: application/json`. Las altas devuelven `201` y el encabezado `Location`. Los datos inválidos devuelven `400`, un recurso inexistente devuelve `404` y un correo ya registrado devuelve `409`. Esta primera versión se ejecuta localmente y sus rutas son accesibles sin autenticación.

## Arquitectura

El flujo de cada solicitud es **Router → Controller → Service → Repository**.

Para los mocks, `mock.routes.js` define las rutas y `mock.controller.js` adapta la respuesta HTTP. `mock.service.js` genera los datos en memoria usando las constantes de `src/constants/index.js`. Solo la carga invoca a `mock.repository.js`, que usa los modelos `User`, `Order` y `Delivery`.

- Los **routers** vinculan cada método y path con un controller. Los **controllers** reciben los datos HTTP y convierten el resultado en una respuesta JSON.
- Los **services** validan los datos y aplican reglas del dominio. Productos deriva su estado del stock y decide qué disponibilidad listar por defecto. Usuarios normaliza el correo y aplica el rol permitido en el alta.
- Los **repositories** traducen esas decisiones a consultas de MongoDB. Aplican filtros, proyecciones y orden estable. La unicidad del correo se hace cumplir en MongoDB mediante un índice, incluso si llegan altas simultáneas, y el repositorio traduce el error del motor a un conflicto de correo.
- Los **models** definen los esquemas y el índice de correo. **Config** concentra la lectura de `process.env` con dotenv y valida `PORT`, `MONGODB_URI` y `NODE_ENV`. **Constants** define los estados y roles del dominio con `Object.freeze`.
