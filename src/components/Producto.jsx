import React from 'react';
import { Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Producto({ producto, onAgregarAlCarrito }) {
    const precioFormateado = Number(producto.precio || 0).toLocaleString('es-CL');
    const stock = producto.stock;

    return (
        <Card className="shadow-sm h-100 pet-card pet-fade-up">
            <div className="pet-card-img-wrap">
                <div className="pet-card-meta-row">
                    {producto.categoria && (
                        <span className="pet-card-cat-badge">{producto.categoria}</span>
                    )}
                    {stock !== undefined && (
                        <span
                            className={`pet-card-stock-badge ${
                                stock <= 8 ? 'pet-card-stock-low' : 'pet-card-stock-ok'
                            }`}
                        >
                            {stock <= 8 ? `Últimas ${stock}` : `Stock: ${stock}`}
                        </span>
                    )}
                </div>
                <div className="pet-card-img-frame">
                    <Card.Img
                        variant="top"
                        src={producto.imagen}
                        alt={producto.nombre}
                        className="pet-card-img"
                    />
                </div>
            </div>
            <Card.Body className="d-flex flex-column p-3 p-md-4">
                <Card.Title className="fs-6 mb-2" style={{ color: '#23201D', fontWeight: 700, lineHeight: 1.35 }}>
                    {producto.nombre}
                </Card.Title>

                {producto.descripcion && (
                    <Card.Text className="small mb-3 pet-card-desc">
                        {producto.descripcion}
                    </Card.Text>
                )}

                <div className="mt-auto pt-2 border-top" style={{ borderColor: '#E2DBD0' }}>
                    <div className="d-flex align-items-baseline justify-content-between mb-3">
                        <Card.Text className="fs-5 fw-bold mb-0" style={{ color: '#37473A' }}>
                            ${precioFormateado}
                        </Card.Text>
                        <span className="small text-muted fw-semibold">CLP</span>
                    </div>

                    <div className="d-grid gap-2">
                        <Button
                            size="sm"
                            className="pet-btn-accent py-2"
                            onClick={() => onAgregarAlCarrito(producto)}
                        >
                            Agregar al carrito
                        </Button>
                        <Link
                            to={`/producto/${producto.id}`}
                            className="btn pet-btn-outline btn-sm py-2"
                        >
                            Ver detalle
                        </Link>
                    </div>
                </div>
            </Card.Body>
        </Card>
    );
}

export default Producto;
