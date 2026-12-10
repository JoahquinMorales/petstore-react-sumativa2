package com.petstore.backend.controller;

import com.petstore.backend.model.Producto;
import com.petstore.backend.service.ProductoService;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints REST del catalogo: /api/productos.
 * Lectura publica; escritura protegida por AuthInterceptor.
 */
@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final ProductoService productoService;

    @GetMapping
    public List<Producto> listar() {
        return productoService.listarTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> obtener(@PathVariable Long id) {
        return productoService.buscarPorId(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> noEncontrado(id));
    }

    @PostMapping
    public ResponseEntity<?> crear(@RequestBody Producto producto) {
        String error = validar(producto);
        if (error != null) {
            return ResponseEntity.badRequest().body(Map.of("error", error));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(productoService.crear(producto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(@PathVariable Long id, @RequestBody Producto producto) {
        String error = validar(producto);
        if (error != null) {
            return ResponseEntity.badRequest().body(Map.of("error", error));
        }
        return productoService.actualizar(id, producto)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> noEncontrado(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        if (!productoService.eliminar(id)) {
            return noEncontrado(id);
        }
        return ResponseEntity.ok(Map.of("mensaje", "Producto eliminado", "id", id));
    }

    private String validar(Producto producto) {
        if (producto == null) {
            return "El cuerpo de la peticion es obligatorio";
        }
        if (producto.getNombre() == null || producto.getNombre().isBlank()) {
            return "El nombre es obligatorio";
        }
        if (producto.getPrecio() == null || producto.getPrecio() <= 0) {
            return "El precio debe ser mayor a 0";
        }
        return null;
    }

    private ResponseEntity<?> noEncontrado(Long id) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Producto con id " + id + " no encontrado"));
    }
}
