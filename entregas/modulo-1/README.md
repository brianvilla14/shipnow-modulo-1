# ShipNow · Pre-entrega del Módulo 1

API inicial de Productos y Usuarios, desarrollada desde cero con Node.js, Express y MongoDB.

[Todas las entregas](../../README.md) · [Código de esta entrega](https://github.com/brianvilla14/shipnow-modulo-1/tree/c2c9e8da9064ab7e8fd519cabe0330df7ead6b28)

## Ejecutar en local

Necesitás Node.js 22.12 o superior, npm y una instancia de MongoDB accesible.

1. Cloná este repositorio y abrí una terminal en la carpeta del proyecto.
2. Ejecutá `npm ci`.
3. Copiá `.env.example` a `.env`. En PowerShell usá `Copy-Item .env.example .env`. En Bash usá `cp .env.example .env`.
4. Completá las tres variables. Ejemplo para una instancia local de MongoDB en el puerto predeterminado:

   ```dotenv
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/shipnow
   NODE_ENV=development
   ```

5. Ejecutá `npm start`. Con `npm run dev` podés reiniciar la API automáticamente cuando cambie el código.

Con esa configuración, la API escucha en `http://localhost:3000`. Si falta una variable obligatoria, el proceso informa qué clave falta y termina con código 1 antes de abrir el puerto. El servidor espera a que MongoDB esté disponible y a que se inicialicen los modelos.

## Endpoints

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

- Los **routers** vinculan cada método y path con un controller. Los **controllers** reciben los datos HTTP y convierten el resultado en una respuesta JSON.
- Los **services** validan los datos y aplican reglas del dominio. Productos deriva su estado del stock y decide qué disponibilidad listar por defecto. Usuarios normaliza el correo y aplica el rol permitido en el alta.
- Los **repositories** traducen esas decisiones a consultas de MongoDB. Aplican filtros, proyecciones y orden estable. La unicidad del correo se hace cumplir en MongoDB mediante un índice, incluso si llegan altas simultáneas, y el repositorio traduce el error del motor a un conflicto de correo.
- Los **models** definen los esquemas y el índice de correo. **Config** concentra la lectura de `process.env` con dotenv y valida `PORT`, `MONGODB_URI` y `NODE_ENV`. **Constants** define los estados y roles del dominio con `Object.freeze`.
