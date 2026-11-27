package com.petstore.backend.service;

import com.petstore.backend.model.Producto;
import com.petstore.backend.repository.ProductoRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * Capa de negocio para las operaciones CRUD del inventario de productos.
 */
@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepository;

    public List<Producto> listarTodos() {
        return productoRepository.findAll();
    }

    public Optional<Producto> buscarPorId(Long id) {
        return productoRepository.findById(id);
    }

    public Producto crear(Producto producto) {
        producto.setId(null);
        if (producto.getStock() == null) {
            producto.setStock(10);
        }
        if (producto.getCategoria() == null || producto.getCategoria().isBlank()) {
            producto.setCategoria("General");
        }
        return productoRepository.save(producto);
    }

    public Optional<Producto> actualizar(Long id, Producto datosActualizados) {
        return productoRepository.findById(id).map(existente -> {
            existente.setNombre(datosActualizados.getNombre());
            existente.setDescripcion(datosActualizados.getDescripcion());
            existente.setPrecio(datosActualizados.getPrecio());
            existente.setCategoria(
                    datosActualizados.getCategoria() != null
                            ? datosActualizados.getCategoria()
                            : existente.getCategoria()
            );
            existente.setStock(
                    datosActualizados.getStock() != null
                            ? datosActualizados.getStock()
                            : existente.getStock()
            );
            existente.setImagenUrl(
                    datosActualizados.getImagenUrl() != null
                            ? datosActualizados.getImagenUrl()
                            : existente.getImagenUrl()
            );
            return productoRepository.save(existente);
        });
    }

    public boolean eliminar(Long id) {
        if (!productoRepository.existsById(id)) {
            return false;
        }
        productoRepository.deleteById(id);
        return true;
    }
}
