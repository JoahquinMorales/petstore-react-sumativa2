# Guion de Exposición y Defensa en Vivo (15 minutos) — PetStore Fullstack

## Preparación previa antes de empezar a grabar
1. **Terminal 1 (Backend):** ejecutar `cd backend` y luego `mvn spring-boot:run` (esperar a ver `Tomcat started on port 8080`).
2. **Terminal 2 (Frontend):** ejecutar `npm start` (abrir `http://localhost:3000`).
3. **Terminal 3 (Tests):** dejarla lista en la raíz del proyecto para ejecutar `npm test -- --watchAll=false --verbose`.
4. Abrir **DevTools** (`F12`) en el navegador con la pestaña **Network** (filtrada en `Fetch/XHR`) y cerrar sesión si quedaba alguna abierta (`localStorage.clear()`).

---

## Bloque 1: Arquitectura React, Estado y Navegación (`IE2.1.2 — 9 %`) — ~3.5 min

1. **Navegación SPA con `react-router-dom`:**
   * Mostrar `src/App.js` explicando `<BrowserRouter>`, `<Routes>` y las rutas (`/`, `/producto/:id`, `/carrito`, `/contacto`, `/login`, `/admin`).
   * En el navegador, navegar entre **Catálogo**, hacer clic en **Ver detalle** de un producto (mostrar el parámetro dinámico `/producto/1` en la URL y explicar `useParams()` en `DetalleProductoPage.jsx`), ir a **Contacto** y **Carrito**.
2. **Manejo de estado (`useState` / `useEffect`):**
   * En `CatalogoPage.jsx`, mostrar cómo `useEffect` llama a `getProductos()` al montar y guarda la lista en `useState`, y probar en vivo el **buscador** y el **filtro por categoría**.
   * Agregar productos al carrito y mostrar que el contador del `Header` y el total en `/carrito` se actualizan en tiempo real sin recargar la página.
3. **Responsividad con React-Bootstrap:**
   * Abrir DevTools (`Ctrl + Shift + M` — Toggle Device Toolbar) y cambiar entre **Desktop (3 columnas)**, **Tablet (2 columnas)** y **Mobile (1 columna + Navbar hamburguesa)**.

---

## Bloque 2: Suite de Pruebas Unitarias en Jest (`IE2.3.2 — 7 %`) — ~3 min

1. **Ejecución en vivo:**
   * En la terminal, correr:
     ```powershell
     npm test -- --watchAll=false --verbose
     ```
   * Mostrar que los **30 tests unitarios pasan en verde (30/30)** (superando el mínimo de 20).
2. **Explicar 3 tests representativos en `src/Tienda.test.js`:**
   * **Test 17 (`ContactoPage`):** explica cómo simula `fireEvent.change` y `fireEvent.click` y verifica con `expect(...).toBeInTheDocument()` las reglas de correo y longitud.
   * **Test 25 (`AdminPage` CRUD):** explica cómo se mockean `axios.get`, `axios.post`, `axios.put` y `axios.delete`, y se comprueba el flujo completo Crear → Editar → Eliminar.
   * **Test 22 y 28 (`RutaProtegida`):** explica cómo se valida que un usuario sin sesión es redirigido a `/login` y uno con rol `CLIENTE` recibe el bloqueo `403`.

---

## Bloque 3: Integración Fullstack con Axios + SQLite (`IE3.2.2 — 9 %`) — ~4.5 min

1. **Iniciar sesión como Administrador:**
   * Ir a `/login` e ingresar **`admin@petstore.cl`** / **`admin123`**.
   * Mostrar en la pestaña **Network** la petición `POST /api/auth/login` con respuesta `200 OK` y el token Bearer devuelto por Spring Boot.
2. **Ciclo CRUD completo en `/admin` (con Network abierto):**
   * **Leer (GET):** al cargar `/admin`, señalar la petición `GET /api/productos` (`200 OK`).
   * **Crear (POST):** llenar el formulario (Nombre, Precio, Stock, Categoría, Descripción) y presionar **Crear producto**. Mostrar `POST /api/productos` (`201 Created`) y el header `Authorization: Bearer ...` adjuntado automáticamente por `src/services/api.js`.
   * **Actualizar (PUT):** presionar **Editar** en el producto creado, cambiar el precio/stock y guardar. Mostrar `PUT /api/productos/{id}` (`200 OK`).
   * **Verificar persistencia en SQLite:** recargar la página (`F5`) para demostrar que los datos siguen guardados en `petstore.db`.
   * **Eliminar (DELETE):** presionar **Eliminar** en el producto de prueba y mostrar `DELETE /api/productos/{id}` (`200 OK`).

---

## Bloque 4: Seguridad y Control de Acceso (`IE3.3.2 — 8 %`) — ~4 min

1. **Resguardo y validación del token:**
   * Abrir DevTools → **Application → Local Storage** y mostrar las claves `token` y `usuario`.
   * Mostrar brevemente en el código:
     * `src/services/api.js` (`attachAuthToken` que inyecta `Authorization: Bearer <token>`).
     * `backend/.../AuthService.java` (firma HMAC-SHA256) y `AuthInterceptor.java` (verifica token válido + rol `ADMIN` para `POST`/`PUT`/`DELETE`).
2. **Prueba de bloqueo sin autenticación:**
   * Abrir el menú desplegable del usuario (`👤 ...`) en el `Header` y presionar **Cerrar sesión**.
   * Escribir manualmente `http://localhost:3000/admin` en la barra de direcciones → mostrar que `RutaProtegida` redirige automáticamente a `/login`.
3. **Prueba de bloqueo por rol distinto (`CLIENTE`):**
   * Iniciar sesión con **`cliente@petstore.cl`** / **`cliente123`** (redirige al catálogo `/`).
   * Escribir manualmente `http://localhost:3000/admin` → mostrar el mensaje **Acceso restringido (403)** impidiendo el ingreso al panel administrativo.
