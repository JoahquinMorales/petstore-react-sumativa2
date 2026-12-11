import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import Header from './components/Header';
import Producto from './components/Producto';
import RutaProtegida from './components/RutaProtegida';
import CatalogoPage from './pages/CatalogoPage';
import DetalleProductoPage from './pages/DetalleProductoPage';
import CarritoPage from './pages/CarritoPage';
import ContactoPage from './pages/ContactoPage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';
import { AppContent } from './App';
import { attachAuthToken } from './services/api';
import { listaProductos } from './data/productos';

// Mock global de Axios para evitar llamadas reales al backend Spring Boot
jest.mock('axios', () => {
    const mockAxios = {
        get: jest.fn(),
        post: jest.fn(),
        put: jest.fn(),
        delete: jest.fn(),
        interceptors: {
            request: { use: jest.fn() },
            response: { use: jest.fn() },
        },
    };
    mockAxios.create = jest.fn(() => mockAxios);
    return mockAxios;
});

const renderConRouter = (ui, { initialEntries = ['/'] } = {}) => {
    return render(
        <MemoryRouter
            initialEntries={initialEntries}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
            {ui}
        </MemoryRouter>
    );
};

describe('Suite de Pruebas Unitarias - PetStore SPA (Jest + RTL)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    // --- HEADER Y NAVEGACIÓN ---

    test('1. Renderiza el título del Header y los enlaces SPA de navegación', () => {
        renderConRouter(<Header carritoCount={0} />);

        expect(screen.getByText('PetStore 🐾')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Catálogo' })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: 'Contacto' })).toHaveAttribute('href', '/contacto');

        // Abre el menú desplegable "Cuenta" para verificar Iniciar sesión y Panel Admin
        fireEvent.click(screen.getByRole('button', { name: '👤 Cuenta' }));
        expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login');
        expect(screen.getByRole('link', { name: '⚙️ Panel Admin' })).toHaveAttribute('href', '/admin');
    });

    test('2. Muestra la cantidad correcta de productos en el enlace del carrito', () => {
        renderConRouter(<Header carritoCount={5} />);

        const enlaceCarrito = screen.getByRole('link', { name: '🛒 Carrito (5)' });
        expect(enlaceCarrito).toBeInTheDocument();
        expect(enlaceCarrito).toHaveAttribute('href', '/carrito');
    });

    test('3. Muestra el usuario autenticado y ejecuta onLogout al cerrar sesión', () => {
        const mockLogout = jest.fn();
        renderConRouter(
            <Header
                carritoCount={2}
                usuario={{ nombre: 'Admin PetStore', email: 'admin@petstore.cl', rol: 'ADMIN' }}
                onLogout={mockLogout}
            />
        );

        const menuUsuario = screen.getByRole('button', { name: '👤 Admin PetStore' });
        expect(menuUsuario).toBeInTheDocument();
        fireEvent.click(menuUsuario);

        expect(screen.getByRole('link', { name: '⚙️ Panel Admin' })).toHaveAttribute('href', '/admin');
        fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
        expect(mockLogout).toHaveBeenCalledTimes(1);
    });

    // --- PRODUCTO Y CATÁLOGO ---

    test('4. Renderiza nombre, precio formateado, imagen y enlace de detalle en Producto', () => {
        const productoMock = listaProductos[0];
        renderConRouter(<Producto producto={productoMock} onAgregarAlCarrito={jest.fn()} />);

        expect(screen.getByText('Arena para gatos')).toBeInTheDocument();
        expect(screen.getByText('$10.000')).toBeInTheDocument();
        const img = screen.getByAltText('Arena para gatos');
        expect(img).toHaveAttribute('src', '/assets/arena_gatos.png');
        expect(screen.getByRole('link', { name: 'Ver detalle' })).toHaveAttribute('href', '/producto/1');
    });

    test('5. Ejecuta el callback al hacer clic en "Agregar al carrito" en Producto', () => {
        const mockAgregar = jest.fn();
        const productoMock = listaProductos[1];
        renderConRouter(<Producto producto={productoMock} onAgregarAlCarrito={mockAgregar} />);

        fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));
        expect(mockAgregar).toHaveBeenCalledTimes(1);
        expect(mockAgregar).toHaveBeenCalledWith(productoMock);
    });

    test('6. CatalogoPage carga productos desde Axios y usa grilla responsiva col-12/md-6/lg-4', async () => {
        const productosBackend = [
            { id: 10, nombre: 'Rascador Ecológico', precio: 25000, imagen: '/assets/arena_gatos.png' },
            { id: 11, nombre: 'Collar Biodegradable', precio: 8990, imagen: '/assets/cama_perros1.png' },
        ];
        axios.get.mockResolvedValueOnce({ data: productosBackend });

        const { container } = renderConRouter(<CatalogoPage onAgregarAlCarrito={jest.fn()} />);

        expect(await screen.findByText('Rascador Ecológico')).toBeInTheDocument();
        expect(screen.getByText('Collar Biodegradable')).toBeInTheDocument();
        expect(axios.get).toHaveBeenCalledWith('/productos');

        const cols = container.querySelectorAll('.col-lg-4.col-md-6.col-12');
        expect(cols.length).toBe(2);
    });

    test('7. CatalogoPage utiliza fallback de productos locales si Axios falla', async () => {
        axios.get.mockRejectedValueOnce(new Error('Network Error'));

        renderConRouter(<CatalogoPage onAgregarAlCarrito={jest.fn()} />);

        expect(await screen.findByText(listaProductos[0].nombre)).toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: 'Agregar al carrito' }).length).toBe(
            listaProductos.length
        );
    });

    // --- DETALLE DE PRODUCTO (/producto/:id) ---

    test('8. DetalleProductoPage obtiene el ID desde useParams y permite agregar al carrito', async () => {
        const mockAgregar = jest.fn();
        const productoDetalle = {
            id: 3,
            nombre: 'Cama para perros',
            precio: 15000,
            imagen: '/assets/cama_perros1.png',
            categoria: 'Perros',
            descripcion: 'Cama ergonómica lavable',
            stock: 10,
        };
        axios.get.mockResolvedValueOnce({ data: productoDetalle });

        renderConRouter(
            <Routes>
                <Route
                    path="/producto/:id"
                    element={<DetalleProductoPage onAgregarAlCarrito={mockAgregar} />}
                />
            </Routes>,
            { initialEntries: ['/producto/3'] }
        );

        expect(await screen.findByText('Cama para perros')).toBeInTheDocument();
        expect(screen.getByText('Cama ergonómica lavable')).toBeInTheDocument();
        expect(axios.get).toHaveBeenCalledWith('/productos/3');

        fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));
        expect(mockAgregar).toHaveBeenCalledWith(productoDetalle);
    });

    test('9. DetalleProductoPage muestra mensaje cuando el producto no existe', async () => {
        axios.get.mockRejectedValueOnce(new Error('404 Not Found'));

        renderConRouter(
            <Routes>
                <Route
                    path="/producto/:id"
                    element={<DetalleProductoPage onAgregarAlCarrito={jest.fn()} />}
                />
            </Routes>,
            { initialEntries: ['/producto/9999'] }
        );

        expect(await screen.findByText('Producto no encontrado')).toBeInTheDocument();
    });

    // --- CARRITO DE COMPRAS (/carrito) ---

    test('10. CarritoPage muestra mensaje amigable cuando el carrito está vacío', () => {
        renderConRouter(
            <CarritoPage
                carrito={[]}
                onEliminarDelCarrito={jest.fn()}
                onVaciarCarrito={jest.fn()}
            />
        );

        expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Ver catálogo' })).toHaveAttribute('href', '/');
    });

    test('11. CarritoPage calcula subtotal y total en tiempo real con cantidades', () => {
        const items = [
            { id: 1, nombre: 'Arena para gatos', precio: 10000, cantidad: 2, imagen: '/assets/arena_gatos.png' },
            { id: 3, nombre: 'Cama para perros', precio: 15000, cantidad: 1, imagen: '/assets/cama_perros1.png' },
        ];

        renderConRouter(
            <CarritoPage
                carrito={items}
                onEliminarDelCarrito={jest.fn()}
                onVaciarCarrito={jest.fn()}
            />
        );

        expect(screen.getByText('Arena para gatos')).toBeInTheDocument();
        expect(screen.getByText('Cama para perros')).toBeInTheDocument();
        expect(screen.getByTestId('carrito-subtotal')).toHaveTextContent('$35.000');
        expect(screen.getByTestId('carrito-total')).toHaveTextContent('$35.000');
    });

    test('12. CarritoPage ejecuta onEliminarDelCarrito al presionar Eliminar', () => {
        const mockEliminar = jest.fn();
        const items = [
            { id: 1, nombre: 'Arena para gatos', precio: 10000, cantidad: 1 },
            { id: 2, nombre: 'Comida para gatos', precio: 35000, cantidad: 1 },
        ];

        renderConRouter(
            <CarritoPage
                carrito={items}
                onEliminarDelCarrito={mockEliminar}
                onVaciarCarrito={jest.fn()}
            />
        );

        const botonesEliminar = screen.getAllByRole('button', { name: 'Eliminar' });
        fireEvent.click(botonesEliminar[0]);

        expect(mockEliminar).toHaveBeenCalledTimes(1);
        expect(mockEliminar).toHaveBeenCalledWith(1);
    });

    test('13. CarritoPage finaliza la compra mostrando alerta de éxito y vaciando el carrito', () => {
        const mockVaciar = jest.fn();
        const items = [{ id: 1, nombre: 'Arena para gatos', precio: 10000, cantidad: 1 }];

        renderConRouter(
            <CarritoPage
                carrito={items}
                onEliminarDelCarrito={jest.fn()}
                onVaciarCarrito={mockVaciar}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'Finalizar compra' }));

        expect(mockVaciar).toHaveBeenCalledTimes(1);
        expect(
            screen.getByText('¡Compra finalizada con éxito! Gracias por preferir PetStore.')
        ).toBeInTheDocument();
    });

    test('14. App mantiene el estado del carrito al navegar hacia /carrito y permite eliminar ítems', async () => {
        axios.get.mockResolvedValueOnce({ data: listaProductos });

        renderConRouter(<AppContent />, { initialEntries: ['/'] });

        expect(await screen.findByText('Arena para gatos')).toBeInTheDocument();
        expect(screen.getByText('🛒 Carrito (0)')).toBeInTheDocument();

        fireEvent.click(screen.getAllByRole('button', { name: 'Agregar al carrito' })[0]);
        expect(screen.getByText('🛒 Carrito (1)')).toBeInTheDocument();

        // Navega a /carrito usando el Link del Header sin perder el estado
        fireEvent.click(screen.getByRole('link', { name: '🛒 Carrito (1)' }));
        expect(screen.getByText('🛒 Tu Carrito de Compras')).toBeInTheDocument();
        expect(screen.getByTestId('carrito-total')).toHaveTextContent('$10.000');

        // Elimina el ítem del carrito
        fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
        expect(screen.getByText('🛒 Carrito (0)')).toBeInTheDocument();
        expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument();
    });

    // --- FORMULARIO DE CONTACTO (/contacto) ---

    test('15. ContactoPage asocia labels con inputs, incluye autoComplete/placeholder y actualiza estados', () => {
        renderConRouter(<ContactoPage />);

        const inputNombre = screen.getByLabelText('Nombre completo');
        const inputEmail = screen.getByLabelText('Correo electrónico');
        const inputMensaje = screen.getByLabelText('Mensaje');

        expect(inputNombre).toHaveAttribute('autocomplete', 'name');
        expect(inputNombre).toHaveAttribute('placeholder');
        expect(inputEmail).toHaveAttribute('autocomplete', 'email');
        expect(inputEmail).toHaveAttribute('placeholder');
        expect(inputMensaje).toHaveAttribute('placeholder');

        fireEvent.change(inputNombre, { target: { value: 'Charlie' } });
        fireEvent.change(inputEmail, { target: { value: 'charlie@duoc.cl' } });
        fireEvent.change(inputMensaje, { target: { value: 'Consulta sobre despacho' } });

        expect(inputNombre).toHaveValue('Charlie');
        expect(inputEmail).toHaveValue('charlie@duoc.cl');
        expect(inputMensaje).toHaveValue('Consulta sobre despacho');
    });

    test('16. ContactoPage muestra mensajes de error si se envía vacío', () => {
        renderConRouter(<ContactoPage />);

        fireEvent.click(screen.getByRole('button', { name: 'Enviar Mensaje' }));

        expect(screen.getAllByText('El campo no puede estar vacío.').length).toBe(3);
    });

    test('17. ContactoPage valida formato de correo y longitud máxima de nombre', () => {
        renderConRouter(<ContactoPage />);

        fireEvent.change(screen.getByLabelText('Nombre completo'), {
            target: { value: 'a'.repeat(101) },
        });
        fireEvent.change(screen.getByLabelText('Correo electrónico'), {
            target: { value: 'correo-invalido' },
        });
        fireEvent.change(screen.getByLabelText('Mensaje'), {
            target: { value: 'Hola' },
        });

        fireEvent.click(screen.getByRole('button', { name: 'Enviar Mensaje' }));

        expect(
            screen.getByText('Ingresa un nombre de máximo 100 caracteres.')
        ).toBeInTheDocument();
        expect(
            screen.getByText('Ingresa un correo electrónico válido.')
        ).toBeInTheDocument();
    });

    test('18. ContactoPage muestra alerta de éxito y limpia los campos al enviar datos válidos', () => {
        renderConRouter(<ContactoPage />);

        const inputNombre = screen.getByLabelText('Nombre completo');
        const inputEmail = screen.getByLabelText('Correo electrónico');
        const inputMensaje = screen.getByLabelText('Mensaje');

        fireEvent.change(inputNombre, { target: { value: 'Ignacio' } });
        fireEvent.change(inputEmail, { target: { value: 'igna@gmail.com' } });
        fireEvent.change(inputMensaje, { target: { value: 'Consulta por arena' } });

        fireEvent.click(screen.getByRole('button', { name: 'Enviar Mensaje' }));

        expect(screen.getByText('Mensaje enviado correctamente.')).toBeInTheDocument();
        expect(inputNombre).toHaveValue('');
        expect(inputEmail).toHaveValue('');
        expect(inputMensaje).toHaveValue('');
    });

    // --- LOGIN Y RUTA PROTEGIDA (/login, /admin) ---

    test('19. LoginPage valida campos vacíos y credenciales con formato inválido antes de llamar a Axios', () => {
        renderConRouter(<LoginPage onLogin={jest.fn()} />);

        fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

        expect(screen.getByText('Ingresa tu correo electrónico.')).toBeInTheDocument();
        expect(screen.getByText('Ingresa tu contraseña.')).toBeInTheDocument();
        expect(axios.post).not.toHaveBeenCalled();

        fireEvent.change(screen.getByLabelText('Correo electrónico'), {
            target: { value: 'sin-arroba' },
        });
        fireEvent.change(screen.getByLabelText('Contraseña'), {
            target: { value: '12' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

        expect(screen.getByText('Ingresa un correo electrónico válido.')).toBeInTheDocument();
        expect(
            screen.getByText('La contraseña debe tener al menos 4 caracteres.')
        ).toBeInTheDocument();
    });

    test('20. LoginPage envía credenciales vía Axios, guarda token en localStorage y redirige a /admin', async () => {
        const mockOnLogin = jest.fn();
        axios.post.mockResolvedValueOnce({
            data: {
                token: 'jwt-token-valido-123',
                usuario: { email: 'admin@petstore.cl', nombre: 'Admin PetStore', rol: 'ADMIN' },
            },
        });

        renderConRouter(
            <Routes>
                <Route path="/login" element={<LoginPage onLogin={mockOnLogin} />} />
                <Route path="/admin" element={<div>Panel Admin Cargado</div>} />
            </Routes>,
            { initialEntries: ['/login'] }
        );

        fireEvent.change(screen.getByLabelText('Correo electrónico'), {
            target: { value: 'admin@petstore.cl' },
        });
        fireEvent.change(screen.getByLabelText('Contraseña'), {
            target: { value: 'admin123' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

        expect(await screen.findByText('Panel Admin Cargado')).toBeInTheDocument();
        expect(axios.post).toHaveBeenCalledWith('/auth/login', {
            email: 'admin@petstore.cl',
            password: 'admin123',
        });
        expect(localStorage.getItem('token')).toBe('jwt-token-valido-123');
        expect(mockOnLogin).toHaveBeenCalledTimes(1);
    });

    test('21. LoginPage muestra alerta de error cuando el servidor rechaza las credenciales', async () => {
        axios.post.mockRejectedValueOnce({ response: { status: 401 } });

        renderConRouter(<LoginPage onLogin={jest.fn()} />);

        fireEvent.change(screen.getByLabelText('Correo electrónico'), {
            target: { value: 'admin@petstore.cl' },
        });
        fireEvent.change(screen.getByLabelText('Contraseña'), {
            target: { value: 'wrongpass' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

        expect(
            await screen.findByText('Credenciales incorrectas. Verifica tu correo y contraseña.')
        ).toBeInTheDocument();
    });

    test('22. RutaProtegida redirige automáticamente a /login al ingresar manualmente a /admin sin sesión', () => {
        renderConRouter(<AppContent />, { initialEntries: ['/admin'] });

        expect(screen.getByRole('heading', { name: 'Iniciar Sesión' })).toBeInTheDocument();
        expect(
            screen.queryByText('Panel de Administración (CRUD de Productos)')
        ).not.toBeInTheDocument();
    });

    test('23. RutaProtegida permite renderizar el contenido privado cuando el usuario está autenticado', () => {
        renderConRouter(
            <RutaProtegida isAuthenticated={true}>
                <div>Contenido Privado Autorizado</div>
            </RutaProtegida>
        );

        expect(screen.getByText('Contenido Privado Autorizado')).toBeInTheDocument();
    });

    // --- PANEL ADMIN CRUD Y SERVICIO API ---

    test('24. AdminPage valida campos obligatorios en el formulario CRUD antes de enviar a Axios', async () => {
        axios.get.mockResolvedValueOnce({ data: [] });

        renderConRouter(<AdminPage />);

        await waitFor(() => expect(axios.get).toHaveBeenCalledWith('/productos'));

        fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));

        expect(screen.getByText('El nombre del producto es obligatorio.')).toBeInTheDocument();
        expect(screen.getByText('Ingresa un precio válido mayor a 0.')).toBeInTheDocument();
        expect(axios.post).not.toHaveBeenCalled();
    });

    test('25. AdminPage ejecuta flujo CRUD completo (Crear, Editar y Eliminar) conectado vía Axios', async () => {
        const iniciales = [
            {
                id: 1,
                nombre: 'Arena para gatos',
                precio: 10000,
                categoria: 'Gatos',
                imagen: '/assets/arena_gatos.png',
                descripcion: 'Arena eco',
            },
        ];
        axios.get.mockResolvedValueOnce({ data: iniciales });
        axios.post.mockResolvedValueOnce({
            data: {
                id: 2,
                nombre: 'Juguete ecológico',
                precio: 7500,
                categoria: 'Perros',
                imagen: '/assets/comida_perros.png',
                descripcion: 'Mordedor resistente',
            },
        });
        axios.put.mockResolvedValueOnce({
            data: {
                id: 2,
                nombre: 'Juguete ecológico Pro',
                precio: 9500,
                categoria: 'Perros',
                imagen: '/assets/comida_perros.png',
                descripcion: 'Mordedor resistente',
            },
        });
        axios.delete.mockResolvedValueOnce({ data: {} });

        renderConRouter(<AdminPage />);

        expect(await screen.findByText('Arena para gatos')).toBeInTheDocument();

        // 1) CREAR producto
        fireEvent.change(screen.getByLabelText('Nombre'), {
            target: { value: 'Juguete ecológico' },
        });
        fireEvent.change(screen.getByLabelText('Precio (CLP)'), {
            target: { value: '7500' },
        });
        fireEvent.change(screen.getByLabelText('Categoría'), {
            target: { value: 'Perros' },
        });
        fireEvent.change(screen.getByLabelText('Descripción'), {
            target: { value: 'Mordedor resistente' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));

        expect(await screen.findByText('Juguete ecológico')).toBeInTheDocument();
        expect(axios.post).toHaveBeenCalledWith(
            '/productos',
            expect.objectContaining({ nombre: 'Juguete ecológico', precio: 7500 })
        );

        // 2) EDITAR producto
        const botonesEditar = screen.getAllByRole('button', { name: 'Editar' });
        fireEvent.click(botonesEditar[1]);

        fireEvent.change(screen.getByLabelText('Nombre'), {
            target: { value: 'Juguete ecológico Pro' },
        });
        fireEvent.change(screen.getByLabelText('Precio (CLP)'), {
            target: { value: '9500' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

        expect(await screen.findByText('Juguete ecológico Pro')).toBeInTheDocument();
        expect(axios.put).toHaveBeenCalledWith(
            '/productos/2',
            expect.objectContaining({ nombre: 'Juguete ecológico Pro', precio: 9500 })
        );

        // 3) ELIMINAR producto
        const botonesEliminar = screen.getAllByRole('button', { name: 'Eliminar' });
        fireEvent.click(botonesEliminar[1]);

        await waitFor(() => {
            expect(screen.queryByText('Juguete ecológico Pro')).not.toBeInTheDocument();
        });
        expect(axios.delete).toHaveBeenCalledWith('/productos/2');
    });

    test('26. El interceptor de Axios adjunta automáticamente el header Authorization Bearer si existe token', () => {
        localStorage.setItem('token', 'mi-token-secreto');
        const configConToken = attachAuthToken({ headers: {} });
        expect(configConToken.headers.Authorization).toBe('Bearer mi-token-secreto');

        localStorage.removeItem('token');
        const configSinToken = attachAuthToken({ headers: {} });
        expect(configSinToken.headers.Authorization).toBeUndefined();
    });

    test('27. CatalogoPage filtra productos por texto de búsqueda y por categoría', async () => {
        axios.get.mockResolvedValueOnce({ data: listaProductos });

        renderConRouter(<CatalogoPage onAgregarAlCarrito={jest.fn()} />);

        expect(await screen.findByText('Arena para gatos')).toBeInTheDocument();

        // Filtrar por texto
        fireEvent.change(screen.getByPlaceholderText('Buscar por nombre o descripción...'), {
            target: { value: 'tortugas' },
        });

        expect(screen.getByText('Pecera')).toBeInTheDocument();
        expect(screen.getByText('Calentador de agua para tortugas')).toBeInTheDocument();
        expect(screen.queryByText('Arena para gatos')).not.toBeInTheDocument();

        // Limpiar búsqueda y filtrar por categoría
        fireEvent.change(screen.getByPlaceholderText('Buscar por nombre o descripción...'), {
            target: { value: '' },
        });
        fireEvent.change(screen.getByLabelText('Filtrar por categoría'), {
            target: { value: 'Perros' },
        });

        expect(screen.getByText('Cama para perros')).toBeInTheDocument();
        expect(screen.queryByText('Arena para gatos')).not.toBeInTheDocument();
    });

    test('28. RutaProtegida bloquea el acceso (403) cuando un usuario autenticado no tiene el rol requerido', () => {
        renderConRouter(
            <RutaProtegida
                isAuthenticated={true}
                usuario={{ email: 'cliente@petstore.cl', nombre: 'Cliente', rol: 'CLIENTE' }}
                rolRequerido="ADMIN"
            >
                <div>Contenido Exclusivo Admin</div>
            </RutaProtegida>
        );

        expect(screen.getByText('Acceso restringido (403)')).toBeInTheDocument();
        expect(screen.queryByText('Contenido Exclusivo Admin')).not.toBeInTheDocument();
    });

    test('29. LoginPage redirige a "/" cuando inicia sesión un usuario con rol CLIENTE', async () => {
        const mockOnLogin = jest.fn();
        axios.post.mockResolvedValueOnce({
            data: {
                token: 'token-cliente-123',
                nombre: 'Cliente PetStore',
                email: 'cliente@petstore.cl',
                rol: 'CLIENTE',
            },
        });

        renderConRouter(
            <Routes>
                <Route path="/login" element={<LoginPage onLogin={mockOnLogin} />} />
                <Route path="/" element={<div>Inicio Catálogo</div>} />
                <Route path="/admin" element={<div>Panel Admin</div>} />
            </Routes>,
            { initialEntries: ['/login'] }
        );

        fireEvent.change(screen.getByLabelText('Correo electrónico'), {
            target: { value: 'cliente@petstore.cl' },
        });
        fireEvent.change(screen.getByLabelText('Contraseña'), {
            target: { value: 'cliente123' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

        expect(await screen.findByText('Inicio Catálogo')).toBeInTheDocument();
        expect(mockOnLogin).toHaveBeenCalledTimes(1);
    });

    test('30. AdminPage valida que el stock sea un número entero mayor o igual a 0', async () => {
        axios.get.mockResolvedValueOnce({ data: [] });

        renderConRouter(<AdminPage />);
        await waitFor(() => expect(axios.get).toHaveBeenCalledWith('/productos'));

        fireEvent.change(screen.getByLabelText('Nombre'), {
            target: { value: 'Correa ecológica' },
        });
        fireEvent.change(screen.getByLabelText('Precio (CLP)'), {
            target: { value: '12990' },
        });
        fireEvent.change(screen.getByLabelText('Stock'), {
            target: { value: '-5' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));

        expect(
            screen.getByText('Ingresa un stock entero mayor o igual a 0.')
        ).toBeInTheDocument();
        expect(axios.post).not.toHaveBeenCalled();
    });

    test('31. AdminPage no actualiza localmente y muestra alerta roja con mensaje real del backend ante 400, 401 o 403', async () => {
        const iniciales = [
            {
                id: 1,
                nombre: 'Arena para gatos',
                precio: 10000,
                stock: 5,
                categoria: 'Gatos',
                imagen: '/assets/arena_gatos.png',
                descripcion: 'Arena eco',
            },
        ];
        axios.get.mockResolvedValueOnce({ data: iniciales });
        axios.post.mockRejectedValueOnce({
            response: { status: 400, data: { error: 'El precio debe ser mayor a 0' } },
        });
        axios.put.mockRejectedValueOnce({
            response: { status: 401, data: { error: 'No autorizado. Token Bearer faltante o invalido.' } },
        });
        axios.delete.mockRejectedValueOnce({
            response: { status: 403, data: { error: 'Acceso denegado. Se requiere rol ADMIN.' } },
        });

        renderConRouter(<AdminPage />);
        expect(await screen.findByText('Arena para gatos')).toBeInTheDocument();

        // 400 al crear: no agrega el producto localmente y muestra alerta roja
        fireEvent.change(screen.getByLabelText('Nombre'), {
            target: { value: 'Collar nuevo' },
        });
        fireEvent.change(screen.getByLabelText('Precio (CLP)'), {
            target: { value: '5000' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));

        const alerta400 = await screen.findByRole('alert');
        expect(alerta400).toHaveClass('alert-danger');
        expect(alerta400).toHaveTextContent('El precio debe ser mayor a 0');
        expect(screen.queryByText('Collar nuevo')).not.toBeInTheDocument();
        expect(
            screen.queryByText('Operando con respaldo local porque el servidor backend no respondió.')
        ).not.toBeInTheDocument();

        // 401 al editar: no actualiza la fila localmente y muestra alerta roja
        fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
        fireEvent.change(screen.getByLabelText('Nombre'), {
            target: { value: 'Arena editada sin permiso' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

        const alerta401 = await screen.findByRole('alert');
        expect(alerta401).toHaveClass('alert-danger');
        expect(alerta401).toHaveTextContent('No autorizado. Token Bearer faltante o invalido.');
        expect(screen.getByText('Arena para gatos')).toBeInTheDocument();
        expect(screen.queryByText('Arena editada sin permiso')).not.toBeInTheDocument();

        // 403 al eliminar: mantiene el producto en la tabla y muestra alerta roja
        fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

        const alerta403 = await screen.findByRole('alert');
        expect(alerta403).toHaveClass('alert-danger');
        expect(alerta403).toHaveTextContent('Acceso denegado. Se requiere rol ADMIN.');
        expect(screen.getByText('Arena para gatos')).toBeInTheDocument();
    });

    test('32. AdminPage ejecuta fallback local solo cuando no hay respuesta del servidor (!error.response)', async () => {
        axios.get.mockRejectedValueOnce(new Error('Network Error'));
        axios.post.mockRejectedValueOnce(new Error('Network Error'));

        renderConRouter(<AdminPage />);

        expect(
            await screen.findByText('Operando con respaldo local porque el servidor backend no respondió.')
        ).toBeInTheDocument();
        expect(screen.getByText(listaProductos[0].nombre)).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText('Nombre'), {
            target: { value: 'Snack natural' },
        });
        fireEvent.change(screen.getByLabelText('Precio (CLP)'), {
            target: { value: '4500' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));

        expect(await screen.findByText('Snack natural')).toBeInTheDocument();
        expect(
            screen.getByText('Backend no disponible: producto agregado en estado local.')
        ).toBeInTheDocument();
    });

    test('33. App invoca POST /auth/logout antes de limpiar localStorage y resetea la sesión aunque el backend falle', async () => {
        localStorage.setItem('token', 'jwt-activo-123');
        localStorage.setItem(
            'usuario',
            JSON.stringify({ email: 'admin@petstore.cl', nombre: 'Admin PetStore', rol: 'ADMIN' })
        );
        axios.get.mockResolvedValue({ data: listaProductos });

        let tokenDurantePeticion = null;
        axios.post.mockImplementationOnce(() => {
            tokenDurantePeticion = localStorage.getItem('token');
            return Promise.resolve({ data: { mensaje: 'Sesion cerrada correctamente' } });
        });

        const { unmount } = renderConRouter(<AppContent />, { initialEntries: ['/'] });
        expect(await screen.findByText('Arena para gatos')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: '👤 Admin PetStore' }));
        fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledWith('/auth/logout');
            expect(localStorage.getItem('token')).toBeNull();
            expect(localStorage.getItem('usuario')).toBeNull();
        });
        expect(tokenDurantePeticion).toBe('jwt-activo-123');
        expect(await screen.findByRole('button', { name: '👤 Cuenta' })).toBeInTheDocument();

        unmount();

        // Verifica también limpieza local cuando el backend de logout falla
        localStorage.setItem('token', 'jwt-activo-456');
        localStorage.setItem(
            'usuario',
            JSON.stringify({ email: 'admin@petstore.cl', nombre: 'Admin PetStore', rol: 'ADMIN' })
        );
        axios.post.mockRejectedValueOnce(new Error('Network Error'));

        renderConRouter(<AppContent />, { initialEntries: ['/'] });
        expect(await screen.findByText('Arena para gatos')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: '👤 Admin PetStore' }));
        fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

        await waitFor(() => {
            expect(localStorage.getItem('token')).toBeNull();
        });
        expect(localStorage.getItem('usuario')).toBeNull();
    });

    test('34. App persiste el carrito en localStorage y lo recupera al recargar', async () => {
        axios.get.mockResolvedValue({ data: listaProductos });

        const { unmount } = renderConRouter(<AppContent />, { initialEntries: ['/'] });
        expect(await screen.findByText('Arena para gatos')).toBeInTheDocument();

        fireEvent.click(screen.getAllByRole('button', { name: 'Agregar al carrito' })[0]);
        expect(screen.getByText('🛒 Carrito (1)')).toBeInTheDocument();

        const guardado = JSON.parse(localStorage.getItem('carrito'));
        expect(guardado).toHaveLength(1);
        expect(guardado[0].nombre).toBe('Arena para gatos');

        // Simula recarga (F5) desmontando y volviendo a montar AppContent
        unmount();
        renderConRouter(<AppContent />, { initialEntries: ['/carrito'] });

        expect(await screen.findByText('🛒 Carrito (1)')).toBeInTheDocument();
        expect(screen.getByText('Arena para gatos')).toBeInTheDocument();
        expect(screen.getByTestId('carrito-total')).toHaveTextContent('$10.000');
    });
});
