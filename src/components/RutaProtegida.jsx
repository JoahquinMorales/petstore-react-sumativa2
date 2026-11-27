import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Envuelve rutas privadas (como /admin).
 * Si el usuario no está autenticado, redirige automáticamente a /login.
 */
function RutaProtegida({ isAuthenticated, children }) {
    const estaAutenticado =
        typeof isAuthenticated === 'boolean'
            ? isAuthenticated
            : Boolean(localStorage.getItem('token'));

    if (!estaAutenticado) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default RutaProtegida;
