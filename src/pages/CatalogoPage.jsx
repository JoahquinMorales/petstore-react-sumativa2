import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Spinner, Alert, Form } from 'react-bootstrap';
import Producto from '../components/Producto';
import { getProductos } from '../services/api';
import { listaProductos } from '../data/productos';

function CatalogoPage({ onAgregarAlCarrito }) {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [usandoFallback, setUsandoFallback] = useState(false);
    const [busqueda, setBusqueda] = useState('');
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todas');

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

    const categorias = [
        'Todas',
        ...Array.from(
            new Set(productos.map((p) => p.categoria).filter(Boolean))
        ),
    ];

    const productosFiltrados = productos.filter((prod) => {
        const coincideCategoria =
            categoriaSeleccionada === 'Todas' || prod.categoria === categoriaSeleccionada;
        const texto = busqueda.trim().toLowerCase();
        const coincideBusqueda =
            !texto ||
            (prod.nombre || '').toLowerCase().includes(texto) ||
            (prod.descripcion || '').toLowerCase().includes(texto);
        return coincideCategoria && coincideBusqueda;
    });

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
                <div className="d-flex justify-content-between align-items-center flex-wrap mb-3">
                    <h2 className="mb-0" style={{ color: '#2D5A27', fontWeight: 'bold' }}>
                        Nuestros Productos
                    </h2>
                    <span className="text-muted small">
                        {productosFiltrados.length} productos disponibles
                    </span>
                </div>

                {!cargando && (
                    <Row className="g-3 mb-4">
                        <Col xs={12} md={8}>
                            <Form.Label htmlFor="catalogo-busqueda" className="visually-hidden">
                                Buscar producto
                            </Form.Label>
                            <Form.Control
                                id="catalogo-busqueda"
                                type="search"
                                autoComplete="off"
                                placeholder="Buscar por nombre o descripción..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                        </Col>
                        <Col xs={12} md={4}>
                            <Form.Label htmlFor="catalogo-categoria" className="visually-hidden">
                                Filtrar por categoría
                            </Form.Label>
                            <Form.Select
                                id="catalogo-categoria"
                                aria-label="Filtrar por categoría"
                                value={categoriaSeleccionada}
                                onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                            >
                                {categorias.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat === 'Todas' ? 'Todas las categorías' : cat}
                                    </option>
                                ))}
                            </Form.Select>
                        </Col>
                    </Row>
                )}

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
                ) : productosFiltrados.length === 0 ? (
                    <Alert variant="secondary" className="text-center">
                        No se encontraron productos que coincidan con tu búsqueda.
                    </Alert>
                ) : (
                    <Row className="g-4">
                        {productosFiltrados.map((producto) => (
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
