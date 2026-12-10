import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import { getProductoById } from '../services/api';
import { listaProductos } from '../data/productos';

function DetalleProductoPage({ onAgregarAlCarrito }) {
    const { id } = useParams();
    const [producto, setProducto] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [noEncontrado, setNoEncontrado] = useState(false);

    useEffect(() => {
        let activo = true;

        const cargarDetalle = async () => {
            setCargando(true);
            setNoEncontrado(false);

            try {
                const data = await getProductoById(id);
                if (!activo) return;

                if (data && data.id !== undefined) {
                    setProducto(data);
                } else {
                    const local = listaProductos.find((item) => String(item.id) === String(id));
                    if (local) {
                        setProducto(local);
                    } else {
                        setNoEncontrado(true);
                    }
                }
            } catch (error) {
                if (!activo) return;
                // Fallback a catálogo local si la API no está disponible
                const local = listaProductos.find((item) => String(item.id) === String(id));
                if (local) {
                    setProducto(local);
                } else {
                    setNoEncontrado(true);
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        };

        cargarDetalle();
        return () => {
            activo = false;
        };
    }, [id]);

    if (cargando) {
        return (
            <Container className="my-5 text-center">
                <Spinner animation="border" role="status" variant="success">
                    <span className="visually-hidden">Cargando detalle...</span>
                </Spinner>
            </Container>
        );
    }

    if (noEncontrado || !producto) {
        return (
            <Container className="my-5">
                <Alert variant="warning">
                    <Alert.Heading>Producto no encontrado</Alert.Heading>
                    <p>No pudimos encontrar el producto con ID #{id}.</p>
                    <Button as={Link} to="/" variant="success">
                        Volver al catálogo
                    </Button>
                </Alert>
            </Container>
        );
    }

    return (
        <Container className="my-5">
            <div className="mb-3">
                <Button as={Link} to="/" variant="outline-secondary" size="sm">
                    ← Volver al catálogo
                </Button>
            </div>

            <Card className="pet-surface-card">
                <Card.Body className="p-4 p-md-5">
                    <Row className="align-items-center g-4">
                        <Col xs={12} md={5} className="text-center">
                            <div
                                className="rounded-4 p-4 d-flex align-items-center justify-content-center"
                                style={{ backgroundColor: '#EDF4EC', minHeight: '300px' }}
                            >
                                <img
                                    src={producto.imagen}
                                    alt={producto.nombre}
                                    className="img-fluid rounded"
                                    style={{ maxHeight: '280px', objectFit: 'contain' }}
                                />
                            </div>
                        </Col>

                        <Col xs={12} md={7}>
                            {producto.categoria && (
                                <Badge
                                    bg="light"
                                    text="dark"
                                    className="border rounded-pill px-3 py-2 mb-3 fw-semibold"
                                >
                                    {producto.categoria}
                                </Badge>
                            )}
                            <h2 style={{ color: '#1F2D1E', fontWeight: 800 }}>
                                {producto.nombre}
                            </h2>
                            <p className="text-muted mt-3">
                                {producto.descripcion ||
                                    'Producto ecológico seleccionado especialmente para el bienestar de tu mascota.'}
                            </p>

                            <p className="fs-2 fw-bold my-3" style={{ color: '#2D5A27' }}>
                                ${Number(producto.precio).toLocaleString('es-CL')}
                            </p>

                            {producto.stock !== undefined && (
                                <p className="small text-success fw-semibold">
                                    Stock disponible: {producto.stock} unidades
                                </p>
                            )}

                            <div className="d-flex gap-3 flex-wrap mt-4">
                                <Button
                                    size="lg"
                                    className="pet-btn-primary px-4"
                                    onClick={() => onAgregarAlCarrito(producto)}
                                >
                                    Agregar al carrito
                                </Button>
                                <Button
                                    as={Link}
                                    to="/carrito"
                                    variant="outline-success"
                                    size="lg"
                                    className="fw-semibold rounded-3"
                                >
                                    Ir al carrito
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>
        </Container>
    );
}

export default DetalleProductoPage;
