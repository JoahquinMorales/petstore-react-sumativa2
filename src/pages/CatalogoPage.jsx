import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import Producto from '../components/Producto';
import { getProductos } from '../services/api';
import { listaProductos } from '../data/productos';

function CatalogoPage({ onAgregarAlCarrito }) {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [usandoFallback, setUsandoFallback] = useState(false);

    useEffect(() => {
        let activo = true;

        const cargarProductos = async () => {
            try {
                const data = await getProductos();
                if (!activo) return;

                if (Array.isArray(data) && data.length > 0) {
                    setProductos(data);
                    setUsandoFallback(false);
                } else {
                    setProductos(listaProductos);
                    setUsandoFallback(true);
                }
            } catch (error) {
                if (!activo) return;
                // Fallback automático si el backend Spring Boot aún no está encendido
                setProductos(listaProductos);
                setUsandoFallback(true);
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        };

        cargarProductos();
        return () => {
            activo = false;
        };
    }, []);

    return (
        <div>
            <Container
                className="text-center my-4 hero-section"
                style={{
                    background: 'linear-gradient(135deg, #2D5A27, #708090)',
                    color: 'white',
                    padding: '2.5rem',
                    borderRadius: '12px',
                }}
            >
                <h2 style={{ color: '#E6A100', fontWeight: 'bold' }}>Bienvenido a PetStore</h2>
                <p className="fs-5 mb-0">
                    Las mejores comodidades y productos ecológicos para hacer feliz a tu mascota.
                </p>
            </Container>

            <Container className="my-4" id="productos">
                <div className="d-flex justify-content-between align-items-center flex-wrap mb-4">
                    <h2 className="mb-0" style={{ color: '#2D5A27', fontWeight: 'bold' }}>
                        Nuestros Productos
                    </h2>
                    <span className="text-muted small">
                        {productos.length} productos disponibles
                    </span>
                </div>

                {usandoFallback && (
                    <Alert variant="info" className="py-2 small">
                        Mostrando catálogo local de respaldo (backend en <code>http://localhost:8080/api</code> no disponible).
                    </Alert>
                )}

                {cargando ? (
                    <div className="text-center py-5">
                        <Spinner animation="border" role="status" variant="success">
                            <span className="visually-hidden">Cargando productos...</span>
                        </Spinner>
                        <p className="mt-2 text-muted">Cargando catálogo...</p>
                    </div>
                ) : (
                    <Row className="g-4">
                        {productos.map((producto) => (
                            <Col key={producto.id} xs={12} md={6} lg={4}>
                                <Producto
                                    producto={producto}
                                    onAgregarAlCarrito={onAgregarAlCarrito}
                                />
                            </Col>
                        ))}
                    </Row>
                )}
            </Container>
        </div>
    );
}

export default CatalogoPage;
