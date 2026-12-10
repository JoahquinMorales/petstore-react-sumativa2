# Informe Técnico de Implementación — PetStore Fullstack

**Asignatura:** Desarrollo Fullstack II — Examen Final Transversal  
**Proyecto:** PetStore (Tienda de Productos Ecológicos para Mascotas)  
**Stack Tecnológico:** React 19 + React-Bootstrap + React-Router + Axios + Jest | Spring Boot 3.3.5 + Maven + Lombok + Spring Data JPA + SQLite  
**Integrantes:** Joaquín Morales, Benjamín Herrera, Sergio Moya, Oswalys Carmona  
**Repositorio GitHub:** `https://github.com/JoahquinMorales/petstore-react-sumativa2`

---

## Sección 1: Interfaz y Validaciones (`IE1.1.2 — 5 %` y `IE1.2.2 — 5 %`)

### 1.1 Maquetación semántica y diseño responsivo con React-Bootstrap (`IE1.1.2`)

La interfaz de usuario se estructuró siguiendo **HTML5 semántico** y el principio *mobile-first* mediante los componentes y el sistema de grillas de **React-Bootstrap** (`Container`, `Row`, `Col`, `Navbar`, `Card`, `Table`, `Form`, `Alert`).

* **Estructura semántica principal (`src/App.js` y `src/components/Header.jsx`):**
  * `<header>` fijo (`sticky-top`) con `<Navbar expand="lg">` que colapsa automáticamente en menú hamburguesa en dispositivos móviles.
  * `<main style={{ flex: 1 }}>` que aloja las vistas renderizadas dinámicamente por `react-router-dom`.
  * `<footer>` anclado al pie de página mediante Flexbox (`minHeight: '100vh'`, `flexDirection: 'column'`).
* **Sistema de grillas responsivo (`src/pages/CatalogoPage.jsx` y `src/pages/AdminPage.jsx`):**
  * En el catálogo se utiliza `<Row className="g-4">` con columnas `<Col xs={12} md={6} lg={4}>`, logrando **1 columna en móvil**, **2 columnas en tablet** y **3 columnas en escritorio**.
  * El buscador y el selector de categorías se distribuyen en `<Col xs={12} md={8}>` y `<Col xs={12} md={4}>`.
  * En el panel de administración (`/admin`) el formulario ocupa `<Col xs={12} lg={4}>` y la tabla de inventario `<Col xs={12} lg={8}>` con `<Table responsive>` para evitar desbordes horizontales en pantallas pequeñas.

```jsx
// src/pages/CatalogoPage.jsx — Grilla responsiva con React-Bootstrap
<Row className="g-4">
  {productosFiltrados.map((producto) => (
    <Col key={producto.id} xs={12} md={6} lg={4}>
      <Producto
        producto={producto}
        onAgregarAlCarrito={onAgregarAlCarrito}
      />
    </Col>
  ))}
</Row>
```

> **[INSERTAR CAPTURA 1]:** Vista del catálogo en escritorio (3 columnas) y vista móvil desde DevTools (1 columna + menú colapsable).

---

### 1.2 Lógica de validación de formularios en JavaScript (`IE1.2.2`)

Todos los formularios del sistema (`ContactoPage.jsx`, `LoginPage.jsx` y `AdminPage.jsx`) implementan:
1. **Estados controlados** mediante `useState` (cada campo sincroniza `value` y `onChange`).
2. **Accesibilidad y apoyo al usuario:** etiquetas `<Form.Label htmlFor="...">` asociadas al `id` del campo, atributos `autoComplete` (`name`, `email`, `current-password`, `off`) y `placeholder` descriptivos.
3. **Validación controlada en JavaScript** (`<Form noValidate onSubmit={handleSubmit}>`) con mensajes de error específicos por campo mediante `isInvalid` y `<Form.Control.Feedback type="invalid">`.

#### Ejemplo comentado — Formulario de Contacto (`src/pages/ContactoPage.jsx`)

```jsx
const handleSubmit = (e) => {
  e.preventDefault(); // Evita recarga de la SPA
  const nuevosErrores = {};
  let valido = true;

  // 1. Validación de nombre obligatorio y longitud máxima (100 caracteres)
  if (nombre.trim().length < 1) {
    nuevosErrores.nombre = 'El campo no puede estar vacío.';
    valido = false;
  } else if (nombre.length > 100) {
    nuevosErrores.nombre = 'Ingresa un nombre de máximo 100 caracteres.';
    valido = false;
  }

  // 2. Validación de formato de correo electrónico mediante expresión regular
  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email.trim().length < 1) {
    nuevosErrores.email = 'El campo no puede estar vacío.';
    valido = false;
  } else if (!formatoEmail.test(email.trim())) {
    nuevosErrores.email = 'Ingresa un correo electrónico válido.';
    valido = false;
  }

  // 3. Validación de mensaje obligatorio y límite de 500 caracteres
  if (mensaje.trim().length < 1) {
    nuevosErrores.mensaje = 'El campo no puede estar vacío.';
    valido = false;
  } else if (mensaje.length > 500) {
    nuevosErrores.mensaje = 'Ingresa un mensaje de máximo 500 caracteres.';
    valido = false;
  }

  setErrores(nuevosErrores);

  // Si todas las reglas pasan, muestra confirmación y reinicia estados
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

#### Ejemplo comentado — Validación en Login y CRUD de Productos (`LoginPage.jsx` y `AdminPage.jsx`)

* **Login (`/login`):** valida formato de correo y contraseña mínima de 4 caracteres antes de invocar `POST /api/auth/login` con Axios.
* **Panel Admin (`/admin`):** valida nombre (mínimo 2 caracteres), precio numérico `> 0`, stock entero `>= 0` y ruta/URL de imagen obligatoria antes de enviar `POST` o `PUT` a `/api/productos`.

> **[INSERTAR CAPTURA 2]:** Formulario de Contacto o Admin mostrando los mensajes de validación en rojo (`Form.Control.Feedback`).

---

## Sección 2: Flujo de Trabajo Colaborativo (`IE1.3.2 — 7 %`)

El proyecto se gestiona en un **monorepo estructurado en GitHub** que contiene el frontend React en la raíz y el backend Spring Boot en la carpeta `backend/`.

### 2.1 Estrategia de ramas y Pull Requests

* **`main`:** rama principal estable con la versión integrada lista para despliegue/evaluación.
* **Ramas de trabajo (`feature/...`):** cada nueva funcionalidad o mejora (por ejemplo `feature/integracion-fullstack-seguridad`) se desarrolla en una rama independiente y luego se integra hacia `main` mediante un **Pull Request (PR)** revisado.
* **Exclusiones (`.gitignore`):** se excluyen artefactos pesados o locales como `node_modules/`, `build/`, `coverage/` y `backend/target/`.

### 2.2 Evidencia del repositorio GitHub

> **[INSERTAR CAPTURA 3]:** Historial de commits en GitHub (`Commits`) mostrando los mensajes descriptivos y autores del equipo.
>
> **[INSERTAR CAPTURA 4]:** Listado de ramas (`Branches`) y Pull Request resuelto/fusionado (`Pull Requests -> Closed/Merged`) hacia `main`.

---

## Sección 3: Arquitectura Backend y Persistencia (`IE3.1.2 — 10 %`)

### 3.1 Arquitectura en capas en Spring Boot

El backend está desarrollado con **Maven**, **Java 17** y **Spring Boot 3.3.5**, organizado en capas desacopladas con responsabilidades bien definidas:

```mermaid
flowchart LR
    React["Frontend React (Axios + Bearer Token)"] -->|HTTP REST JSON| WebConfig["WebConfig (CORS + AuthInterceptor)"]
    WebConfig --> Controller["Controller Layer (ProductoController / AuthController)"]
    Controller --> Service["Service Layer (ProductoService / AuthService)"]
    Service --> Repository["Repository Layer (Spring Data JPA)"]
    Repository --> DB[("Base de datos SQLite (petstore.db)")]
```

1. **Capa de Configuración y Seguridad (`config/`):**
   * `WebConfig`: habilita CORS para `http://localhost:3000` (`GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`) y registra `AuthInterceptor` sobre `/api/productos/**`.
   * `AuthInterceptor`: permite lecturas públicas (`GET`) y exige un token `Authorization: Bearer <token>` válido con rol `ADMIN` para operaciones de escritura (`POST`, `PUT`, `DELETE`), respondiendo `401 Unauthorized` si falta o es inválido y `403 Forbidden` si el rol no es `ADMIN`.
   * `DataInitializer`: implementa `CommandLineRunner` para precargar automáticamente 30 productos ecológicos y 2 usuarios (`admin@petstore.cl` con rol `ADMIN` y `cliente@petstore.cl` con rol `CLIENTE`) al arrancar la aplicación.
2. **Capa de Controladores (`controller/`):**
   * `ProductoController` (`/api/productos`): expone `GET /`, `GET /{id}`, `POST /`, `PUT /{id}` y `DELETE /{id}` con validación de entrada y códigos HTTP estándar (`200`, `201`, `400`, `404`).
   * `AuthController` (`/api/auth`): expone `POST /api/auth/login` y `POST /api/auth/logout`.
3. **Capa de Servicios (`service/`):**
   * `ProductoService`: encapsula la lógica de negocio del CRUD (valores por defecto de stock/categoría, actualización controlada y verificación de existencia al eliminar).
   * `AuthService`: autentica contra SQLite, emite tokens firmados criptográficamente con **HMAC-SHA256** (`email|rol|timestamp`), extrae el rol y gestiona el cierre de sesión.
4. **Capa de Repositorios (`repository/`):**
   * `ProductoRepository` y `UsuarioRepository` extienden `JpaRepository`, heredando las operaciones CRUD y consultas derivadas como `findByEmail(String email)`.

---

### 3.2 Mapeo objeto-relacional (JPA) y uso de Lombok

Las entidades (`Producto` y `Usuario`) mapean directamente a tablas de SQLite mediante anotaciones estándar de **Jakarta Persistence (JPA)** y reducen el código repetitivo (*boilerplate*) gracias a **Lombok**:

* `@Entity` y `@Table(name = "productos")`: vinculan la clase Java con la tabla relacional.
* `@Id` y `@GeneratedValue(strategy = GenerationType.IDENTITY)`: clave primaria autoincremental.
* `@Column(nullable = false, length = ...)`: restricciones de integridad en columnas.
* **Lombok (`@Data`, `@NoArgsConstructor`, `@AllArgsConstructor`, `@Builder`, `@RequiredArgsConstructor`):** genera automáticamente getters, setters, `equals`, `hashCode`, `toString`, constructores y patrón Builder en tiempo de compilación.

```java
// backend/src/main/java/com/petstore/backend/model/Producto.java
@Entity
@Table(name = "productos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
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

---

### 3.3 Configuración de la base de datos SQLite

En `backend/pom.xml` se incorporaron `sqlite-jdbc` y `hibernate-community-dialects`, y en `backend/src/main/resources/application.properties` se configuró la persistencia local en el archivo `petstore.db`:

```properties
server.port=8080
spring.datasource.url=jdbc:sqlite:petstore.db
spring.datasource.driver-class-name=org.sqlite.JDBC
spring.datasource.hikari.maximum-pool-size=1

spring.jpa.database-platform=org.hibernate.community.dialect.SQLiteDialect
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

El parámetro `hikari.maximum-pool-size=1` evita bloqueos de escritura concurrente propios de SQLite, mientras que `ddl-auto=update` sincroniza automáticamente el esquema de tablas a partir de las entidades JPA.

> **[INSERTAR CAPTURA 5]:** Consola de Spring Boot iniciando en puerto 8080 (`Tomcat started on port 8080`) junto con la tabla `productos` y `usuarios` en SQLite (`petstore.db`).
