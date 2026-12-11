import axios from 'axios';

// URL base del backend en Spring Boot
export const API_BASE_URL = 'http://localhost:8080/api';

// Instancia centralizada de Axios (con respaldo seguro para mocks en pruebas unitarias)
const api =
    (axios.create &&
        axios.create({
            baseURL: API_BASE_URL,
            headers: {
                'Content-Type': 'application/json',
            },
        })) ||
    axios;

// Interceptor de petición: adjunta automáticamente el token JWT desde localStorage si existe
export const attachAuthToken = (config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
};

if (api && api.interceptors && api.interceptors.request) {
    api.interceptors.request.use(attachAuthToken, (error) => Promise.reject(error));
}

// --- Funciones CRUD de Productos ---

/** Obtiene la lista completa de productos desde el backend */
export const getProductos = async () => {
    const response = await api.get('/productos');
    return response.data;
};

/** Obtiene un producto específico por su ID */
export const getProductoById = async (id) => {
    const response = await api.get(`/productos/${id}`);
    return response.data;
};

/** Crea un nuevo producto en el catálogo */
export const crearProducto = async (producto) => {
    const response = await api.post('/productos', producto);
    return response.data;
};

/** Actualiza los datos de un producto existente */
export const actualizarProducto = async (id, producto) => {
    const response = await api.put(`/productos/${id}`, producto);
    return response.data;
};

/** Elimina un producto por su ID */
export const eliminarProducto = async (id) => {
    const response = await api.delete(`/productos/${id}`);
    return response.data;
};

// --- Autenticación ---

/** Envía las credenciales al backend para iniciar sesión */
export const loginUsuario = async (credenciales) => {
    const response = await api.post('/auth/login', credenciales);
    return response.data;
};

/** Invalida el token actual en el backend al cerrar sesión */
export const logoutUsuario = async () => {
    const response = await api.post('/auth/logout');
    return response?.data;
};

export default api;
