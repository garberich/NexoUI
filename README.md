# Nexus Console

Aplicación web para operar los endpoints actuales de **NexusAPI** (`C:\Users\DELL\Documents\proyectos\NexoOrders\NexoAPI`).

Está construida con **React + Vite** y JavaScript sencillo, sin librerías de UI ni
estado global complejo. El objetivo es que sea fácil de leer y mantener.

## Requisitos

- Node.js 20 o superior.
- NexusAPI corriendo en `http://127.0.0.1:8000`.

## Puesta en marcha

```bash
npm install
npm run dev
```

Abrir <http://localhost:5173>.

### Proxy de desarrollo

NexusAPI no tiene CORS habilitado. Para evitar modificarlo, Vite redirige las
peticiones de `/api/*` a `http://127.0.0.1:8000/*`. La URL base por defecto del
frontend es `/api`.

El proxy también elimina la cabecera `WWW-Authenticate` de las respuestas 401.
Sin ese ajuste, el navegador abre su diálogo nativo de HTTP Basic y deja la
petición pendiente, impidiendo que la UI muestre el error de credenciales. Si
más adelante se consume la API con una URL absoluta, conviene quitar esa
cabecera en el reverse proxy o implementar un login con token.

Si la API está en otro puerto/host, se puede cambiar el destino al arrancar:

```powershell
$env:NEXUS_API_TARGET = "http://127.0.0.1:8001"
npm run dev
```

También se puede editar `vite.config.js` o cambiar la URL base desde
**Configuración** (para una URL absoluta, NexusAPI deberá permitir CORS).

### Build de producción

```bash
npm run build
npm run preview
```

`dist/` contiene archivos estáticos. Para consumir la API desde un origen
distinto, hay que habilitar CORS en NexusAPI o publicar ambos detrás del mismo
dominio (por ejemplo, con un reverse proxy).

## Acceso a la API (temporal)

NexusAPI usa **HTTP Basic** y todavía no existe un flujo de inicio de sesión en la
UI. La pantalla **Configuración → Acceso API** permite:

- Definir la URL base.
- Guardar usuario y contraseña HTTP Basic.
- Probar la conexión contra `/health/` y validar las credenciales con
  `GET /customer/`.

Las credenciales se guardan en `localStorage` del navegador y se envían como
cabecera `Authorization: Basic ...` en cada petición. Es una solución temporal
hasta implementar el login.

### Primer usuario

Si la base de datos no tiene usuarios, `POST /user/` es público y el primer
usuario recibe el rol **ADMIN**. Se puede crear desde **Usuarios** sin configurar
credenciales; después hay que volver a **Configuración** e ingresar ese usuario y
contraseña.

> En la base de datos actual del proyecto ya existe al menos un usuario, por lo
> que crear usuarios nuevos requerirá credenciales válidas.

## Funcionalidades

| Página | Operaciones |
| --- | --- |
| Panel | Estado de `/health/`, conteo de clientes y roles, accesos rápidos y catálogo de endpoints. |
| Clientes | Listar, crear, consultar por ID, actualizar y desactivar. |
| Usuarios | Crear, consultar por UUID, actualizar datos, cambiar estado, rol y contraseña. |
| Roles | Listar, crear, consultar por ID, actualizar y eliminar. |
| Items | Crear y consultar los endpoints de ejemplo. |
| Configuración | URL base, credenciales HTTP Basic y prueba de conexión. |

### Endpoints cubiertos

- `GET /health/`
- `POST /item/`
- `GET /item/id/{id}`
- `POST /user/`
- `GET /user/{user_id}`
- `PUT /user/{user_id}`
- `PATCH /user/{user_id}/status`
- `PATCH /user/{user_id}/role`
- `PATCH /user/{user_id}/password`
- `GET /customer/`
- `POST /customer/`
- `GET /customer/{customer_id}`
- `PUT /customer/{customer_id}`
- `DELETE /customer/{customer_id}`
- `GET /role/`
- `POST /role/`
- `GET /role/{role_id}`
- `PUT /role/{role_id}`
- `DELETE /role/{role_id}`

## Estructura

```text
src/
├── api/                 # Cliente fetch y una función por endpoint
├── components/          # Layout, iconos, alertas, campos y utilidades UI
├── connection/          # Contexto de URL base y credenciales
├── constants/           # Catálogo de permisos
├── hooks/               # useAction para operaciones asíncronas
├── pages/               # Una página por recurso
├── App.jsx              # Rutas
├── main.jsx             # Punto de entrada
└── styles.css           # Estilos globales
```

## Notas y limitaciones actuales

- **No hay endpoint para listar usuarios**: el API solo expone `GET /user/{id}`.
  Por eso la página de Usuarios busca por UUID (el ID se copia desde la ficha del
  usuario creado o consultado).
- **Items es una demo**: `POST /item/` devuelve un eco y `GET /item/id/{id}` un
  valor fijo; no hay persistencia.
- **Órdenes** aparece en el catálogo de permisos (`orders:read`), pero NexusAPI
  todavía no expone endpoints de órdenes.
- **`orders:write`** existe en el catálogo del API, pero el dominio de roles lo
  rechaza; la UI no lo ofrece.
- **Clientes**: `DELETE` desactiva el cliente (`is_active = false`), no lo
  elimina físicamente.
- **Roles**: no se pueden eliminar mientras tengan usuarios asignados.
- Si se cambia la contraseña del usuario con el que se está autenticando la
  consola, hay que actualizarla también en **Configuración → Acceso API**.

## Scripts

```bash
npm run dev      # Servidor de desarrollo con proxy
npm run build    # Build de producción
npm run preview  # Previsualización del build
```
