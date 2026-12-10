import React from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Producto({ producto, onAgregarAlCarrito }) {
    const precioFormateado = Number(producto.precio || 0).toLocaleString('es-CL');
    const stock = producto.stock;

    return (
        <Card className="shadow-sm h-100 pet-card">
            <div className="pet-card-img-wrap">
                <Card.Img
                    variant="top"
                    src={producto.imagen}
                    alt={producto.nombre}
                    className="pet-card-img"
                />
            </div>
            <Card.Body className="d-flex flex-column p-4">
                <div className="d-flex justify-content-between align-items-center gap-2 mb-2 flex-wrap">
                    {producto.categoria && (
                        <Badge
                            bg="light"
                            text="dark"
                            className="border rounded-pill px-3 py-1 fw-semibold"
                            style={{ color: '#2D5A27' }}
                        >
                            {producto.categoria}
                        </Badge>
                    )}
                    {stock !== undefined && (
                        <span
                            className={`small fw-semibold ${
                                stock <= 8 ? 'text-warning' : 'text-success'
                            }`}
                        >
                            {stock <= 8 ? `Últimas ${stock} uds.` : `${stock} en stock`}
                        </span>
                    )}
                </div>

                <Card.Title className="fs-5 mb-2" style={{ color: '#1F2D1E', fontWeight: 700 }}>
                    {producto.nombre}
                </Card.Title>

                {producto.descripcion && (
                    <Card.Text className="text-muted small mb-3" style={{ lineHeight: 1.5 }}>
                        {producto.descripcion}
                    </Card.Text>
                )}

                <div className="mt-auto">
                    <Card.Text className="fs-4 fw-bold mb-3" style={{ color: '#2D5A27' }}>
                        ${precioFormateado}
                    </Card.Text>

                    <div className="d-grid gap-2">
                        <Link
                            to={`/producto/${producto.id}`}
                            className="btn btn-outline-success btn-sm rounded-3 fw-semibold"
                        >
                            Ver detalle
                        </Link>
                        <Button
                            className="pet-btn-primary py-2"
                            onClick={() => onAgregarAlCarrito(producto)}
                        >
                            Agregar al carrito
                        </Button>
                    </div>
                </div>
            </Card.Body>
        </Card>
    );
}

export default Producto;
