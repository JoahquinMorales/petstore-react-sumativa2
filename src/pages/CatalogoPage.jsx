import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Spinner, Alert, Form, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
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

    const contarPorCategoria = (cat) =>
        cat === 'Todas'
            ? productos.length
            : productos.filter((p) => p.categoria === cat).length;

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

    const destacado = productos[0] || null;

    return (
        <div>
            {/* Split Hero Editorial en 2 columnas */}
            <Container className="my-4">
                <section className="hero-section pet-hero-split pet-fade-up">
                    <Row className="align-items-center g-4">
                        <Col xs={12} lg={7}>
                            <span className="pet-hero-kicker">Colección Natural 2026</span>
                            <h2
                                className="display-5 fw-bold mb-3"
                                style={{ color: '#F7F4EF', letterSpacing: '-0.025em', lineHeight: 1.15 }}
                            >
                                Cuidado consciente y ecológico para tu mascota
                            </h2>
                            <p className="fs-6 mb-4" style={{ color: '#D7CFC3', maxWidth: '540px', lineHeight: 1.65 }}>
                                Selección curada de alimentos orgánicos, descanso sostenible y hábitats diseñados para el bienestar diario de perros, gatos, reptiles y pequeñas mascotas.
                            </p>

                            <div className="d-flex flex-wrap gap-2 mb-4">
                                <a href="#productos" className="btn pet-btn-accent px-4 py-2">
                                    Explorar catálogo
                                </a>
                                <Button
                                    type="button"
                                    variant="outline-light"
                                    className="rounded-3 px-4 py-2 fw-semibold"
                                    onClick={() => {
                                        setCategoriaSeleccionada('Todas');
                                        setBusqueda('');
                                        setOrdenPrecio('menor');
                                    }}
                                >
                                    Ver precios más bajos
                                </Button>
                            </div>

                            <div className="d-flex flex-wrap gap-4 pt-2">
                                <div className="pet-hero-stat">
                                    <div className="fs-4 fw-bold text-white">{productos.length}</div>
                                    <div className="small" style={{ color: '#C7BEB1' }}>Productos</div>
                                </div>
                                <div className="pet-hero-stat">
                                    <div className="fs-4 fw-bold text-white">{Math.max(categorias.length - 1, 0)}</div>
                                    <div className="small" style={{ color: '#C7BEB1' }}>Categorías</div>
                                </div>
                                <div className="pet-hero-stat">
                                    <div className="fs-4 fw-bold text-white">100 %</div>
                                    <div className="small" style={{ color: '#C7BEB1' }}>Eco-friendly</div>
                                </div>
                            </div>
                        </Col>

                        <Col xs={12} lg={5}>
                            {destacado && (
                                <div className="pet-hero-spotlight">
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <span
                                            className="badge rounded-pill px-3 py-1 fw-semibold"
                                            style={{ backgroundColor: '#E1E7E2', color: '#37473A' }}
                                        >
                                            ★ Destacado del mes
                                        </span>
                                        <span className="small fw-bold" style={{ color: '#B86B43' }}>
                                            Desde ${Number(destacado.precio).toLocaleString('es-CL')}
                                        </span>
                                    </div>
                                    <div
                                        className="rounded-3 d-flex align-items-center justify-content-center p-3 mb-3"
                                        style={{ backgroundColor: '#E2DBD0', height: '165px' }}
                                    >
                                        <img
                                            src={destacado.imagen}
                                            alt="Producto destacado PetStore"
                                            style={{ maxHeight: '140px', maxWidth: '100%', objectFit: 'contain' }}
                                        />
                                    </div>
                                    <h5 className="fw-bold mb-1" style={{ color: '#23201D' }}>
                                        Selección Ecológica Premium
                                    </h5>
                                    <p className="small mb-3 text-muted">
                                        Productos testeados y libres de químicos agresivos para el cuidado diario.
                                    </p>
                                    <div className="d-flex gap-2">
                                        <Button
                                            size="sm"
                                            className="pet-btn-primary flex-grow-1 py-2"
                                            onClick={() => onAgregarAlCarrito(destacado)}
                                        >
                                            Añadir destacado
                                        </Button>
                                        <Link
                                            to={`/producto/${destacado.id}`}
                                            className="btn pet-btn-outline btn-sm py-2 px-3"
                                        >
                                            Ver ficha
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </Col>
                    </Row>
                </section>
            </Container>

            {/* Nueva estructura de 2 columnas: Sidebar izquierdo + Grilla derecha */}
            <Container className="my-4 pb-5" id="productos">
                {usandoFallback && (
                    <Alert variant="warning" className="py-2 small rounded-3 border-0 shadow-sm mb-4">
                        Mostrando catálogo local de respaldo (backend en <code>http://localhost:8080/api</code> no disponible).
                    </Alert>
                )}

                <Row className="g-4 align-items-start">
                    {/* Sidebar de búsqueda, categorías y orden */}
                    <Col xs={12} lg={3}>
                        <aside className="pet-sidebar pet-sidebar-sticky">
                            <h5 className="fw-bold mb-3" style={{ color: '#23201D' }}>
                                Filtrar tienda
                            </h5>

                            <div className="mb-3">
                                <Form.Label htmlFor="catalogo-busqueda" className="small fw-bold text-muted mb-1">
                                    Buscar
                                </Form.Label>
                                <Form.Control
                                    id="catalogo-busqueda"
                                    type="search"
                                    autoComplete="off"
                                    placeholder="Buscar por nombre o descripción..."
                                    value={busqueda}
                                    onChange={(e) => setBusqueda(e.target.value)}
                                />
                            </div>

                            <div className="mb-3">
                                <Form.Label htmlFor="catalogo-categoria" className="small fw-bold text-muted mb-1">
                                    Categoría
                                </Form.Label>
                                <Form.Select
                                    id="catalogo-categoria"
                                    aria-label="Filtrar por categoría"
                                    value={categoriaSeleccionada}
                                    onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                                    className="mb-2"
                                >
                                    {categorias.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat === 'Todas' ? 'Todas las categorías' : cat}
                                        </option>
                                    ))}
                                </Form.Select>

                                <div className="d-none d-lg-flex flex-column gap-1 mt-2">
                                    {categorias.map((cat) => (
                                        <button
                                            key={cat}
                                            type="button"
                                            className={`pet-sidebar-cat-btn ${
                                                categoriaSeleccionada === cat ? 'active' : ''
                                            }`}
                                            onClick={() => setCategoriaSeleccionada(cat)}
                                        >
                                            <span>{cat}</span>
                                            <span className="small opacity-75">
                                                {contarPorCategoria(cat)}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="mb-3">
                                <Form.Label htmlFor="catalogo-orden" className="small fw-bold text-muted mb-1">
                                    Ordenar por
                                </Form.Label>
                                <Form.Select
                                    id="catalogo-orden"
                                    aria-label="Ordenar por precio"
                                    value={ordenPrecio}
                                    onChange={(e) => setOrdenPrecio(e.target.value)}
                                >
                                    <option value="destacados">Destacados</option>
                                    <option value="menor">Precio: Menor a mayor</option>
                                    <option value="mayor">Precio: Mayor a menor</option>
                                </Form.Select>
                            </div>

                            {(busqueda || categoriaSeleccionada !== 'Todas' || ordenPrecio !== 'destacados') && (
                                <Button
                                    type="button"
                                    size="sm"
                                    className="pet-btn-outline w-100 mb-3"
                                    onClick={() => {
                                        setBusqueda('');
                                        setCategoriaSeleccionada('Todas');
                                        setOrdenPrecio('destacados');
                                    }}
                                >
                                    Limpiar filtros
                                </Button>
                            )}

                            <div
                                className="rounded-3 p-3 small"
                                style={{ backgroundColor: '#E1E7E2', color: '#37473A' }}
                            >
                                <div className="fw-bold mb-1">🌿 Compromiso PetStore</div>
                                Empaques reciclables y despacho carbono-neutral en todos tus pedidos.
                            </div>
                        </aside>
                    </Col>

                    {/* Grilla de productos */}
                    <Col xs={12} lg={9}>
                        <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3 pb-2 border-bottom" style={{ borderColor: '#D7CFC3' }}>
                            <div>
                                <h2 className="mb-0" style={{ color: '#23201D', fontWeight: 800, letterSpacing: '-0.02em' }}>
                                    Nuestros Productos
                                </h2>
                                <span className="small text-muted">
                                    {categoriaSeleccionada === 'Todas'
                                        ? 'Catálogo completo'
                                        : `Categoría: ${categoriaSeleccionada}`}
                                </span>
                            </div>
                            <span
                                className="badge rounded-pill px-3 py-2 fw-semibold"
                                style={{ backgroundColor: '#F7F4EF', color: '#23201D', border: '1px solid #D7CFC3' }}
                            >
                                {productosFiltrados.length} productos disponibles
                            </span>
                        </div>

                        {cargando ? (
                            <div className="text-center py-5">
                                <Spinner animation="border" role="status" style={{ color: '#4A5D4E' }}>
                                    <span className="visually-hidden">Cargando productos...</span>
                                </Spinner>
                                <p className="mt-2 text-muted">Cargando catálogo...</p>
                            </div>
                        ) : productosFiltrados.length === 0 ? (
                            <Alert variant="secondary" className="text-center rounded-4 border-0">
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
                    </Col>
                </Row>
            </Container>
        </div>
    );
}

export default CatalogoPage;
