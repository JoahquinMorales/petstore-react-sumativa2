import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { loginUsuario } from '../services/api';

function LoginPage({ onLogin }) {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errores, setErrores] = useState({});
    const [errorServidor, setErrorServidor] = useState('');
    const [enviando, setEnviando] = useState(false);

    const validar = () => {
        const nuevosErrores = {};
        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email.trim()) {
            nuevosErrores.email = 'Ingresa tu correo electrónico.';
        } else if (!formatoEmail.test(email.trim())) {
            nuevosErrores.email = 'Ingresa un correo electrónico válido.';
        }

        if (!password.trim()) {
            nuevosErrores.password = 'Ingresa tu contraseña.';
        } else if (password.length < 4) {
            nuevosErrores.password = 'La contraseña debe tener al menos 4 caracteres.';
        }

        setErrores(nuevosErrores);
        return Object.keys(nuevosErrores).length === 0;
    };

    const guardarSesionYRedirigir = (usuarioData, token) => {
        localStorage.setItem('token', token);
        localStorage.setItem('usuario', JSON.stringify(usuarioData));
        if (onLogin) {
            onLogin(usuarioData, token);
        }
        const destino =
            usuarioData?.rol && usuarioData.rol.toUpperCase() !== 'ADMIN' ? '/' : '/admin';
        navigate(destino, { replace: true });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorServidor('');

        if (!validar()) return;

        setEnviando(true);
        try {
            const data = await loginUsuario({ email: email.trim(), password });
            const token = data?.token || data?.accessToken || 'token-jwt-petstore';
            const usuarioData = data?.usuario || {
                email: data?.email || email.trim(),
                nombre: data?.nombre || 'Administrador',
                rol: data?.rol || 'ADMIN',
            };
            guardarSesionYRedirigir(usuarioData, token);
        } catch (error) {
            if (error?.response?.status === 401 || error?.response?.status === 403) {
                setErrorServidor('Credenciales incorrectas. Verifica tu correo y contraseña.');
            } else {
                setErrorServidor(
                    'No se pudo conectar con el servidor de autenticación (http://localhost:8080/api/auth/login). Puedes usar el acceso de prueba para evaluar el panel.'
                );
            }
        } finally {
            setEnviando(false);
        }
    };

    // Acceso rápido: si el backend está encendido obtiene un token real de ADMIN; si está apagado usa modo local
    const handleAccesoDemo = async () => {
        setErrorServidor('');
        setEnviando(true);
        try {
            const data = await loginUsuario({
                email: 'admin@petstore.cl',
                password: 'admin123',
            });
            const token = data?.token || data?.accessToken;
            if (token) {
                const usuarioData = data?.usuario || {
                    email: data?.email || 'admin@petstore.cl',
                    nombre: data?.nombre || 'Administrador PetStore',
                    rol: data?.rol || 'ADMIN',
                };
                guardarSesionYRedirigir(usuarioData, token);
                return;
            }
        } catch {
            // Si el backend no responde, entra con sesión demo local
        } finally {
            setEnviando(false);
        }

        const usuarioDemo = {
            email: 'admin@petstore.cl',
            nombre: 'Admin Demo',
            rol: 'ADMIN',
        };
        guardarSesionYRedirigir(usuarioDemo, 'demo-token-petstore');
    };

    return (
        <Container className="my-5" style={{ maxWidth: '460px' }}>
            <Card className="pet-surface-card pet-fade-up">
                <Card.Body className="p-4 p-md-5">
                    <div className="text-center mb-4">
                        <span
                            className="badge rounded-pill px-3 py-2 mb-2 fw-semibold"
                            style={{ backgroundColor: '#E1E7E2', color: '#37473A' }}
                        >
                            🔐 Acceso seguro
                        </span>
                        <h2 className="mb-1" style={{ color: '#23201D', fontWeight: 800 }}>
                            Iniciar Sesión
                        </h2>
                        <p className="text-muted small mb-0">
                            Ingresa tus credenciales para acceder a tu cuenta o al panel de administración.
                        </p>
                    </div>

                    {errorServidor && (
                        <Alert variant="danger" role="alert">
                            {errorServidor}
                        </Alert>
                    )}

                    <Form noValidate onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label htmlFor="login-email" className="fw-bold" style={{ color: '#23201D' }}>
                                Correo electrónico
                            </Form.Label>
                            <Form.Control
                                id="login-email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="admin@petstore.cl"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                isInvalid={Boolean(errores.email)}
                            />
                            <Form.Control.Feedback type="invalid">{errores.email}</Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label htmlFor="login-password" className="fw-bold" style={{ color: '#23201D' }}>
                                Contraseña
                            </Form.Label>
                            <Form.Control
                                id="login-password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                placeholder="Ingresa tu contraseña"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                isInvalid={Boolean(errores.password)}
                            />
                            <Form.Control.Feedback type="invalid">{errores.password}</Form.Control.Feedback>
                        </Form.Group>

                        <div className="d-grid gap-2">
                            <Button
                                type="submit"
                                disabled={enviando}
                                className="pet-btn-primary py-2"
                            >
                                {enviando ? 'Ingresando...' : 'Ingresar'}
                            </Button>

                            <Button
                                type="button"
                                className="pet-btn-outline py-2"
                                onClick={handleAccesoDemo}
                            >
                                Acceso de prueba (Modo Demo)
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
}

export default LoginPage;
