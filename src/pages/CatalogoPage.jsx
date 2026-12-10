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
    const [ordenPrecio, setOrdenPrecio] = useState('destacados');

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

    const productosFiltrados = productos
        .filter((prod) => {
            const coincideCategoria =
                categoriaSeleccionada === 'Todas' || prod.categoria === categoriaSeleccionada;
            const texto = busqueda.trim().toLowerCase();
            const coincideBusqueda =
                !texto ||
                (prod.nombre || '').toLowerCase().includes(texto) ||
                (prod.descripcion || '').toLowerCase().includes(texto);
            return coincideCategoria && coincideBusqueda;
        })
        .sort((a, b) => {
            if (ordenPrecio === 'menor') {
                return Number(a.precio || 0) - Number(b.precio || 0);
            }
            if (ordenPrecio === 'mayor') {
                return Number(b.precio || 0) - Number(a.precio || 0);
            }
            return 0;
        });

    return (
        <div>
            <Container className="my-4">
                <div className="text-center hero-section pet-hero">
                    <span className="pet-hero-badge">🌿 Tienda Sustentable para Mascotas</span>
                    <h2 className="display-6 fw-bold mb-2" style={{ color: '#FFE082' }}>
                        Bienvenido a PetStore
                    </h2>
                    <p className="fs-5 mb-4 mx-auto" style={{ maxWidth: '640px', opacity: 0.94 }}>
                        Las mejores comodidades y productos ecológicos para hacer feliz a tu mascota.
                    </p>
                    <div className="d-flex justify-content-center gap-2 gap-md-3 flex-wrap">
                        <span className="pet-hero-chip">🚚 Envío gratis en todos los pedidos</span>
                        <span className="pet-hero-chip">♻️ Materiales eco-friendly</span>
                        <span className="pet-hero-chip">🔒 Compra protegida</span>
                    </div>
                </div>
            </Container>

            <Container className="my-4 pb-4" id="productos">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                    <h2 className="mb-0" style={{ color: '#2D5A27', fontWeight: 800 }}>
                        Nuestros Productos
                    </h2>
                    <span className="badge bg-white text-success border rounded-pill px-3 py-2 shadow-sm">
                        {productosFiltrados.length} productos disponibles
                    </span>
                </div>

                {!cargando && (
                    <div className="pet-filter-bar mb-4">
                        <Row className="g-3 align-items-center">
                            <Col xs={12} md={6}>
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
                            <Col xs={12} sm={6} md={3}>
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
                            <Col xs={12} sm={6} md={3}>
                                <Form.Label htmlFor="catalogo-orden" className="visually-hidden">
                                    Ordenar por precio
                                </Form.Label>
                                <Form.Select
                                    id="catalogo-orden"
                                    aria-label="Ordenar por precio"
                                    value={ordenPrecio}
                                    onChange={(e) => setOrdenPrecio(e.target.value)}
                                >
                                    <option value="destacados">Ordenar: Destacados</option>
                                    <option value="menor">Precio: Menor a mayor</option>
                                    <option value="mayor">Precio: Mayor a menor</option>
                                </Form.Select>
                            </Col>
                        </Row>
                    </div>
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
