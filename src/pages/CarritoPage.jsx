import React, { useState } from 'react';
import { Container, Table, Button, Card, Row, Col, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function CarritoPage({
    carrito = [],
    onEliminarDelCarrito,
    onVaciarCarrito,
    onActualizarCantidad,
}) {
    const [compraFinalizada, setCompraFinalizada] = useState(false);

    // Cálculo en tiempo real de subtotal y total
    const subtotal = carrito.reduce(
        (acc, item) => acc + Number(item.precio || 0) * (item.cantidad || 1),
        0
    );
    const total = subtotal;

    const handleFinalizarCompra = () => {
        if (carrito.length === 0) return;
        setCompraFinalizada(true);
        if (onVaciarCarrito) {
            onVaciarCarrito();
        }
    };

    return (
        <Container className="my-5">
            <h2 className="mb-4" style={{ color: '#2D5A27', fontWeight: 'bold' }}>
                🛒 Tu Carrito de Compras
            </h2>

            {compraFinalizada && (
                <Alert variant="success" dismissible onClose={() => setCompraFinalizada(false)}>
                    ¡Compra finalizada con éxito! Gracias por preferir PetStore.
                </Alert>
            )}

            {carrito.length === 0 ? (
                <Card className="text-center p-5 shadow-sm">
                    <Card.Body>
                        <h4 className="text-muted mb-3">Tu carrito está vacío</h4>
                        <p className="text-muted mb-4">
                            Explora nuestro catálogo y agrega productos ecológicos para tu mascota.
                        </p>
                        <Link
                            to="/"
                            className="btn text-white"
                            style={{ backgroundColor: '#2D5A27', border: 'none' }}
                        >
                            Ver catálogo
                        </Link>
                    </Card.Body>
                </Card>
            ) : (
                <Row className="g-4">
                    <Col xs={12} lg={8}>
                        <Card className="shadow-sm">
                            <Card.Body className="p-0">
                                <Table responsive hover className="mb-0 align-middle">
                                    <thead style={{ backgroundColor: '#2D5A27', color: 'white' }}>
                                        <tr>
                                            <th>Producto</th>
                                            <th className="text-end">Precio Unit.</th>
                                            <th className="text-center">Cantidad</th>
                                            <th className="text-end">Subtotal</th>
                                            <th className="text-center">Acción</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {carrito.map((item) => {
                                            const cantidad = item.cantidad || 1;
                                            const subtotalItem = Number(item.precio) * cantidad;
                                            return (
                                                <tr key={item.id}>
                                                    <td>
                                                        <div className="d-flex align-items-center gap-3">
                                                            {item.imagen && (
                                                                <img
                                                                    src={item.imagen}
                                                                    alt={item.nombre}
                                                                    style={{ width: '48px', height: '48px', objectFit: 'contain' }}
                                                                />
                                                            )}
                                                            <Link
                                                                to={`/producto/${item.id}`}
                                                                className="fw-semibold text-decoration-none"
                                                                style={{ color: '#2D5A27' }}
                                                            >
                                                                {item.nombre}
                                                            </Link>
                                                        </div>
                                                    </td>
                                                    <td className="text-end">
                                                        ${Number(item.precio).toLocaleString('es-CL')}
                                                    </td>
                                                    <td className="text-center">
                                                        <div className="d-inline-flex align-items-center gap-2">
                                                            {onActualizarCantidad && (
                                                                <Button
                                                                    variant="outline-secondary"
                                                                    size="sm"
                                                                    aria-label={`Disminuir cantidad de ${item.nombre}`}
                                                                    onClick={() =>
                                                                        onActualizarCantidad(item.id, cantidad - 1)
                                                                    }
                                                                >
                                                                    -
                                                                </Button>
                                                            )}
                                                            <span className="fw-bold">{cantidad}</span>
                                                            {onActualizarCantidad && (
                                                                <Button
                                                                    variant="outline-secondary"
                                                                    size="sm"
                                                                    aria-label={`Aumentar cantidad de ${item.nombre}`}
                                                                    onClick={() =>
                                                                        onActualizarCantidad(item.id, cantidad + 1)
                                                                    }
                                                                >
                                                                    +
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="text-end fw-semibold">
                                                        ${subtotalItem.toLocaleString('es-CL')}
                                                    </td>
                                                    <td className="text-center">
                                                        <Button
                                                            variant="outline-danger"
                                                            size="sm"
                                                            onClick={() => onEliminarDelCarrito(item.id)}
                                                        >
                                                            Eliminar
                                                        </Button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </Table>
                            </Card.Body>
                        </Card>
                    </Col>

                    <Col xs={12} lg={4}>
                        <Card className="shadow-sm border-2" style={{ borderColor: '#E6A100' }}>
                            <Card.Body>
                                <h4 className="mb-3" style={{ color: '#2D5A27', fontWeight: 'bold' }}>
                                    Resumen de compra
                                </h4>
                                <div className="d-flex justify-content-between mb-2">
                                    <span>Subtotal:</span>
                                    <span data-testid="carrito-subtotal">
                                        ${subtotal.toLocaleString('es-CL')}
                                    </span>
                                </div>
                                <div className="d-flex justify-content-between mb-3 text-success">
                                    <span>Envío:</span>
                                    <span>Gratis</span>
                                </div>
                                <hr />
                                <div className="d-flex justify-content-between fs-5 fw-bold mb-4" style={{ color: '#2D5A27' }}>
                                    <span>Total:</span>
                                    <span data-testid="carrito-total">
                                        ${total.toLocaleString('es-CL')}
                                    </span>
                                </div>

                                <div className="d-grid gap-2">
                                    <Button
                                        style={{ backgroundColor: '#2D5A27', border: 'none', color: 'white' }}
                                        onClick={handleFinalizarCompra}
                                    >
                                        Finalizar compra
                                    </Button>
                                    <Button
                                        variant="outline-danger"
                                        onClick={onVaciarCarrito}
                                    >
                                        Vaciar carrito
                                    </Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            )}
        </Container>
    );
}

export default CarritoPage;
