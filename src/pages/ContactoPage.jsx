import React, { useState } from 'react';
import { Container, Form, Button, Alert } from 'react-bootstrap';

function ContactoPage() {
    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [errores, setErrores] = useState({});
    const [exito, setExito] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        const nuevosErrores = {};
        let valido = true;

        if (nombre.trim().length < 1) {
            nuevosErrores.nombre = 'El campo no puede estar vacío.';
            valido = false;
        } else if (nombre.length > 100) {
            nuevosErrores.nombre = 'Ingresa un nombre de máximo 100 caracteres.';
            valido = false;
        }

        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email.trim().length < 1) {
            nuevosErrores.email = 'El campo no puede estar vacío.';
            valido = false;
        } else if (!formatoEmail.test(email.trim())) {
            nuevosErrores.email = 'Ingresa un correo electrónico válido.';
            valido = false;
        }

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

    return (
        <Container className="my-5" id="contacto" style={{ maxWidth: '720px' }}>
            <div className="mb-4">
                <h2 className="mb-1" style={{ color: '#23201D', fontWeight: 800 }}>
                    Contáctanos
                </h2>
                <p className="text-muted mb-0">
                    ¿Tienes dudas sobre un producto o despacho? Escríbenos y te responderemos a la brevedad.
                </p>
            </div>

            {exito && (
                <Alert variant="success" dismissible onClose={() => setExito(false)} className="rounded-3">
                    Mensaje enviado correctamente.
                </Alert>
            )}

            <Form
                noValidate
                onSubmit={handleSubmit}
                className="p-4 p-md-5 pet-surface-card pet-fade-up"
            >
                <Form.Group className="mb-3">
                    <Form.Label htmlFor="contacto-nombre" className="fw-bold" style={{ color: '#23201D' }}>
                        Nombre completo
                    </Form.Label>
                    <Form.Control
                        id="contacto-nombre"
                        name="nombre"
                        type="text"
                        autoComplete="name"
                        placeholder="Ej: María González"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        isInvalid={Boolean(errores.nombre)}
                    />
                    <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
                </Form.Group>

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

                <Form.Group className="mb-4">
                    <Form.Label htmlFor="contacto-mensaje" className="fw-bold" style={{ color: '#23201D' }}>
                        Mensaje
                    </Form.Label>
                    <Form.Control
                        id="contacto-mensaje"
                        name="mensaje"
                        as="textarea"
                        rows={4}
                        autoComplete="off"
                        placeholder="Cuéntanos en qué podemos ayudarte..."
                        value={mensaje}
                        onChange={(e) => setMensaje(e.target.value)}
                        isInvalid={Boolean(errores.mensaje)}
                    />
                    <Form.Control.Feedback type="invalid">{errores.mensaje}</Form.Control.Feedback>
                </Form.Group>

                <Button
                    type="submit"
                    className="pet-btn-accent px-4 py-2"
                >
                    Enviar Mensaje
                </Button>
            </Form>
        </Container>
    );
}

export default ContactoPage;
