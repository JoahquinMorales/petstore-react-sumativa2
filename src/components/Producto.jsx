import React from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Producto({ producto, onAgregarAlCarrito }) {
    const precioFormateado = Number(producto.precio || 0).toLocaleString('es-CL');

    return (
        <Card className="text-center shadow-sm h-100" style={{ border: '2px solid #708090' }}>
            <Card.Img
                variant="top"
                src={producto.imagen}
                alt={producto.nombre}
                style={{ height: '170px', objectFit: 'contain', padding: '1rem' }}
            />
            <Card.Body className="d-flex flex-column">
                {producto.categoria && (
                    <div className="mb-2">
                        <Badge bg="secondary">{producto.categoria}</Badge>
                    </div>
                )}

                <Card.Title style={{ color: '#2D5A27', fontWeight: 'bold' }}>
                    {producto.nombre}
                </Card.Title>

                {producto.descripcion && (
                    <Card.Text className="text-muted small mb-3">
                        {producto.descripcion}
                    </Card.Text>
                )}

                <Card.Text className="fs-4 fw-bold mb-3" style={{ color: '#2D5A27' }}>
                    ${precioFormateado}
                </Card.Text>

                <div className="mt-auto d-grid gap-2">
                    <Link
                        to={`/producto/${producto.id}`}
                        className="btn btn-outline-success btn-sm"
                    >
                        Ver detalle
                    </Link>
                    <Button
                        style={{ backgroundColor: '#2D5A27', border: 'none', color: 'white' }}
                        onClick={() => onAgregarAlCarrito(producto)}
                    >
                        Agregar al carrito
                    </Button>
                </div>
            </Card.Body>
        </Card>
    );
}

export default Producto;
