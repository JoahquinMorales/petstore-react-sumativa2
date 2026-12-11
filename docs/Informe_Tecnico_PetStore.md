# Informe Técnico de Implementación — PetStore Fullstack

**Asignatura:** Desarrollo Fullstack II — Examen Final Transversal  
**Proyecto:** PetStore (Plataforma E-Commerce de Productos Ecológicos para Mascotas)  
**Stack Tecnológico:**  
* **Frontend:** React 19, React-Bootstrap 2.10, React-Router DOM 6, Axios, Jest + React Testing Library (**30 pruebas unitarias**)  
* **Backend:** Spring Boot 3.5.16, Maven, Lombok 1.18.46, Spring Data JPA, Hibernate SQLiteDialect, **SQLite**  

**Equipo de Desarrollo:** Joaquín Morales, Benjamín Herrera, Sergio Moya, Oswalys Carmona  
**Repositorio GitHub:** `https://github.com/JoahquinMorales/petstore-react-sumativa2`

---

## Tabla de Contenidos
1. [Sección 1: Interfaz y Validaciones (`IE1.1.2` y `IE1.2.2`)](#sección-1-interfaz-y-validaciones-ie112--5--y-ie122--5-)
2. [Sección 2: Flujo de Trabajo Colaborativo (`IE1.3.2`)](#sección-2-flujo-de-trabajo-colaborativo-ie132--7-)
3. [Sección 3: Arquitectura Backend y Persistencia (`IE3.1.2`)](#sección-3-arquitectura-backend-y-persistencia-ie312--10-)
4. [Resumen de Evidencias y Capturas Requeridas](#anexo-checklist-de-capturas-antes-de-exportar-a-pdf)

---

## Sección 1: Interfaz y Validaciones (`IE1.1.2 — 5 %` y `IE1.2.2 — 5 %`)

### 1.1 Maquetación semántica y diseño responsivo con React-Bootstrap (`IE1.1.2`)

La aplicación SPA se diseñó aplicando **HTML5 semántico** y enfoque *mobile-first* mediante los componentes y el sistema de grillas de **React-Bootstrap**, complementado con variables CSS personalizadas en `src/index.css` (paleta corporativa verde bosque `#2D5A27`, acento ámbar `#E6A100` y tipografía `Plus Jakarta Sans`).

#### Estructura semántica principal (`src/App.js` y `src/components/Header.jsx`)
* **`<header className="sticky-top pet-header">`:** barra de navegación superior fija con `<Navbar expand="lg">` que colapsa automáticamente en menú hamburguesa en dispositivos móviles. Agrupa los enlaces principales (`Catálogo`, `Contacto`), el menú desplegable de cuenta (`<NavDropdown>` con `Iniciar sesión`, `Panel Admin` y `Cerrar sesión`) y el indicador en vivo del carrito (`🛒 Carrito (N)`).
* **`<main style={{ flex: 1 }}>`:** contenedor principal que renderiza dinámicamente la vista activa mediante `<Routes>` de `react-router-dom`, sin recargas de página.
* **`<ToastContainer>` / `<Toast>`:** notificaciones flotantes en la esquina inferior derecha que confirman el agregado al carrito y se ocultan automáticamente a los 2,5 segundos sin desplazar el layout.
* **`<footer className="pet-footer">`:** pie de página semántico fijado al fondo mediante Flexbox (`minHeight: '100vh'`, `flexDirection: 'column'`).

#### Sistema de grillas y adaptabilidad (`CatalogoPage.jsx`, `AdminPage.jsx`, `CarritoPage.jsx`)
* **Catálogo de 30 productos (`src/pages/CatalogoPage.jsx`):**
  * Barra de búsqueda, filtro por categoría y ordenamiento por precio organizados con `<Row className="g-3">` y columnas `<Col xs={12} md={6}>` + dos `<Col xs={12} sm={6} md={3}>`.
  * Grilla de productos con `<Row className="g-4">` y `<Col xs={12} md={6} lg={4}>`, adaptándose automáticamente a **1 columna en móvil**, **2 columnas en tablet** y **3 columnas en escritorio**.
* **Panel de Administración (`src/pages/AdminPage.jsx`):**
  * Tarjetas KPI superiores (`Total de productos`, `Categorías activas`, `Unidades en stock`) en `<Col xs={12} sm={4}>`.
  * Formulario CRUD en `<Col xs={12} lg={4}>` y tabla de inventario en `<Col xs={12} lg={8}>` usando `<Table responsive hover>` para desplazamiento horizontal limpio en móviles.

```jsx
// src/pages/CatalogoPage.jsx — Grilla responsiva y barra de filtros en React-Bootstrap
<div className="pet-filter-bar mb-4">
  <Row className="g-3 align-items-center">
    <Col xs={12} md={6}>
      <Form.Label htmlFor="catalogo-busqueda" className="visually-hidden">
        Buscar producto
      </Form.Label>
      <Form.Control
        id="catalogo-busqueda"
        type="search"
        autoComplete="off"
        placeholder="Buscar por nombre o descripción..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
    </Col>
    <Col xs={12} sm={6} md={3}>
      <Form.Select
        id="catalogo-categoria"
        aria-label="Filtrar por categoría"
        value={categoriaSeleccionada}
        onChange={(e) => setCategoriaSeleccionada(e.target.value)}
      >
        {categorias.map((cat) => (
          <option key={cat} value={cat}>
            {cat === 'Todas' ? 'Todas las categorías' : cat}
          </option>
        ))}
      </Form.Select>
    </Col>
    <Col xs={12} sm={6} md={3}>
      <Form.Select
        id="catalogo-orden"
        aria-label="Ordenar por precio"
        value={ordenPrecio}
        onChange={(e) => setOrdenPrecio(e.target.value)}
      >
        <option value="destacados">Ordenar: Destacados</option>
        <option value="menor">Precio: Menor a mayor</option>
        <option value="mayor">Precio: Mayor a menor</option>
      </Form.Select>
    </Col>
  </Row>
</div>

<Row className="g-4">
  {productosFiltrados.map((producto) => (
    <Col key={producto.id} xs={12} md={6} lg={4}>
      <Producto producto={producto} onAgregarAlCarrito={onAgregarAlCarrito} />
    </Col>
  ))}
</Row>
```

> **[INSERTAR CAPTURA 1]:** Vista del catálogo en escritorio (3 columnas con buscador/filtros) y vista móvil desde DevTools (`Ctrl + Shift + M`, 1 columna y menú hamburguesa).

---

### 1.2 Validación de formularios en JavaScript (`IE1.2.2`)

Todos los formularios de la plataforma (**Contacto**, **Login** y **Administración CRUD**) desactivan la validación nativa genérica (`<Form noValidate onSubmit={handleSubmit}>`) para implementar **validaciones controladas en JavaScript** con:
1. **Etiquetas asociadas (`label`):** cada `<Form.Label htmlFor="...">` se vincula explícitamente al `id` del `<Form.Control>` para accesibilidad y soporte de lectores de pantalla.
2. **Atributos de apoyo:** `autoComplete` (`name`, `email`, `current-password`, `off`), `type` semántico (`email`, `password`, `number`) y `placeholder` descriptivos.
3. **Estados controlados (`useState`):** el valor de cada campo y el objeto `errores` se gestionan en el estado de React.
4. **Mensajes de error específicos:** se muestran en tiempo real bajo cada campo inválido usando `isInvalid={Boolean(errores.campo)}` y `<Form.Control.Feedback type="invalid">`.

#### A) Formulario de Contacto (`src/pages/ContactoPage.jsx`)

```jsx
// Estados controlados para los campos, errores de validación y confirmación
const [nombre, setNombre] = useState('');
const [email, setEmail] = useState('');
const [mensaje, setMensaje] = useState('');
const [errores, setErrores] = useState({});
const [exito, setExito] = useState(false);

const handleSubmit = (e) => {
  e.preventDefault(); // Evita recarga de la SPA
  const nuevosErrores = {};
  let valido = true;

  // Regla 1: Nombre obligatorio y máximo 100 caracteres
  if (nombre.trim().length < 1) {
    nuevosErrores.nombre = 'El campo no puede estar vacío.';
    valido = false;
  } else if (nombre.length > 100) {
    nuevosErrores.nombre = 'Ingresa un nombre de máximo 100 caracteres.';
    valido = false;
  }

  // Regla 2: Correo electrónico obligatorio con formato válido (RegExp)
  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email.trim().length < 1) {
    nuevosErrores.email = 'El campo no puede estar vacío.';
    valido = false;
  } else if (!formatoEmail.test(email.trim())) {
    nuevosErrores.email = 'Ingresa un correo electrónico válido.';
    valido = false;
  }

  // Regla 3: Mensaje obligatorio y máximo 500 caracteres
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
// Asociación de label + id, autoComplete, placeholder y feedback de error
<Form.Group className="mb-3">
  <Form.Label htmlFor="contacto-email" className="fw-bold" style={{ color: '#2D5A27' }}>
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

#### B) Formulario de Login (`src/pages/LoginPage.jsx`) y CRUD de Productos (`src/pages/AdminPage.jsx`)

* **Login (`/login`):** valida correo con expresión regular y contraseña mínima de 4 caracteres antes de invocar `POST /api/auth/login` mediante Axios, utilizando `autoComplete="email"` y `autoComplete="current-password"`.
* **Panel Admin (`/admin`):** valida antes de enviar `POST`/`PUT` a `/api/productos`:
  * `nombre`: obligatorio y mínimo 2 caracteres.
  * `precio`: numérico y estrictamente mayor a `0`.
  * `stock`: número entero mayor o igual a `0` (`Number.isInteger(stockNum) && stockNum >= 0`).
  * `imagen`: ruta o URL obligatoria.

```jsx
// src/pages/AdminPage.jsx — Validación previa al envío CRUD por Axios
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

> **[INSERTAR CAPTURA 2]:** Formulario de Contacto (`/contacto`) y/o Panel Admin (`/admin`) mostrando los mensajes de error en rojo debajo de los campos inválidos.

---

## Sección 2: Flujo de Trabajo Colaborativo (`IE1.3.2 — 7 %`)

El proyecto se gestiona en un **monorepo colaborativo público en GitHub** (`https://github.com/JoahquinMorales/petstore-react-sumativa2`) con **4 colaboradores activos** (`JoahquinMorales`, `bherrera01`, y el resto del equipo), organizando el frontend React en la raíz y el backend Spring Boot en `backend/`.

### 2.1 Estrategia de ramas y buenas prácticas

1. **Rama principal (`main`):** contiene la versión estable e integrada del proyecto lista para ejecutar y evaluar.
2. **Ramas de trabajo:** los cambios de mayor alcance (actualización del entorno Java, integración Fullstack con Spring Boot + SQLite, mejoras visuales y ampliación de la suite de tests) se desarrollaron en una rama paralela (`appmod/java-upgrade-20261210134812`) para no afectar directamente a `main`.
3. **Resolución de conflictos y Pull Requests:** al comparar la rama de trabajo contra `main`, se detectó un conflicto en `README.md` (editado en paralelo en `main`). Se resolvió integrando `origin/main` en la rama de trabajo (`git merge origin/main -X ours`), se publicó el commit actualizado y se completó el **Pull Request** hacia `main` mediante revisión y *merge*.
4. **Control de archivos excluidos (`.gitignore`):** se excluyen carpetas pesadas y artefactos generados (`node_modules/`, `build/`, `coverage/`, `backend/target*`, `backend/petstore.db`, `entregables_zip/`) para mantener un repositorio liviano y auditable.

### 2.2 Evidencias del repositorio GitHub

> **[INSERTAR CAPTURA 3]:** Vista principal del repositorio en GitHub mostrando `Public`, las carpetas `src/` y `backend/`, y la sección **Contributors (4)**.
>
> **[INSERTAR CAPTURA 4]:** Historial de commits (`Commits`) evidenciando mensajes descriptivos y aportes del equipo.
>
> **[INSERTAR CAPTURA 5]:** Pestaña `Pull requests` mostrando el Pull Request creado y fusionado (*Merged*) hacia `main` junto con la vista de ramas (`Branches`).

---

## Sección 3: Arquitectura Backend y Persistencia (`IE3.1.2 — 10 %`)

### 3.1 Arquitectura en capas en Spring Boot

El backend está estructurado con **Maven** y **Spring Boot 3.5.16**, aplicando separación estricta de responsabilidades en 5 paquetes:

```mermaid
flowchart LR
    React["Frontend React (Axios + Bearer Token)"] -->|HTTP REST JSON| WebConfig["Config: WebConfig (CORS) + AuthInterceptor"]
    WebConfig --> Controller["Controller: ProductoController / AuthController"]
    Controller --> Service["Service: ProductoService / AuthService"]
    Service --> Repository["Repository: ProductoRepository / UsuarioRepository (Spring Data JPA)"]
    Repository --> SQLite[("SQLite: backend/petstore.db")]
```

| Capa / Paquete | Clases principales | Responsabilidad |
| :--- | :--- | :--- |
| **Configuración (`config`)** | `WebConfig`, `AuthInterceptor`, `DataInitializer` | Configura CORS para `http://localhost:3000`, intercepta escrituras (`POST`/`PUT`/`DELETE`) validando token Bearer + rol `ADMIN`, y precarga automáticamente **30 productos** y **2 usuarios** (`ADMIN` y `CLIENTE`) en SQLite al arrancar. |
| **Controladores (`controller`)** | `ProductoController`, `AuthController` | Exponen los endpoints REST `/api/productos` (`GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}`) y `/api/auth` (`POST /login`, `POST /logout`) con códigos HTTP estándar (`200`, `201`, `400`, `401`, `403`, `404`). |
| **Servicios (`service`)** | `ProductoService`, `AuthService` | Lógica de negocio del inventario (valores por defecto de stock/categoría, actualización segura) y autenticación con emisión/validación de tokens firmados con **HMAC-SHA256**. |
| **Repositorios (`repository`)** | `ProductoRepository`, `UsuarioRepository` | Extienden `JpaRepository<T, Long>` para persistencia automática sin SQL manual, más consultas derivadas como `Optional<Usuario> findByEmail(String email)`. |
| **Modelo (`model`)** | `Producto`, `Usuario` | Entidades JPA mapeadas a las tablas `productos` y `usuarios` de SQLite usando anotaciones **Lombok**. |

---

### 3.2 Mapeo objeto-relacional (JPA) y uso de Lombok

Las entidades emplean anotaciones de **Jakarta Persistence (JPA)** para el mapeo relacional y **Lombok** (`1.18.46`) para eliminar código repetitivo (*getters*, *setters*, constructores, `equals`, `hashCode`, `toString` y patrón *Builder*):

```java
// backend/src/main/java/com/petstore/backend/model/Producto.java
@Entity
@Table(name = "productos")
@Data                // Lombok: getters, setters, toString, equals y hashCode
@NoArgsConstructor   // Lombok: constructor vacío requerido por JPA/Hibernate
@AllArgsConstructor  // Lombok: constructor con todos los campos
@Builder             // Lombok: patrón Builder usado en DataInitializer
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

De forma análoga, `Usuario.java` mapea la tabla `usuarios` con clave única en `email` (`@Column(nullable = false, unique = true)`) y campo `rol` (`ADMIN` / `CLIENTE`), mientras que los controladores y servicios utilizan `@RequiredArgsConstructor` de Lombok para inyección de dependencias por constructor.

---

### 3.3 Seguridad REST y Control de Acceso

* **`AuthService.java`:** valida credenciales contra la tabla `usuarios` en SQLite y genera un token firmado con **HMAC-SHA256** (`Base64(email|rol|timestamp).firma`).
* **`AuthInterceptor.java`:** permite lecturas públicas (`GET` / `OPTIONS`) en `/api/productos` y protege `POST`, `PUT` y `DELETE`:
  * Si falta el header `Authorization: Bearer <token>` o la firma es inválida → devuelve **`401 Unauthorized`**.
  * Si el token es válido pero el rol no es `ADMIN` (por ejemplo, `CLIENTE`) → devuelve **`403 Forbidden`**.

---

### 3.4 Configuración de la base de datos SQLite

En `backend/pom.xml` se declararon las dependencias `spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `lombok`, `sqlite-jdbc` (`3.46.1.3`) y `hibernate-community-dialects`. En `backend/src/main/resources/application.properties` se configuró la conexión persistente hacia `petstore.db`:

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

* `spring.datasource.hikari.maximum-pool-size=1` evita bloqueos de escritura concurrente propios de SQLite.
* `spring.jpa.hibernate.ddl-auto=update` crea y actualiza automáticamente las tablas `productos` y `usuarios` a partir de las entidades JPA.
* `DataInitializer` (`CommandLineRunner`) garantiza que al iniciar el servidor se precarguen los 30 productos ecológicos y las 2 cuentas de prueba sin duplicar registros existentes.

> **[INSERTAR CAPTURA 6]:** Terminal mostrando Spring Boot iniciado (`Tomcat started on port 8080`) junto con la respuesta JSON de `GET http://localhost:8080/api/productos` o el contenido de las tablas `productos` y `usuarios` en `petstore.db`.

---

## Anexo: Checklist de Capturas antes de Exportar a PDF

Antes de exportar este documento a **PDF** (desde Word, Google Docs o la extensión *Markdown PDF* de VS Code), reemplaza los 6 bloques `[INSERTAR CAPTURA X]` con:

1. **Captura 1 (Sección 1.1):** Catálogo en escritorio (3 columnas) + vista móvil en DevTools (1 columna y menú hamburguesa).
2. **Captura 2 (Sección 1.2):** Formulario de `/contacto` o `/admin` mostrando los errores de validación en rojo.
3. **Captura 3 (Sección 2.2):** Portada del repo en GitHub (`Public`, carpetas `src/` y `backend/`, `4 Contributors`).
4. **Captura 4 (Sección 2.2):** Historial de commits en GitHub (`Commits`).
5. **Captura 5 (Sección 2.2):** Pull Request fusionado (*Merged*) en GitHub (`Pull requests -> Closed`).
6. **Captura 6 (Sección 3.4):** Consola de Spring Boot en puerto 8080 + respuesta de `http://localhost:8080/api/productos` (o visor de `petstore.db`).
