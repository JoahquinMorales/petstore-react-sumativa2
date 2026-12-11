# Informe Técnico de Implementación — PetStore Fullstack

**Asignatura:** Desarrollo Fullstack II — Examen Final Transversal  
**Proyecto:** PetStore (Plataforma E-Commerce de Productos Ecológicos para Mascotas)  
**Fecha:** Diciembre 2026  
**Equipo de Desarrollo:** Joaquín Morales, Benjamín Herrera, Sergio Moya, Oswalys Carmona  
**Repositorio GitHub (Público):** `https://github.com/JoahquinMorales/petstore-react-sumativa2`

**Stack Tecnológico Implementado:**
* **Frontend:** React 19, React-Bootstrap 2.10, React-Router DOM 6, Axios, Jest + React Testing Library (**34 pruebas unitarias pasando**)
* **Backend:** Spring Boot 3.5.16, Maven, Lombok 1.18.46, Spring Data JPA, Hibernate `SQLiteDialect`, **SQLite** (`petstore.db`)

---

## Índice
1. [Sección 1: Interfaz y Validaciones (`IE1.1.2 — 5 %` y `IE1.2.2 — 5 %`)](#sección-1-interfaz-y-validaciones-ie112--5--y-ie122--5-)
2. [Sección 2: Flujo de Trabajo Colaborativo (`IE1.3.2 — 7 %`)](#sección-2-flujo-de-trabajo-colaborativo-ie132--7-)
3. [Sección 3: Arquitectura Backend y Persistencia (`IE3.1.2 — 10 %`)](#sección-3-arquitectura-backend-y-persistencia-ie312--10-)
4. [Anexo: Checklist de Capturas antes de Exportar a PDF](#anexo-checklist-de-capturas-antes-de-exportar-a-pdf)

---

## Sección 1: Interfaz y Validaciones (`IE1.1.2 — 5 %` y `IE1.2.2 — 5 %`)

### 1.1 Maquetación semántica, Teoría del Color y diseño responsivo con React-Bootstrap (`IE1.1.2`)

La aplicación SPA fue construida bajo **HTML5 semántico** y diseño *mobile-first* con **React-Bootstrap**, aplicando un sistema de diseño editorial neutro basado en la **regla 60-30-10 de la Teoría del Color** (definida con variables CSS en `src/index.css`) y tipografía `Plus Jakarta Sans`:

* **60 % Base neutra cálida (Lino / Piedra `#ECE7DF`):** elimina el fondo blanco plano y aporta una estética orgánica acorde a productos ecológicos para mascotas.
* **30 % Superficies y estructura (Alabastro `#F7F4EF`, Arena `#E2DBD0` y Espresso `#23201D`):** genera contraste tonal limpio entre el lienzo, la barra lateral de filtros, las tarjetas de producto y el pie de página.
* **10 % Acentos complementarios naturales (Salvia Oliva `#4A5D4E` y Arcilla `#B86B43`):** resaltan precios, badges ecológicos, el carrito y los llamados a la acción principales.

#### Estructura semántica y reorganización de vistas
* **`<header className="sticky-top pet-header">` (`src/components/Header.jsx`):** incorpora una franja superior de anuncio en tono Espresso y una barra `<Navbar expand="lg">` con efecto cristal translúcido (`backdrop-filter: blur`), enlaces principales (`Catálogo`, `Contacto`), menú desplegable de usuario (`<NavDropdown>` `👤 Cuenta` con acceso a `Iniciar sesión`, `Panel Admin` según rol y `Cerrar sesión`) y botón píldora `🛒 Carrito (N)`.
* **`<main style={{ flex: 1 }}>` (`src/App.js`):** aloja las rutas SPA de `react-router-dom` (`/`, `/producto/:id`, `/carrito`, `/contacto`, `/login`, `/admin`), junto con un `<ToastContainer>` flotante en esquina inferior derecha que confirma las adiciones al carrito sin desplazar el contenido, y persistencia automática del carrito en `localStorage`.
* **Catálogo en 2 columnas (`src/pages/CatalogoPage.jsx`):**
  * **Split Hero Editorial (`<section className="pet-hero-split">`):** dividido en 2 columnas asimétricas (`<Col xs={12} lg={7}>` con propuesta de valor y métricas de los **30 productos** y 4 categorías; `<Col xs={12} lg={5}>` con tarjeta destacada del mes).
  * **Sidebar lateral fijo + Grilla responsiva:** `<Col xs={12} lg={3}>` contiene un `<aside className="pet-sidebar pet-sidebar-sticky">` con buscador, filtro de categorías (selector y botones con contador por rubro) y ordenamiento por precio; `<Col xs={12} lg={9}>` despliega la grilla `<Row className="g-4">` con `<Col xs={12} md={6} lg={4}>` (**1 columna en móvil, 2 en tablet, 3 en escritorio**).
* **Tarjetas de producto (`src/components/Producto.jsx`):** cada una de las 30 fichas presenta su propia imagen local dentro de un marco blanco limpio (`.pet-card-img-frame`), fila superior dedicada para badges de categoría y stock (`.pet-card-meta-row` sin superposición), precio formateado en CLP y botones `Agregar al carrito` y `Ver detalle`.
* **Panel Admin y Carrito (`AdminPage.jsx`, `CarritoPage.jsx`):** utilizan tarjetas KPI (`<Col xs={12} sm={4}>`), grillas responsivas (`<Col xs={12} lg={4}>` + `<Col xs={12} lg={8}>`) y `<Table responsive hover>` para evitar desbordes horizontales en pantallas pequeñas.
* **`<footer className="pet-footer">` (`src/App.js`):** pie de página multi-columna en 3 bloques (marca/misión, navegación rápida y equipo de desarrollo).

```jsx
// src/pages/CatalogoPage.jsx — Estructura responsiva de 2 columnas (Sidebar + Grilla)
<Row className="g-4 align-items-start">
  {/* Columna izquierda: Sidebar sticky con filtros y ordenamiento */}
  <Col xs={12} lg={3}>
    <aside className="pet-sidebar pet-sidebar-sticky">
      <h5 className="fw-bold mb-3">Filtrar tienda</h5>
      <Form.Control
        id="catalogo-busqueda"
        type="search"
        autoComplete="off"
        placeholder="Buscar por nombre o descripción..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      {/* Selector y botones de categoría + ordenamiento por precio */}
    </aside>
  </Col>

  {/* Columna derecha: Grilla responsiva col-12 / md-6 / lg-4 */}
  <Col xs={12} lg={9}>
    <Row className="g-4">
      {productosFiltrados.map((producto) => (
        <Col key={producto.id} xs={12} md={6} lg={4}>
          <Producto producto={producto} onAgregarAlCarrito={onAgregarAlCarrito} />
        </Col>
      ))}
    </Row>
  </Col>
</Row>
```

> **[INSERTAR CAPTURA 1]:** Vista del catálogo en escritorio (Split Hero + Sidebar izquierdo + grilla de 3 columnas) y vista móvil desde DevTools (`Ctrl + Shift + M`, 1 columna y menú hamburguesa).

---

### 1.2 Validación de formularios en JavaScript (`IE1.2.2`)

Los tres formularios de la aplicación (**Contacto**, **Login** y **Panel Admin CRUD**) desactivan la validación nativa del navegador (`<Form noValidate onSubmit={handleSubmit}>`) para implementar validación controlada en JavaScript cumpliendo con:
1. **Etiquetas asociadas (`label`):** vínculo explícito entre `<Form.Label htmlFor="...">` e `id` del `<Form.Control>`.
2. **Atributos de apoyo:** `autoComplete` (`name`, `email`, `current-password`, `off`), `type` semántico (`email`, `password`, `number`) y `placeholder` orientativos.
3. **Estados controlados (`useState`):** cada input controla su `value` y `onChange`, junto a un estado `errores` por campo.
4. **Feedback visual accesible:** `isInvalid={Boolean(errores.campo)}` y `<Form.Control.Feedback type="invalid">` mostrando mensajes claros y específicos.

#### A) Formulario de Contacto (`src/pages/ContactoPage.jsx`)

```jsx
// Estados controlados de campos, errores de validación y alerta de confirmación
const [nombre, setNombre] = useState('');
const [email, setEmail] = useState('');
const [mensaje, setMensaje] = useState('');
const [errores, setErrores] = useState({});
const [exito, setExito] = useState(false);

const handleSubmit = (e) => {
  e.preventDefault(); // Evita recarga de la SPA
  const nuevosErrores = {};
  let valido = true;

  // 1. Nombre obligatorio y longitud máxima de 100 caracteres
  if (nombre.trim().length < 1) {
    nuevosErrores.nombre = 'El campo no puede estar vacío.';
    valido = false;
  } else if (nombre.length > 100) {
    nuevosErrores.nombre = 'Ingresa un nombre de máximo 100 caracteres.';
    valido = false;
  }

  // 2. Correo electrónico obligatorio con validación de formato mediante RegExp
  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email.trim().length < 1) {
    nuevosErrores.email = 'El campo no puede estar vacío.';
    valido = false;
  } else if (!formatoEmail.test(email.trim())) {
    nuevosErrores.email = 'Ingresa un correo electrónico válido.';
    valido = false;
  }

  // 3. Mensaje obligatorio y máximo 500 caracteres
  if (mensaje.trim().length < 1) {
    nuevosErrores.mensaje = 'El campo no puede estar vacío.';
    valido = false;
  } else if (mensaje.length > 500) {
    nuevosErrores.mensaje = 'Ingresa un mensaje de máximo 500 caracteres.';
    valido = false;
  }

  setErrores(nuevosErrores);

  if (valido) {
    setExito(true);
    setNombre('');
    setEmail('');
    setMensaje('');
  } else {
    setExito(false);
  }
};
```

```jsx
// Ejemplo de campo con label asociado, autoComplete, placeholder y feedback de error
<Form.Group className="mb-3">
  <Form.Label htmlFor="contacto-email" className="fw-bold" style={{ color: '#23201D' }}>
    Correo electrónico
  </Form.Label>
  <Form.Control
    id="contacto-email"
    name="email"
    type="email"
    autoComplete="email"
    placeholder="correo@ejemplo.cl"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    isInvalid={Boolean(errores.email)}
  />
  <Form.Control.Feedback type="invalid">{errores.email}</Form.Control.Feedback>
</Form.Group>
```

#### B) Validaciones en Login (`LoginPage.jsx`) y CRUD de Productos (`AdminPage.jsx`)

* **Login (`/login`):** valida correo electrónico válido y contraseña mínima de 4 caracteres antes de ejecutar `POST /api/auth/login` con Axios; utiliza `autoComplete="email"` y `autoComplete="current-password"`.
* **Panel Admin (`/admin`):** valida nombre (mínimo 2 caracteres), precio numérico `> 0`, stock entero `>= 0` (`Number.isInteger`) e imagen obligatoria antes de enviar `POST` o `PUT` a `/api/productos`. Además, diferencia errores reales del servidor (`400`, `401`, `403`, mostrando alerta roja sin alterar el estado) de fallos de conexión (`!error.response`).

```jsx
// src/pages/AdminPage.jsx — Validación controlada previa a la petición Axios
const validarFormulario = () => {
  const nuevosErrores = {};

  if (!form.nombre.trim()) {
    nuevosErrores.nombre = 'El nombre del producto es obligatorio.';
  } else if (form.nombre.trim().length < 2) {
    nuevosErrores.nombre = 'El nombre debe tener al menos 2 caracteres.';
  }

  const precioNum = Number(form.precio);
  if (form.precio === '' || Number.isNaN(precioNum) || precioNum <= 0) {
    nuevosErrores.precio = 'Ingresa un precio válido mayor a 0.';
  }

  const stockNum = Number(form.stock);
  if (form.stock === '' || Number.isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
    nuevosErrores.stock = 'Ingresa un stock entero mayor o igual a 0.';
  }

  if (!form.imagen.trim()) {
    nuevosErrores.imagen = 'La ruta o URL de la imagen es obligatoria.';
  }

  setErrores(nuevosErrores);
  return Object.keys(nuevosErrores).length === 0;
};
```

> **[INSERTAR CAPTURA 2]:** Formulario de `/contacto` o `/admin` evidenciando los mensajes de error en rojo debajo de los campos inválidos.

---

## Sección 2: Flujo de Trabajo Colaborativo (`IE1.3.2 — 7 %`)

El proyecto se organiza en un **monorepo colaborativo público en GitHub** (`https://github.com/JoahquinMorales/petstore-react-sumativa2`) con **4 colaboradores activos**, separando claramente el frontend React en la raíz (`src/`, `public/`) y el backend Spring Boot en `backend/`.

### 2.1 Estrategia de ramas, commits significativos y resolución de Pull Requests

1. **Rama principal (`main`):** mantiene la versión estable e integrada para todo el equipo y la evaluación final.
2. **Desarrollo en ramas y Pull Requests:** las mejoras mayores de arquitectura Java, integración Fullstack, documentación y dependencias se trabajaron en una rama paralela (`appmod/java-upgrade-20261210134812`) y se integraron a `main` mediante **3 Pull Requests fusionados (`PR #1`, `PR #2`, `PR #3`)**.
3. **Resolución de conflictos:** durante el PR #1 se resolvió un conflicto real en `README.md` mediante `git merge origin/main -X ours`, manteniendo el historial trazable sin sobrescribir aportes de otros integrantes.
4. **Aportes colaborativos con commits descriptivos:**
   * `JoahquinMorales`: integración Fullstack, sincronización de las 23 imágenes nuevas en `DataInitializer.java`, rediseño editorial 60-30-10 y limpieza final de archivos sin uso.
   * `bherrera01`: incorporación de las 23 imágenes individuales de productos en `public/assets/` y configuración de `pom.xml` / `.vscode/launch.json`.
   * `NA-D3` (Sergio Moya): manejo real de errores `400`/`401`/`403` en `AdminPage.jsx`, integración de `POST /api/auth/logout`, persistencia del carrito en `localStorage` y ampliación de la suite a **34 pruebas unitarias en Jest**.
5. **Higiene del repositorio (`.gitignore`):** excluye `node_modules/`, `build/`, `coverage/`, `backend/target*`, `backend/petstore.db` y `entregables_zip/`, y se eliminaron archivos temporales o de plantilla sin uso (`src/App.css`, `src/logo.svg`, `.github/modernize`, `backend/target-java25-validation`).

### 2.2 Evidencias del repositorio GitHub

> **[INSERTAR CAPTURA 3]:** Portada del repositorio en GitHub mostrando estado `Public`, estructura `src/` + `backend/` y sección **Contributors (4)**.
>
> **[INSERTAR CAPTURA 4]:** Historial de commits (`Commits`) mostrando los aportes y mensajes descriptivos de los distintos integrantes del equipo.
>
> **[INSERTAR CAPTURA 5]:** Pestaña `Pull requests -> Closed` mostrando los Pull Requests fusionados (*Merged*) hacia `main` y la vista de ramas (`Branches`).

---

## Sección 3: Arquitectura Backend y Persistencia (`IE3.1.2 — 10 %`)

### 3.1 Arquitectura en capas en Spring Boot

El backend fue desarrollado con **Maven** y **Spring Boot 3.5.16**, aplicando separación en capas desacopladas dentro del paquete `com.petstore.backend`:

```mermaid
flowchart LR
    React["Frontend React (Axios + Bearer Token)"] -->|HTTP REST JSON| WebConfig["Config: WebConfig (CORS) + AuthInterceptor"]
    WebConfig --> Controller["Controller: ProductoController / AuthController"]
    Controller --> Service["Service: ProductoService / AuthService"]
    Service --> Repository["Repository: ProductoRepository / UsuarioRepository (Spring Data JPA)"]
    Repository --> SQLite[("SQLite: backend/petstore.db")]
```

| Capa (`com.petstore.backend.*`) | Clases | Responsabilidad |
| :--- | :--- | :--- |
| **`config`** | `WebConfig`, `AuthInterceptor`, `DataInitializer` | Configura CORS para `http://localhost:3000`, intercepta escrituras (`POST`/`PUT`/`DELETE`) validando token Bearer + rol `ADMIN`, y precarga automáticamente **30 productos** (con sus 30 imágenes sincronizadas) y **2 usuarios** (`ADMIN` y `CLIENTE`) en SQLite. |
| **`controller`** | `ProductoController`, `AuthController` | Endpoints REST `/api/productos` (`GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}`) y `/api/auth` (`POST /login`, `POST /logout`) con respuestas HTTP estándar (`200`, `201`, `400`, `401`, `403`, `404`). |
| **`service`** | `ProductoService`, `AuthService` | Lógica de negocio del CRUD (valores por defecto y actualización controlada) y seguridad con tokens firmados con **HMAC-SHA256**, extracción de rol y cierre de sesión. |
| **`repository`** | `ProductoRepository`, `UsuarioRepository` | Extienden `JpaRepository<T, Long>` para persistencia automática con Spring Data JPA y consulta derivada `findByEmail(String email)`. |
| **`model`** | `Producto`, `Usuario` | Entidades JPA mapeadas a las tablas `productos` y `usuarios` de SQLite con anotaciones **Lombok**. |

---

### 3.2 Mapeo objeto-relacional (JPA) y anotaciones Lombok

Las entidades emplean **Jakarta Persistence (JPA)** para el mapeo relacional y **Lombok 1.18.46** para reducir el código repetitivo (*getters*, *setters*, constructores, `equals`, `hashCode`, `toString`, patrón *Builder* e inyección por constructor mediante `@RequiredArgsConstructor`):

```java
// backend/src/main/java/com/petstore/backend/model/Producto.java
@Entity
@Table(name = "productos")
@Data                // Lombok: genera getters, setters, toString, equals y hashCode
@NoArgsConstructor   // Lombok: constructor sin argumentos exigido por JPA/Hibernate
@AllArgsConstructor  // Lombok: constructor completo
@Builder             // Lombok: patrón Builder utilizado en DataInitializer
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nombre;

    @Column(length = 500)
    private String descripcion;

    @Column(nullable = false)
    private Double precio;

    @Column(length = 100)
    private String categoria;

    @Column(nullable = false)
    private Integer stock;

    @JsonProperty("imagen")
    @JsonAlias("imagenUrl")
    @Column(name = "imagen_url", length = 300)
    private String imagenUrl;
}
```

De igual manera, `Usuario.java` mapea la tabla `usuarios` con restricción única en `email` (`@Column(nullable = false, unique = true)`) y campo `rol` (`ADMIN` / `CLIENTE`).

---

### 3.3 Seguridad REST y Control de Acceso

* **`AuthService.java`:** valida credenciales en SQLite y emite un token firmado con **HMAC-SHA256** (`Base64(email|rol|timestamp).firma`). Además expone `obtenerRol(token)` y `cerrarSesion(token)` para invalidar sesiones activas.
* **`AuthInterceptor.java`:** permite lecturas públicas (`GET` / `OPTIONS`) en `/api/productos`, pero exige autenticación y rol `ADMIN` para `POST`, `PUT` y `DELETE`:
  * Token ausente o inválido → **`401 Unauthorized`**.
  * Token válido con rol distinto de `ADMIN` (ej. `CLIENTE`) → **`403 Forbidden`**.

---

### 3.4 Configuración de la base de datos SQLite

En `backend/pom.xml` se configuraron `spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `lombok`, `sqlite-jdbc` (`3.46.1.3`) y `hibernate-community-dialects`. La conexión persistente a `petstore.db` se define en `backend/src/main/resources/application.properties`:

```properties
# Puerto del servidor embebido Tomcat
server.port=8080

# Configuración de base de datos local SQLite
spring.datasource.url=jdbc:sqlite:petstore.db
spring.datasource.driver-class-name=org.sqlite.JDBC
spring.datasource.hikari.maximum-pool-size=1

# Configuración de JPA / Hibernate con SQLiteDialect
spring.jpa.database-platform=org.hibernate.community.dialect.SQLiteDialect
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

* `hikari.maximum-pool-size=1` previene bloqueos de escritura concurrente en SQLite.
* `ddl-auto=update` sincroniza automáticamente el esquema de tablas desde las entidades JPA.
* `DataInitializer` (`CommandLineRunner`) asegura la precarga de los **30 productos** con sus imágenes actualizadas y las 2 cuentas (`admin@petstore.cl` / `admin123` y `cliente@petstore.cl` / `cliente123`) sin duplicar registros existentes.

> **[INSERTAR CAPTURA 6]:** Consola de Spring Boot iniciando en puerto 8080 (`Tomcat started on port 8080`) junto con la respuesta JSON de `GET http://localhost:8080/api/productos` o el contenido de `petstore.db`.

---

## Anexo: Checklist de Capturas antes de Exportar a PDF

Copia este documento a **Word** o **Google Docs** (o expórtalo con *Markdown PDF* en VS Code), agrega una portada y reemplaza los 6 espacios `[INSERTAR CAPTURA X]`:

1. **Captura 1 (Sección 1.1):** Catálogo en escritorio (Split Hero + Sidebar + 3 columnas) y vista móvil en DevTools (1 columna + menú hamburguesa).
2. **Captura 2 (Sección 1.2):** Formulario `/contacto` o `/admin` mostrando los errores de validación en rojo.
3. **Captura 3 (Sección 2.2):** Portada del repositorio GitHub (`Public`, `src/`, `backend/`, `Contributors 4`).
4. **Captura 4 (Sección 2.2):** Historial de commits en GitHub (`Commits`).
5. **Captura 5 (Sección 2.2):** Pull Requests fusionados (*Merged*) en GitHub (`Pull requests -> Closed`).
6. **Captura 6 (Sección 3.4):** Consola de Spring Boot en puerto 8080 + respuesta JSON de `http://localhost:8080/api/productos` (o tablas de `petstore.db`).
