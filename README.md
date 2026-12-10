# PetStore — Aplicación Web Fullstack (Examen Final Transversal — Desarrollo Fullstack II)

Plataforma de comercio electrónico ecológica para mascotas construida con arquitectura **Fullstack**:
* **Frontend:** React + React-Bootstrap (100 % responsivo) + React-Router + Axios + Jest / React Testing Library (**30 pruebas unitarias**).
* **Backend:** Spring Boot 3.3.5 (Maven, Java 17) + Lombok + Spring Data JPA + **SQLite** + autenticación por token Bearer firmado con HMAC-SHA256 y control de acceso basado en roles (`ADMIN` / `CLIENTE`).

---

## Equipo de Desarrollo
* **Joaquín Morales** — Arquitectura & Frontend
* **Benjamín Herrera** — Componentes & Gestión de Estado
* **Oswalys Carmona** — Diseño Responsivo & Maquetación
* **Sergio Moya** — Testing, QA & Backend

---

## Estructura del Proyecto

```text
petstore-react-sumativa2/
├── backend/                          # API REST Spring Boot + JPA + SQLite
│   ├── pom.xml                       # Dependencias Maven (Web, JPA, Lombok, SQLite)
│   └── src/main/
│       ├── java/com/petstore/backend/
│       │   ├── config/               # CORS (WebConfig), AuthInterceptor, DataInitializer
│       │   ├── controller/           # ProductoController, AuthController
│       │   ├── model/                # Entidades JPA + Lombok (Producto, Usuario)
│       │   ├── repository/           # ProductoRepository, UsuarioRepository
│       │   └── service/              # ProductoService, AuthService (HMAC-SHA256)
│       └── resources/
│           └── application.properties
├── src/                              # Aplicación SPA React
│   ├── components/                   # Header, Producto, RutaProtegida (auth + rol)
│   ├── pages/                        # CatalogoPage, DetalleProductoPage, CarritoPage,
│   │                                 # ContactoPage, LoginPage, AdminPage (CRUD)
│   ├── services/api.js               # Cliente Axios centralizado + interceptor Bearer
│   └── Tienda.test.js                # Suite de 30 pruebas unitarias en Jest
├── docs/
│   ├── Informe_Tecnico_PetStore.md   # Informe Técnico listo para exportar a PDF
│   └── Guion_Exposicion_En_Vivo.md   # Guion paso a paso para la defensa en vivo
└── scripts/
    └── empaquetar-entrega.ps1        # Script para generar los .zip sin node_modules/target
```

---

## Cómo ejecutar el proyecto en local

### 1. Levantar el Backend (Spring Boot — Puerto 8080)
Requiere **Java 17+** y **Maven**:
```powershell
cd backend
mvn spring-boot:run
```
Al iniciar, `DataInitializer` crea automáticamente las tablas en `backend/petstore.db` (SQLite) y precarga 6 productos y 2 usuarios:
* **Administrador:** `admin@petstore.cl` / `admin123` (rol `ADMIN`)
* **Cliente:** `cliente@petstore.cl` / `cliente123` (rol `CLIENTE`)

### 2. Levantar el Frontend (React — Puerto 3000)
En otra terminal, desde la raíz del proyecto:
```powershell
npm install
npm start
```
Se abrirá automáticamente en `http://localhost:3000`.

---

## Pruebas Unitarias (Jest)

```powershell
npm test -- --watchAll=false --verbose
```
Ejecuta las **30 pruebas unitarias** que validan componentes, navegación `react-router`, buscador/filtro por categoría, carrito, validaciones de formularios, login, rutas protegidas por sesión/rol, CRUD con Axios e interceptor de token.

---

## Endpoints REST principales (`http://localhost:8080/api`)

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Público | Autentica usuario y devuelve token Bearer + datos de sesión |
| `POST` | `/api/auth/logout` | Autenticado | Invalida el token en memoria |
| `GET` | `/api/productos` | Público | Lista todos los productos desde SQLite |
| `GET` | `/api/productos/{id}` | Público | Obtiene el detalle de un producto por ID |
| `POST` | `/api/productos` | `Bearer` + `ADMIN` | Crea un nuevo producto |
| `PUT` | `/api/productos/{id}` | `Bearer` + `ADMIN` | Actualiza un producto existente |
| `DELETE` | `/api/productos/{id}` | `Bearer` + `ADMIN` | Elimina un producto |

---

## Empaquetar entrega (`.zip` sin `node_modules` ni `target`)

Desde PowerShell en la raíz del proyecto:
```powershell
.\scripts\empaquetar-entrega.ps1
```
Generará `PetStore-Frontend.zip` y `PetStore-Backend.zip` listos para subir a la plataforma.
