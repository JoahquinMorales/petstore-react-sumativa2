import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Alert, Spinner } from 'react-bootstrap';
import {
    getProductos,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
} from '../services/api';
import { listaProductos } from '../data/productos';

const FORM_INICIAL = {
    nombre: '',
    precio: '',
    stock: '10',
    categoria: 'General',
    imagen: '/assets/comida_perros.png',
    descripcion: '',
};

const obtenerMensajeErrorBackend = (error) => {
    const data = error?.response?.data;
    if (typeof data === 'string' && data.trim()) {
        return data.trim();
    }
    if (data && typeof data === 'object') {
        const mensaje = data.error || data.message || data.mensaje;
        if (typeof mensaje === 'string' && mensaje.trim()) {
            return mensaje.trim();
        }
    }
    const status = error?.response?.status;
    if (status === 401) return 'No autorizado. Inicia sesión nuevamente.';
    if (status === 403) return 'Acceso denegado. Se requiere rol ADMIN.';
    if (status === 400) return 'Solicitud inválida. Verifica los datos ingresados.';
    return error?.message || `Error del servidor (${status || 'desconocido'}).`;
};

function AdminPage() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [modoLocal, setModoLocal] = useState(false);

    const [form, setForm] = useState(FORM_INICIAL);
    const [editandoId, setEditandoId] = useState(null);
    const [errores, setErrores] = useState({});
    const [mensajeAlerta, setMensajeAlerta] = useState(null);

    useEffect(() => {
        let activo = true;

        const cargarProductos = async () => {
            try {
                const data = await getProductos();
                if (!activo) return;
                if (Array.isArray(data)) {
                    setProductos(data);
                    setModoLocal(false);
                } else {
                    setProductos(listaProductos);
                    setModoLocal(true);
                }
            } catch (error) {
                if (!activo) return;
                if (!error?.response) {
                    setProductos(listaProductos);
                    setModoLocal(true);
                } else {
                    setModoLocal(false);
                    setMensajeAlerta({
                        tipo: 'danger',
                        texto: obtenerMensajeErrorBackend(error),
                    });
                }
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

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const validarFormulario = () => {
        const nuevosErrores = {};

        if (!form.nombre.trim()) {
            nuevosErrores.nombre = 'El nombre del producto es obligatorio.';
        } else if (form.nombre.trim().length < 2) {
            nuevosErrores.nombre = 'El nombre debe tener al menos 2 caracteres.';
        }

        const precioNum = Number(form.precio);
        if (form.precio === '' || Number.isNaN(precioNum) || precioNum <= 0) {
            nuevosErrores.precio = 'Ingresa un precio válido mayor a 0.';
        }

        const stockNum = Number(form.stock);
        if (form.stock === '' || Number.isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
            nuevosErrores.stock = 'Ingresa un stock entero mayor o igual a 0.';
        }

        if (!form.imagen.trim()) {
            nuevosErrores.imagen = 'La ruta o URL de la imagen es obligatoria.';
        }

        setErrores(nuevosErrores);
        return Object.keys(nuevosErrores).length === 0;
    };

    const limpiarFormulario = () => {
        setForm(FORM_INICIAL);
        setEditandoId(null);
        setErrores({});
    };

    const mostrarErrorBackend = (error) => {
        setMensajeAlerta({
            tipo: 'danger',
            texto: obtenerMensajeErrorBackend(error),
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensajeAlerta(null);

        if (!validarFormulario()) return;

        const payload = {
            nombre: form.nombre.trim(),
            precio: Number(form.precio),
            stock: Number(form.stock),
            categoria: form.categoria.trim() || 'General',
            imagen: form.imagen.trim(),
            descripcion: form.descripcion.trim(),
        };

        if (editandoId !== null) {
            // Actualizar producto existente
            try {
                const actualizado = await actualizarProducto(editandoId, payload);
                const productoFinal = actualizado && actualizado.id ? actualizado : { id: editandoId, ...payload };
                setProductos((prev) =>
                    prev.map((item) => (item.id === editandoId ? productoFinal : item))
                );
                setModoLocal(false);
                setMensajeAlerta({ tipo: 'success', texto: 'Producto actualizado correctamente.' });
                limpiarFormulario();
            } catch (error) {
                if (!error?.response) {
                    // Fallback local si el backend no responde
                    setProductos((prev) =>
                        prev.map((item) => (item.id === editandoId ? { ...item, ...payload } : item))
                    );
                    setModoLocal(true);
                    setMensajeAlerta({
                        tipo: 'warning',
                        texto: 'Backend no disponible: producto actualizado en estado local.',
                    });
                    limpiarFormulario();
                } else {
                    mostrarErrorBackend(error);
                }
            }
        } else {
            // Crear nuevo producto
            try {
                const creado = await crearProducto(payload);
                const nuevoProducto =
                    creado && creado.id
                        ? creado
                        : { id: Date.now(), ...payload };
                setProductos((prev) => [...prev, nuevoProducto]);
                setModoLocal(false);
                setMensajeAlerta({ tipo: 'success', texto: 'Producto creado correctamente.' });
                limpiarFormulario();
            } catch (error) {
                if (!error?.response) {
                    const nuevoId =
                        productos.length > 0
                            ? Math.max(...productos.map((p) => Number(p.id) || 0)) + 1
                            : 1;
                    setProductos((prev) => [...prev, { id: nuevoId, ...payload }]);
                    setModoLocal(true);
                    setMensajeAlerta({
                        tipo: 'warning',
                        texto: 'Backend no disponible: producto agregado en estado local.',
                    });
                    limpiarFormulario();
                } else {
                    mostrarErrorBackend(error);
                }
            }
        }
    };

    const handleEditar = (producto) => {
        setEditandoId(producto.id);
        setForm({
            nombre: producto.nombre || '',
            precio: String(producto.precio ?? ''),
            stock: String(producto.stock ?? 10),
            categoria: producto.categoria || 'General',
            imagen: producto.imagen || '/assets/comida_perros.png',
            descripcion: producto.descripcion || '',
        });
        setErrores({});
        setMensajeAlerta(null);
    };

    const handleEliminar = async (id) => {
        setMensajeAlerta(null);
        try {
            await eliminarProducto(id);
            setProductos((prev) => prev.filter((item) => item.id !== id));
            setModoLocal(false);
            setMensajeAlerta({ tipo: 'success', texto: 'Producto eliminado correctamente.' });
            if (editandoId === id) {
                limpiarFormulario();
            }
        } catch (error) {
            if (!error?.response) {
                setProductos((prev) => prev.filter((item) => item.id !== id));
                setModoLocal(true);
                setMensajeAlerta({
                    tipo: 'warning',
                    texto: 'Backend no disponible: producto eliminado en estado local.',
                });
                if (editandoId === id) {
                    limpiarFormulario();
                }
            } else {
                mostrarErrorBackend(error);
            }
        }
    };

    const totalCategorias = new Set(productos.map((p) => p.categoria || 'General')).size;
    const stockTotal = productos.reduce((acc, p) => acc + Number(p.stock ?? 0), 0);

    return (
        <Container className="my-5">
            <h2 className="mb-1" style={{ color: '#23201D', fontWeight: 800 }}>
                Panel de Administración (CRUD de Productos)
            </h2>
            <p className="text-muted mb-4">
                Gestiona el inventario de PetStore conectado a <code>http://localhost:8080/api/productos</code>.
            </p>

            <Row className="g-3 mb-4">
                <Col xs={12} sm={4}>
                    <Card className="pet-kpi-card">
                        <Card.Body className="py-3 px-4">
                            <span className="text-muted small fw-semibold">Total de productos</span>
                            <div className="fs-3 fw-bold" style={{ color: '#23201D' }}>
                                {productos.length}
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col xs={12} sm={4}>
                    <Card className="pet-kpi-card">
                        <Card.Body className="py-3 px-4">
                            <span className="text-muted small fw-semibold">Categorías activas</span>
                            <div className="fs-3 fw-bold" style={{ color: '#23201D' }}>
                                {totalCategorias}
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col xs={12} sm={4}>
                    <Card className="pet-kpi-card">
                        <Card.Body className="py-3 px-4">
                            <span className="text-muted small fw-semibold">Unidades en stock</span>
                            <div className="fs-3 fw-bold" style={{ color: '#23201D' }}>
                                {stockTotal}
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {modoLocal && (
                <Alert variant="info" className="small py-2">
                    Operando con respaldo local porque el servidor backend no respondió.
                </Alert>
            )}

            {mensajeAlerta && (
                <Alert
                    variant={mensajeAlerta.tipo}
                    dismissible
                    onClose={() => setMensajeAlerta(null)}
                >
                    {mensajeAlerta.texto}
                </Alert>
            )}

            <Row className="g-4">
                <Col xs={12} lg={4}>
                    <Card className="pet-surface-card">
                        <Card.Body className="p-4">
                            <h4 className="mb-3" style={{ color: '#23201D', fontWeight: 800 }}>
                                {editandoId !== null ? 'Editar Producto' : 'Nuevo Producto'}
                            </h4>

                            <Form noValidate onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="admin-nombre" className="fw-bold">
                                        Nombre
                                    </Form.Label>
                                    <Form.Control
                                        id="admin-nombre"
                                        name="nombre"
                                        type="text"
                                        autoComplete="off"
                                        placeholder="Ej: Collar ecológico"
                                        value={form.nombre}
                                        onChange={handleChange}
                                        isInvalid={Boolean(errores.nombre)}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errores.nombre}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="admin-precio" className="fw-bold">
                                        Precio (CLP)
                                    </Form.Label>
                                    <Form.Control
                                        id="admin-precio"
                                        name="precio"
                                        type="number"
                                        min="1"
                                        autoComplete="off"
                                        placeholder="Ej: 12990"
                                        value={form.precio}
                                        onChange={handleChange}
                                        isInvalid={Boolean(errores.precio)}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errores.precio}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="admin-stock" className="fw-bold">
                                        Stock
                                    </Form.Label>
                                    <Form.Control
                                        id="admin-stock"
                                        name="stock"
                                        type="number"
                                        min="0"
                                        step="1"
                                        autoComplete="off"
                                        placeholder="Ej: 15"
                                        value={form.stock}
                                        onChange={handleChange}
                                        isInvalid={Boolean(errores.stock)}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errores.stock}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="admin-categoria" className="fw-bold">
                                        Categoría
                                    </Form.Label>
                                    <Form.Control
                                        id="admin-categoria"
                                        name="categoria"
                                        type="text"
                                        autoComplete="off"
                                        placeholder="Ej: Perros, Gatos..."
                                        value={form.categoria}
                                        onChange={handleChange}
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="admin-imagen" className="fw-bold">
                                        Imagen (URL o ruta)
                                    </Form.Label>
                                    <Form.Control
                                        id="admin-imagen"
                                        name="imagen"
                                        type="text"
                                        autoComplete="off"
                                        placeholder="/assets/comida_perros.png"
                                        value={form.imagen}
                                        onChange={handleChange}
                                        isInvalid={Boolean(errores.imagen)}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errores.imagen}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group className="mb-4">
                                    <Form.Label htmlFor="admin-descripcion" className="fw-bold">
                                        Descripción
                                    </Form.Label>
                                    <Form.Control
                                        id="admin-descripcion"
                                        name="descripcion"
                                        as="textarea"
                                        rows={2}
                                        autoComplete="off"
                                        placeholder="Descripción breve del producto..."
                                        value={form.descripcion}
                                        onChange={handleChange}
                                    />
                                </Form.Group>

                                <div className="d-grid gap-2">
                                    <Button
                                        type="submit"
                                        className="pet-btn-primary py-2"
                                    >
                                        {editandoId !== null ? 'Guardar cambios' : 'Crear producto'}
                                    </Button>

                                    {editandoId !== null && (
                                        <Button
                                            type="button"
                                            variant="outline-secondary"
                                            onClick={limpiarFormulario}
                                        >
                                            Cancelar edición
                                        </Button>
                                    )}
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={12} lg={8}>
                    <Card className="pet-surface-card overflow-hidden">
                        <Card.Body className="p-0">
                            {cargando ? (
                                <div className="text-center py-5">
                                    <Spinner animation="border" variant="success" role="status">
                                        <span className="visually-hidden">Cargando inventario...</span>
                                    </Spinner>
                                </div>
                            ) : (
                                <Table responsive hover className="mb-0 align-middle">
                                    <thead className="pet-table-head">
                                        <tr>
                                            <th>ID</th>
                                            <th>Producto</th>
                                            <th>Categoría</th>
                                            <th className="text-center">Stock</th>
                                            <th className="text-end">Precio</th>
                                            <th className="text-center">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productos.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="text-center py-4 text-muted">
                                                    No hay productos registrados.
                                                </td>
                                            </tr>
                                        ) : (
                                            productos.map((prod) => (
                                                <tr key={prod.id}>
                                                    <td className="text-muted">{prod.id}</td>
                                                    <td>
                                                        <div className="d-flex align-items-center gap-2">
                                                            {prod.imagen && (
                                                                <img
                                                                    src={prod.imagen}
                                                                    alt={prod.nombre}
                                                                    className="rounded border bg-light p-1"
                                                                    style={{
                                                                        width: '38px',
                                                                        height: '38px',
                                                                        objectFit: 'contain',
                                                                    }}
                                                                />
                                                            )}
                                                            <span className="fw-semibold">{prod.nombre}</span>
                                                        </div>
                                                    </td>
                                                    <td>{prod.categoria || 'General'}</td>
                                                    <td className="text-center">{prod.stock ?? 10}</td>
                                                    <td className="text-end">
                                                        ${Number(prod.precio).toLocaleString('es-CL')}
                                                    </td>
                                                    <td className="text-center">
                                                        <div className="d-inline-flex gap-2">
                                                            <Button
                                                                variant="outline-primary"
                                                                size="sm"
                                                                onClick={() => handleEditar(prod)}
                                                            >
                                                                Editar
                                                            </Button>
                                                            <Button
                                                                variant="outline-danger"
                                                                size="sm"
                                                                onClick={() => handleEliminar(prod.id)}
                                                            >
                                                                Eliminar
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </Table>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default AdminPage;
