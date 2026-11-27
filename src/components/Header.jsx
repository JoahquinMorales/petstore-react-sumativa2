import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Header({ carritoCount = 0, usuario = null, onLogout }) {
    return (
        <header
            className="sticky-top shadow-sm"
            style={{ backgroundColor: '#2D5A27', borderBottom: '4px solid #E6A100', zIndex: 1030 }}
        >
            <Navbar expand="lg" variant="dark">
                <Container>
                    <Navbar.Brand as={Link} to="/" className="text-decoration-none">
                        <h1 style={{ color: '#E6A100', margin: 0, fontSize: '1.75rem' }}>PetStore 🐾</h1>
                        <p style={{ fontSize: '0.85rem', margin: 0, color: 'white' }}>
                            Tu tienda de productos ecológicos para mascotas
                        </p>
                    </Navbar.Brand>

                    <Navbar.Toggle aria-controls="petstore-navbar-nav" />
                    <Navbar.Collapse id="petstore-navbar-nav" className="justify-content-end">
                        <Nav className="align-items-lg-center gap-lg-2">
                            <Nav.Link as={Link} to="/" className="text-white fw-bold">
                                Catálogo
                            </Nav.Link>
                            <Nav.Link as={Link} to="/contacto" className="text-white fw-bold">
                                Contacto
                            </Nav.Link>
                            <Nav.Link as={Link} to="/admin" className="text-white fw-bold">
                                Admin
                            </Nav.Link>

                            {usuario ? (
                                <Nav.Item className="d-flex align-items-center gap-2 ms-lg-2 my-2 my-lg-0">
                                    <span className="text-warning small fw-semibold">
                                        {usuario.nombre || usuario.email}
                                    </span>
                                    <Button
                                        variant="outline-light"
                                        size="sm"
                                        onClick={onLogout}
                                    >
                                        Cerrar sesión
                                    </Button>
                                </Nav.Item>
                            ) : (
                                <Nav.Link as={Link} to="/login" className="text-white fw-bold">
                                    Iniciar sesión
                                </Nav.Link>
                            )}

                            <Nav.Item className="d-flex align-items-center ms-lg-2 my-2 my-lg-0">
                                <Link
                                    to="/carrito"
                                    className="badge bg-warning text-dark fs-6 text-decoration-none py-2 px-3"
                                >
                                    🛒 Carrito ({carritoCount})
                                </Link>
                            </Nav.Item>
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </header>
    );
}

export default Header;
