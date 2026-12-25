# Cinegest

Cinegest es una aplicación web en español para administrar un catálogo de películas y series. Incluye un panel de gestión y una API REST para crear, consultar, actualizar y eliminar títulos, géneros, directores, productoras y tipos de contenido.

La aplicación puede guardar los datos en un archivo JSON local o en MongoDB. El panel web se sirve desde el mismo servidor Express.

## Funcionalidades

- Panel de administración con vistas para películas y series, géneros, directores, productoras y tipos de contenido.
- Crear, editar, consultar y eliminar registros.
- Búsqueda en la vista actual, conteos del catálogo y actualización de los registros.
- Relaciones entre cada título y su género, director, productora y tipo.
- Validación de campos y protección contra la eliminación de registros relacionados con títulos.
- Almacenamiento local en JSON o persistencia con MongoDB.

## Requisitos

- Node.js 20.19 o superior.
- npm (se instala junto con Node.js).
- MongoDB solamente si se selecciona ese modo de almacenamiento.

## Instalación y ejecución local

1. Clona el repositorio y entra en su directorio:

   ```bash
   git clone https://github.com/giraldo32/peliculas-1-2025-2.git
   cd peliculas-1-2025-2
   ```

2. Instala las dependencias:

   ```bash
   npm install
   ```

3. (Opcional) Crea un archivo `.env` en la raíz del proyecto. Para usar la configuración local predeterminada no necesitas crearlo. Para personalizarla, parte de `.env-example` y ajusta las variables descritas en [Configuración](#configuración).

4. Inicia el servidor:

   ```bash
   npm start
   ```

5. Abre [http://localhost:3000](http://localhost:3000) en el navegador.

El servidor muestra en la consola la dirección en la que está escuchando. La interfaz web y la API están disponibles en el mismo host.

## Configuración

| Variable | Predeterminado | Descripción |
| --- | --- | --- |
| `PORT` | `3000` | Puerto HTTP del servidor. |
| `DATA_STORE` | `local` | Selecciona el almacenamiento: `local` o `mongo`. |
| `MONGODB_URI` | — | URI de conexión de MongoDB; necesaria cuando `DATA_STORE=mongo`. |

Ejemplo de `.env` para usar MongoDB local:

```env
PORT=3000
DATA_STORE=mongo
MONGODB_URI=mongodb://127.0.0.1:27017/peliculas_db
```

No publiques ni subas el archivo `.env` al repositorio: puede contener credenciales.

### Almacenamiento local

Con `DATA_STORE=local` (valor predeterminado), los registros se guardan en `data/catalog.json`. El archivo y el directorio se crean al guardar el primer registro. Este almacenamiento no requiere un servicio de base de datos.

### MongoDB

Configura `DATA_STORE=mongo` y una URI válida en `MONGODB_URI`. La aplicación conecta con MongoDB al recibir solicitudes a la API. Si no puede conectarse, la API responde con estado `503`.

## Uso del panel

En el menú lateral puedes cambiar entre estas secciones:

- **Películas y series:** administra títulos, año de estreno, código serial, imagen, URL de referencia, sinopsis y sus relaciones.
- **Géneros:** administra nombre, estado (`Activo` o `Inactivo`) y descripción.
- **Directores:** administra nombres y estado.
- **Productoras:** administra nombre, estado, eslogan y descripción.
- **Tipos de contenido:** administra nombre y descripción (por ejemplo, película o serie).

Usa **Nuevo registro** para crear un elemento; los botones de cada fila permiten editarlo o eliminarlo. La búsqueda filtra la sección visible. Un género, director, productora o tipo asociado a una película o serie no se puede eliminar hasta dejar de estar relacionado.

Para registrar una película o serie, primero crea los elementos relacionados que necesites y selecciónalos en el formulario del título.

## API REST

La API tiene como prefijo `/api` y recibe y devuelve JSON. Para crear o actualizar un registro, envía `Content-Type: application/json`.

| Recurso | Ruta |
| --- | --- |
| Películas y series | `/api/medias` |
| Géneros | `/api/generos` |
| Directores | `/api/directores` |
| Productoras | `/api/productoras` |
| Tipos de contenido | `/api/tipos` |
| Estado del servidor | `/api/health` |

Cada recurso CRUD admite:

| Método | Ruta | Resultado |
| --- | --- | --- |
| `GET` | `/api/{recurso}` | Lista los registros, más recientes primero. |
| `GET` | `/api/{recurso}/:id` | Devuelve un registro por su identificador. |
| `POST` | `/api/{recurso}` | Crea un registro; responde `201`. |
| `PUT` | `/api/{recurso}/:id` | Actualiza un registro existente. |
| `DELETE` | `/api/{recurso}/:id` | Elimina un registro; responde `{ "eliminado": true }`. |

Los identificadores `:id` son los `_id` devueltos en las respuestas. Las respuestas de películas y series incluyen los objetos relacionados en `genero_id`, `director_id`, `productora_id` y `tipo_id`.

### Campos de los registros

Los campos `createdAt` y `updatedAt` se generan automáticamente.

| Recurso | Campos |
| --- | --- |
| Películas y series | `serial` (requerido y único), `titulo` (requerido), `url` (requerida y única), `anio_estreno` (requerido; desde 1888 hasta diez años después del año actual), `genero_id`, `director_id`, `productora_id` y `tipo_id` (requeridos); `sinopsis` e `imagen` (opcionales). |
| Géneros | `nombre` (requerido), `estado` (`Activo` o `Inactivo`, predeterminado `Activo`), `descripcion` (opcional). |
| Directores | `nombres` (requerido), `estado` (`Activo` o `Inactivo`, predeterminado `Activo`). |
| Productoras | `nombre` (requerido), `estado` (`Activo` o `Inactivo`, predeterminado `Activo`), `slogan` y `descripcion` (opcionales). |
| Tipos de contenido | `nombre` (requerido), `descripcion` (opcional). |

Los cuatro campos de relación de un título se envían como identificadores (`_id`). Crea primero los registros relacionados y utiliza sus identificadores para que la respuesta pueda incluirlos. El servidor valida que los campos requeridos tengan formato de identificador, pero no comprueba que cada documento relacionado exista. También valida los campos requeridos y los límites de longitud.

### Ejemplos

Comprobar el estado del servidor:

```bash
curl.exe http://localhost:3000/api/health
```

En macOS o Linux, puedes usar `curl` en lugar de `curl.exe`.

Respuesta:

```json
{ "estado": "ok" }
```

Crear un género:

```bash
curl.exe -X POST http://localhost:3000/api/generos -H "Content-Type: application/json" -d '{"nombre":"Ciencia ficción","estado":"Activo","descripcion":"Historias especulativas"}'
```

Crear una película o serie (reemplaza los identificadores por `_id` existentes):

```bash
curl.exe -X POST http://localhost:3000/api/medias -H "Content-Type: application/json" -d '{"serial":"PEL-001","titulo":"Mi título","url":"https://ejemplo.com/titulo","anio_estreno":2024,"genero_id":"ID_GENERO","director_id":"ID_DIRECTOR","productora_id":"ID_PRODUCTORA","tipo_id":"ID_TIPO","sinopsis":"Descripción del título","imagen":"https://ejemplo.com/imagen.jpg"}'
```

Las rutas para los demás recursos siguen el mismo formato CRUD. Al intentar consultar un identificador inexistente, la API responde `404`. Los errores se devuelven como JSON con la propiedad `error`; una colisión al eliminar un elemento relacionado responde `409`.

### Respuestas de error comunes

| Estado | Significado |
| --- | --- |
| `400` | JSON mal formado o datos que no cumplen las validaciones. |
| `404` | Ruta de API o registro no encontrado. |
| `409` | Valor único duplicado o intento de eliminar un registro relacionado. |
| `503` | Base de datos MongoDB no disponible. |
| `500` | Error interno del servidor. |

## Despliegue en Vercel

1. Importa el repositorio en Vercel y deja la raíz del proyecto como **Root Directory**.
2. Despliega la aplicación; no requiere un comando de build.
3. Para conservar los datos, configura `DATA_STORE=mongo` y `MONGODB_URI` en **Settings → Environment Variables**. Asegúrate de que el proveedor de MongoDB permita conexiones desde Vercel.

En Vercel, el almacenamiento local usa el directorio temporal `/tmp`. Puede servir para probar el CRUD, pero los datos no son persistentes y pueden desaparecer cuando la función se reinicia. No uses ese modo para guardar datos que deban conservarse.

## Estructura del proyecto

```text
.
├── public/                 # Interfaz web: HTML, CSS y JavaScript
├── src/
│   ├── app.js              # Configuración y arranque de Express
│   ├── controllers/        # Lógica CRUD y relaciones
│   ├── models/             # Esquemas y validaciones de Mongoose
│   ├── routes/             # Rutas de la API
│   ├── storage/            # Persistencia local en JSON
│   └── db.js               # Conexión con MongoDB
├── data/                   # Catálogo local (se crea al guardar datos)
├── .env-example            # Ejemplo de variables de entorno
└── db_script.sql           # Esquema SQL anterior; la aplicación no lo utiliza
```

## Tecnologías

- Node.js y Express
- MongoDB y Mongoose (almacenamiento opcional)
- HTML, CSS y JavaScript para el panel web

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm start` | Inicia el servidor Express. |
