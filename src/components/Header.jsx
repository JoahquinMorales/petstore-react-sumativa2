import React from 'react';
import { Navbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';

function Header({ carritoCount = 0, usuario = null, onLogout }) {
    const location = useLocation();
    const isActive = (ruta) => location.pathname === ruta;
    const esAdmin = !usuario?.rol || usuario.rol.toUpperCase() === 'ADMIN';

    return (
        <header className="sticky-top pet-header">
            <div className="pet-announcement">
                Envío gratis en todo Chile · Productos 100 % ecológicos y responsables para tu mascota
            </div>
            <Navbar expand="lg" variant="light" className="py-2">
                <Container>
                    <Navbar.Brand as={Link} to="/" className="text-decoration-none me-lg-4">
                        <h1 className="pet-brand-title">PetStore 🐾</h1>
                        <p className="pet-brand-sub">Natural Pet Essentials</p>
                    </Navbar.Brand>

                    <Navbar.Toggle aria-controls="petstore-navbar-nav" />
                    <Navbar.Collapse id="petstore-navbar-nav">
                        <Nav className="me-auto align-items-lg-center gap-1 mt-2 mt-lg-0">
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
                        </Nav>

                        <Nav className="align-items-lg-center gap-2 mt-2 mt-lg-0">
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

                            <Nav.Item className="d-flex align-items-center my-2 my-lg-0">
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
