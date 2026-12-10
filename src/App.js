import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toast, ToastContainer } from 'react-bootstrap';
import Header from './components/Header';
import RutaProtegida from './components/RutaProtegida';
import CatalogoPage from './pages/CatalogoPage';
import DetalleProductoPage from './pages/DetalleProductoPage';
import CarritoPage from './pages/CarritoPage';
import ContactoPage from './pages/ContactoPage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';

const obtenerUsuarioInicial = () => {
    try {
        const token = localStorage.getItem('token');
        if (!token) return null;
        const raw = localStorage.getItem('usuario');
        return raw ? JSON.parse(raw) : { email: 'admin@petstore.cl', nombre: 'Admin' };
    } catch {
        return null;
    }
};

export function AppContent() {
    const [carrito, setCarrito] = useState([]);
    const [usuario, setUsuario] = useState(obtenerUsuarioInicial);
    const [notificacion, setNotificacion] = useState('');

    // Total de unidades en el carrito (se mantiene al navegar entre rutas)
    const carritoCount = carrito.reduce((acc, item) => acc + (item.cantidad || 1), 0);

    const manejarAgregarCarrito = (producto) => {
        setCarrito((prev) => {
            const existente = prev.find((item) => item.id === producto.id);
            if (existente) {
                return prev.map((item) =>
                    item.id === producto.id
                        ? { ...item, cantidad: (item.cantidad || 1) + 1 }
                        : item
                );
            }
            return [...prev, { ...producto, cantidad: 1 }];
        });
        setNotificacion(`¡${producto.nombre} fue agregado al carrito!`);
    };

    const manejarEliminarDelCarrito = (productoId) => {
        setCarrito((prev) => prev.filter((item) => item.id !== productoId));
    };

    const manejarActualizarCantidad = (productoId, nuevaCantidad) => {
        if (nuevaCantidad <= 0) {
            manejarEliminarDelCarrito(productoId);
            return;
        }
        setCarrito((prev) =>
            prev.map((item) =>
                item.id === productoId ? { ...item, cantidad: nuevaCantidad } : item
            )
        );
    };

    const manejarVaciarCarrito = () => {
        setCarrito([]);
    };

    const manejarLogin = (usuarioData) => {
        setUsuario(usuarioData);
    };

    const manejarLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        setUsuario(null);
    };

    return (
        <div
            style={{
                backgroundColor: '#F7F9F5',
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Header
                carritoCount={carritoCount}
                usuario={usuario}
                onLogout={manejarLogout}
            />

            <ToastContainer
                position="bottom-end"
                className="p-3 position-fixed pet-toast-container"
            >
                <Toast
                    show={Boolean(notificacion)}
                    onClose={() => setNotificacion('')}
                    delay={2500}
                    autohide
                    bg="success"
                    className="pet-toast text-white"
                >
                    <Toast.Header closeButton className="fw-semibold text-success">
                        <strong className="me-auto">🐾 PetStore</strong>
                        <small>Ahora</small>
                    </Toast.Header>
                    <Toast.Body>{notificacion}</Toast.Body>
                </Toast>
            </ToastContainer>

            <main style={{ flex: 1 }}>
                <Routes>
                    <Route
                        path="/"
                        element={<CatalogoPage onAgregarAlCarrito={manejarAgregarCarrito} />}
                    />
                    <Route
                        path="/producto/:id"
                        element={<DetalleProductoPage onAgregarAlCarrito={manejarAgregarCarrito} />}
                    />
                    <Route
                        path="/carrito"
                        element={
                            <CarritoPage
                                carrito={carrito}
                                onEliminarDelCarrito={manejarEliminarDelCarrito}
                                onVaciarCarrito={manejarVaciarCarrito}
                                onActualizarCantidad={manejarActualizarCantidad}
                            />
                        }
                    />
                    <Route path="/contacto" element={<ContactoPage />} />
                    <Route path="/login" element={<LoginPage onLogin={manejarLogin} />} />
                    <Route
                        path="/admin"
                        element={
                            <RutaProtegida
                                isAuthenticated={Boolean(usuario)}
                                usuario={usuario}
                                rolRequerido="ADMIN"
                            >
                                <AdminPage />
                            </RutaProtegida>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>

            <footer className="pet-footer">
                <p className="mb-1 fw-semibold" style={{ color: '#FFE082' }}>
                    PetStore 🐾 — Productos Ecológicos para Mascotas
                </p>
                <p className="mb-0 small">
                    Hecho por: Benjamín Herrera, Joahquin Morales, Sergio Moya, Oswalys Carmona
                </p>
            </footer>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <AppContent />
        </BrowserRouter>
    );
}

export default App;
