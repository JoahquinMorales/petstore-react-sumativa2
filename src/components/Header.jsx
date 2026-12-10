import React from 'react';
import { Navbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';

function Header({ carritoCount = 0, usuario = null, onLogout }) {
    const location = useLocation();
    const isActive = (ruta) => location.pathname === ruta;
    const esAdmin = !usuario?.rol || usuario.rol.toUpperCase() === 'ADMIN';

    return (
        <header className="sticky-top shadow-sm pet-header">
            <Navbar expand="lg" variant="dark" className="py-2">
                <Container>
                    <Navbar.Brand as={Link} to="/" className="text-decoration-none">
                        <h1
                            style={{
                                color: '#FFE082',
                                margin: 0,
                                fontSize: '1.65rem',
                                fontWeight: 800,
                                letterSpacing: '-0.02em',
                            }}
                        >
                            PetStore 🐾
                        </h1>
                        <p style={{ fontSize: '0.8rem', margin: 0, color: 'rgba(255,255,255,0.85)' }}>
                            Tu tienda de productos ecológicos para mascotas
                        </p>
                    </Navbar.Brand>

                    <Navbar.Toggle aria-controls="petstore-navbar-nav" />
                    <Navbar.Collapse id="petstore-navbar-nav" className="justify-content-end">
                        <Nav className="align-items-lg-center gap-1 gap-lg-2 mt-2 mt-lg-0">
                            <Nav.Link
                                as={Link}
                                to="/"
                                className={`pet-nav-link ${isActive('/') ? 'active' : ''}`}
                            >
                                Catálogo
                            </Nav.Link>
                            <Nav.Link
                                as={Link}
                                to="/contacto"
                                className={`pet-nav-link ${isActive('/contacto') ? 'active' : ''}`}
                            >
                                Contacto
                            </Nav.Link>

                            <NavDropdown
                                id="petstore-cuenta-dropdown"
                                align="end"
                                className="pet-account-dropdown"
                                title={
                                    usuario
                                        ? `👤 ${usuario.nombre || usuario.email}`
                                        : '👤 Cuenta'
                                }
                            >
                                {usuario ? (
                                    <>
                                        <NavDropdown.Header className="small text-muted">
                                            Rol: {usuario.rol || 'ADMIN'}
                                        </NavDropdown.Header>
                                        {esAdmin && (
                                            <NavDropdown.Item as={Link} to="/admin">
                                                ⚙️ Panel Admin
                                            </NavDropdown.Item>
                                        )}
                                        <NavDropdown.Divider />
                                        <NavDropdown.Item
                                            as="button"
                                            type="button"
                                            className="text-danger fw-semibold"
                                            onClick={onLogout}
                                        >
                                            Cerrar sesión
                                        </NavDropdown.Item>
                                    </>
                                ) : (
                                    <>
                                        <NavDropdown.Item as={Link} to="/login">
                                            Iniciar sesión
                                        </NavDropdown.Item>
                                        <NavDropdown.Divider />
                                        <NavDropdown.Item as={Link} to="/admin" className="text-muted small">
                                            ⚙️ Panel Admin
                                        </NavDropdown.Item>
                                    </>
                                )}
                            </NavDropdown>

                            <Nav.Item className="d-flex align-items-center ms-lg-2 my-2 my-lg-0">
                                <Link to="/carrito" className="pet-cart-pill">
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
