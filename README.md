# tienda-frontend · MODAVA

Página web de la tienda de ropa **MODAVA**, hecha en React para la Evaluación Parcial 3 de **DSY1104 – Desarrollo Fullstack II**.
Se conecta con **Axios** al microservicio Spring Boot [`tienda-backend`](https://github.com/joako-aux/tienda-backend).

**Stack:** React 18 · Vite 6 · React Router 7 · Axios · Vitest + Testing Library · Playwright

---

## Requisitos

- Node.js 18 o superior
- El backend `tienda-backend` corriendo, en local o en AWS

## Instalación y ejecución

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev
```

Abre `http://localhost:5173`.

### Configurar la URL del backend

El archivo `.env` define a qué servidor se conecta la página:

```
# Backend en tu PC
VITE_API_URL=http://localhost:8080/api/v1

# Backend en AWS EC2
VITE_API_URL=http://<IP-PUBLICA>:8080/api/v1
```

- `.env.example` es la plantilla que se sube a GitHub. `.env` es tu configuración real y **no se sube** (está en `.gitignore`).
- Si `VITE_API_URL` no está definida, se usa `http://localhost:8080/api/v1`.
- Cada vez que cambies el `.env`, detén y vuelve a ejecutar `npm run dev`.
- El backend debe permitir el origen `http://localhost:5173` en su variable `CORS_ORIGINS`.

### Usuarios de prueba

Los crea el backend al iniciar:

| Rol | Correo | Contraseña |
|---|---|---|
| ADMIN | `admin@modava.cl` | `Admin1234` |
| VENDEDOR | `vendedor@modava.cl` | `Vende1234` |
| CLIENTE | `cliente@modava.cl` | `Cliente1234` |

---

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en el puerto 5173 |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve `dist/` para revisarla |
| `npm test` | Vitest en modo observador |
| `npm run test:run` | Ejecuta las pruebas unitarias una vez |
| `npm run test:coverage` | Pruebas unitarias con reporte de cobertura |
| `npm run test:e2e` | Pruebas end to end con Playwright |
| `npm run test:e2e:ui` | Playwright en modo visual |

---

## Estructura

```
src/
├── api/axios.js        Instancia de Axios: URL base, token JWT y renovación automática
├── services/           Llamadas a la API por recurso (auth, productos, categorías, usuarios, boletas)
├── context/
│   ├── AuthContext.jsx Sesión del usuario (login, registro, logout, perfil)
│   └── CartContext.jsx Carrito de compras
├── components/         Header, Hero, ProductGrid, ProductCard, CartDrawer, AuthModal, ProtectedRoute…
├── pages/
│   ├── TiendaPage.jsx       Catálogo con filtro por categoría y búsqueda
│   ├── MisComprasPage.jsx   Historial del cliente
│   ├── AccesoDenegadoPage.jsx
│   └── panel/               Paneles de ADMIN y VENDEDOR
├── utils/precios.js    Descuento, totales, formato CLP y validaciones
└── data/productos.js   Catálogo local de respaldo
e2e/                    Pruebas Playwright y simulación de la API
public/img/             Imágenes de los productos
```

## Cómo se conecta con el backend

```
Componente React → services/*.js → api/axios.js → tienda-backend (/api/v1)
```

`src/api/axios.js` se encarga de tres cosas:

1. **URL base:** toma `VITE_API_URL` del `.env`, con un timeout de 10 segundos.
2. **Token en cada petición:** agrega `Authorization: Bearer <accessToken>` leyendo `localStorage`.
3. **Renovación automática:** si una petición responde 401 porque el access token (15 min) venció, pide tokens nuevos a `/auth/refresh` y repite la petición una vez. Si el refresh también falla, borra la sesión y avisa que expiró.

Si el backend no responde, el catálogo muestra los 8 productos de `data/productos.js` para que la página no quede vacía.

## Sesión y roles

- Los tokens se guardan en `localStorage` (`tienda_access` y `tienda_refresh`), así la sesión **sobrevive a recargas** de la página.
- Al cargar la página, `AuthContext` valida el token con `GET /auth/perfil`. El rol siempre viene del servidor, nunca se lee de `localStorage`.
- `ProtectedRoute` protege las rutas por rol:
  - Sin sesión → vuelve a la tienda y abre el login.
  - Con sesión pero sin el rol → `/acceso-denegado`.
- El backend vuelve a validar el rol en cada endpoint. `ProtectedRoute` es solo la capa visual.

### Rutas

| Ruta | Quién entra | Qué hay |
|---|---|---|
| `/` | Todos | Catálogo, búsqueda, categorías y carrito |
| `/mis-compras` | CLIENTE | Historial de boletas del cliente |
| `/admin/productos` · `/admin/productos/:id` | ADMIN | CRUD de productos |
| `/admin/categorias` | ADMIN | CRUD de categorías |
| `/admin/usuarios` | ADMIN | CRUD de usuarios y asignación de roles |
| `/admin/ordenes` · `/admin/ordenes/:id` | ADMIN | Órdenes: ver, cambiar estado y anular |
| `/vendedor/productos` · `/vendedor/productos/:id` | VENDEDOR | Productos, solo lectura |
| `/vendedor/ordenes` · `/vendedor/ordenes/:id` | VENDEDOR | Órdenes, solo lectura |
| `/acceso-denegado` | Todos | Aviso de permisos insuficientes |

## Reglas de negocio en el frontend

- **5% de descuento al cliente verificado:** `utils/precios.js` aplica el 5% a cada precio unitario, redondeado a peso, con la misma regla que `BoletaService` en el backend. Así el total del carrito coincide con el de la boleta.
- Un invitado puede comprar, pero sin descuento.
- Validaciones del registro (las mismas que el backend):
  - Nombre de al menos 2 letras.
  - Correo con formato válido.
  - Contraseña de 8 a 64 caracteres, con al menos una letra y un número.
- Los precios se muestran en pesos chilenos (CLP).

---

## Pruebas

### Unitarias y de componentes (Vitest + Testing Library)

```bash
npm run test:run
```

41 pruebas:

| Archivo | Pruebas |
|---|---|
| `utils/precios.test.js` | 7 |
| `pages/panel/Paneles.test.jsx` | 7 |
| `api/axios.test.js` | 6 |
| `components/AuthModal.test.jsx` | 5 |
| `components/CartDrawer.test.jsx` | 5 |
| `components/ProductCard.test.jsx` | 5 |
| `components/ProtectedRoute.test.jsx` | 4 |
| `context/CartContext.test.jsx` | 2 |

### End to end (Playwright)

```bash
npx playwright install chromium   # solo la primera vez
npm run test:e2e
```

13 pruebas en Chromium: 8 en `e2e/tienda.spec.js` y 5 en `e2e/roles.spec.js`.

- Playwright levanta Vite solo, no hace falta ejecutar `npm run dev` antes.
- **No necesitan el backend:** `e2e/mockApi.js` simula la API con `page.route`, aplicando las mismas reglas de roles.

En Visual Studio Code se sugieren solas las extensiones de Vitest y Playwright Test al abrir la carpeta.

---

## Producción

```bash
npm run build
```

Genera la carpeta `dist/`, que se puede servir con `npm run preview` o subir a un hosting estático (S3, Amplify, etc.).
Antes de compilar, deja en `.env` la URL del backend en AWS, porque Vite la incluye en el build.
Si el frontend se publica con HTTPS, el backend también necesita HTTPS; si no, el navegador bloquea las peticiones.
