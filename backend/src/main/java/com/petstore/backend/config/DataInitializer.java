package com.petstore.backend.config;

import com.petstore.backend.model.Producto;
import com.petstore.backend.model.Usuario;
import com.petstore.backend.repository.ProductoRepository;
import com.petstore.backend.repository.UsuarioRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Precarga datos iniciales en SQLite (6 productos y usuario administrador) si las tablas estan vacias.
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    @Override
    public void run(String... args) {
        if (productoRepository.count() == 0) {
            List<Producto> productosIniciales = List.of(
                    Producto.builder()
                            .nombre("Arena para gatos")
                            .descripcion("Arena aglomerante ecologica con control natural de olores y libre de polvo.")
                            .precio(10000.0)
                            .categoria("Gatos")
                            .stock(25)
                            .imagenUrl("/assets/arena_gatos.png")
                            .build(),
                    Producto.builder()
                            .nombre("Comida para gatos")
                            .descripcion("Alimento balanceado premium con ingredientes naturales para gatos adultos.")
                            .precio(35000.0)
                            .categoria("Gatos")
                            .stock(18)
                            .imagenUrl("/assets/comida_gatos.png")
                            .build(),
                    Producto.builder()
                            .nombre("Cama para perros")
                            .descripcion("Cama acolchada con tela hipoalergenica y funda lavable para maximo descanso.")
                            .precio(15000.0)
                            .categoria("Perros")
                            .stock(12)
                            .imagenUrl("/assets/cama_perros1.png")
                            .build(),
                    Producto.builder()
                            .nombre("Pecera para tortugas")
                            .descripcion("Pecera de vidrio templado con plataforma de descanso ideal para tortugas.")
                            .precio(50000.0)
                            .categoria("Acuario y Reptiles")
                            .stock(8)
                            .imagenUrl("/assets/pecera_tortuga.png")
                            .build(),
                    Producto.builder()
                            .nombre("Calentador de agua para tortugas")
                            .descripcion("Calentador sumergible con termostato regulable para mantener la temperatura optima.")
                            .precio(15000.0)
                            .categoria("Acuario y Reptiles")
                            .stock(15)
                            .imagenUrl("/assets/calentador_pecera.png")
                            .build(),
                    Producto.builder()
                            .nombre("Jaula para conejos")
                            .descripcion("Habitat amplio y ventilado con bandeja extraible para facil limpieza.")
                            .precio(120000.0)
                            .categoria("Pequenas Mascotas")
                            .stock(5)
                            .imagenUrl("/assets/jaula_conejos.png")
                            .build()
            );
            productoRepository.saveAll(productosIniciales);
        }

        if (usuarioRepository.findByEmail("admin@petstore.cl").isEmpty()) {
            Usuario admin = Usuario.builder()
                    .nombre("Administrador PetStore")
                    .email("admin@petstore.cl")
                    .password("admin123")
                    .rol("ADMIN")
                    .build();
            usuarioRepository.save(admin);
        }

        if (usuarioRepository.findByEmail("cliente@petstore.cl").isEmpty()) {
            Usuario cliente = Usuario.builder()
                    .nombre("Cliente PetStore")
                    .email("cliente@petstore.cl")
                    .password("cliente123")
                    .rol("CLIENTE")
                    .build();
            usuarioRepository.save(cliente);
        }
    }
}
