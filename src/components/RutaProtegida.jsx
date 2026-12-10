import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Container, Alert, Button } from 'react-bootstrap';

/**
 * Envuelve rutas privadas (como /admin).
 * - Si el usuario no está autenticado, redirige automáticamente a /login.
 * - Si se exige un rol específico (ej. ADMIN) y el usuario posee otro rol,
 *   restringe el acceso mostrando un aviso 403.
 */
function RutaProtegida({ isAuthenticated, usuario, rolRequerido, children }) {
    const estaAutenticado =
        typeof isAuthenticated === 'boolean'
            ? isAuthenticated
            : Boolean(localStorage.getItem('token'));

    if (!estaAutenticado) {
        return <Navigate to="/login" replace />;
    }

    if (rolRequerido) {
        let rolActual = usuario?.rol;
        if (!rolActual) {
            try {
                const raw = localStorage.getItem('usuario');
                rolActual = raw ? JSON.parse(raw)?.rol : undefined;
            } catch {
                rolActual = undefined;
            }
        }

        if (rolActual && rolActual.toUpperCase() !== rolRequerido.toUpperCase()) {
            return (
                <Container className="my-5" style={{ maxWidth: '640px' }}>
                    <Alert variant="danger" role="alert" className="shadow-sm">
                        <Alert.Heading>Acceso restringido (403)</Alert.Heading>
                        <p>
                            Tu cuenta tiene el rol <strong>{rolActual}</strong> y no cuenta con
                            permisos de <strong>{rolRequerido}</strong> para acceder a esta vista.
                        </p>
                        <Button as={Link} to="/" variant="outline-danger" size="sm">
                            Volver al catálogo
                        </Button>
                    </Alert>
                </Container>
            );
        }
    }

    return children;
}

export default RutaProtegida;
