package com.petstore.backend.config;

import com.petstore.backend.model.Producto;
import com.petstore.backend.model.Usuario;
import com.petstore.backend.repository.ProductoRepository;
import com.petstore.backend.repository.UsuarioRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Precarga datos iniciales en SQLite (30 productos y usuarios ADMIN/CLIENTE) sin duplicar existentes.
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    @Override
    public void run(String... args) {
        List<Producto> catalogoBase = List.of(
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
                        .build(),
                Producto.builder()
                        .nombre("Comida para conejos")
                        .descripcion("Mezcla rica en fibra natural y vitaminas esenciales para el cuidado digestivo.")
                        .precio(40000.0)
                        .categoria("Pequenas Mascotas")
                        .stock(20)
                        .imagenUrl("/assets/comida_conejo.png")
                        .build(),
                Producto.builder()
                        .nombre("Alimento organico para perros")
                        .descripcion("Croquetas holisticas con pollo de libre pastoreo, avena y omega 3 para pelaje brillante.")
                        .precio(32990.0)
                        .categoria("Perros")
                        .stock(22)
                        .imagenUrl("/assets/comida_organica_perros.png")
                        .build(),
                Producto.builder()
                        .nombre("Arena vegetal biodegradable")
                        .descripcion("Elaborada con fibras de maiz y pino 100% compostables, ultra absorbente y sin aroma artificial.")
                        .precio(14500.0)
                        .categoria("Gatos")
                        .stock(30)
                        .imagenUrl("/assets/arena_biodegradable_gatos.png")
                        .build(),
                Producto.builder()
                        .nombre("Cama ortopedica Eco XL")
                        .descripcion("Espuma viscoelastica de soporte articular con funda de algodon organico desmontable.")
                        .precio(28990.0)
                        .categoria("Perros")
                        .stock(9)
                        .imagenUrl("/assets/cama_ortop\u00e9dica.png")
                        .build(),
                Producto.builder()
                        .nombre("Snack natural de heno y hierbas")
                        .descripcion("Premios horneados sin azucares anadidos ideales para el desgaste dental de conejos y cobayas.")
                        .precio(8990.0)
                        .categoria("Pequenas Mascotas")
                        .stock(35)
                        .imagenUrl("/assets/snack_natural.png")
                        .build(),
                Producto.builder()
                        .nombre("Alimento salmon y arroz para gatos")
                        .descripcion("Formula hipoalergenica rica en acidos grasos esenciales para gatos esterilizados o sensibles.")
                        .precio(41990.0)
                        .categoria("Gatos")
                        .stock(14)
                        .imagenUrl("/assets/alimento_salmon.png")
                        .build(),
                Producto.builder()
                        .nombre("Alimento cachorro razas pequenas (5 kg)")
                        .descripcion("Croquetas pequenas con DHA, calcio natural y prebioticos para un crecimiento sano.")
                        .precio(24990.0)
                        .categoria("Perros")
                        .stock(19)
                        .imagenUrl("/assets/comida_perro_raza_peque\u00f1a.png")
                        .build(),
                Producto.builder()
                        .nombre("Alimento senior control de peso perros")
                        .descripcion("Receta baja en calorias con glucosamina y condroitina para cuidar las articulaciones.")
                        .precio(36500.0)
                        .categoria("Perros")
                        .stock(11)
                        .imagenUrl("/assets/alimento_perro_control_peso.png")
                        .build(),
                Producto.builder()
                        .nombre("Cama nido termica antiestres")
                        .descripcion("Diseno circular con bordes elevados de algodon reciclado que brinda sensacion de seguridad.")
                        .precio(22990.0)
                        .categoria("Perros")
                        .stock(16)
                        .imagenUrl("/assets/cama_nido_termica.png")
                        .build(),
                Producto.builder()
                        .nombre("Colchoneta impermeable de viaje eco")
                        .descripcion("Base antideslizante enrollable y resistente a la humedad, ideal para paseos y autos.")
                        .precio(18500.0)
                        .categoria("Perros")
                        .stock(21)
                        .imagenUrl("/assets/colchoneta_impermeable.png")
                        .build(),
                Producto.builder()
                        .nombre("Alimento gatos indoor control de bolas de pelo")
                        .descripcion("Alto contenido de fibra vegetal natural y taurina para gatos de interior.")
                        .precio(38990.0)
                        .categoria("Gatos")
                        .stock(17)
                        .imagenUrl("/assets/control_bolas_de_pelo.png")
                        .build(),
                Producto.builder()
                        .nombre("Alimento gatitos primera edad (3 kg)")
                        .descripcion("Nutricion completa con proteinas de alta digestibilidad para gatitos de 2 a 12 meses.")
                        .precio(21990.0)
                        .categoria("Gatos")
                        .stock(24)
                        .imagenUrl("/assets/alimento_gatos_primera_edad.png")
                        .build(),
                Producto.builder()
                        .nombre("Arena de silice ecologica sin polvo")
                        .descripcion("Cristales ligeros de larga duracion que neutralizan olores hasta por 30 dias.")
                        .precio(16990.0)
                        .categoria("Gatos")
                        .stock(28)
                        .imagenUrl("/assets/arena_silice_gatos.png")
                        .build(),
                Producto.builder()
                        .nombre("Arena aglomerante lavanda natural (12 kg)")
                        .descripcion("Formato ahorro con esencia suave de lavanda natural y aglomeracion instantanea.")
                        .precio(19500.0)
                        .categoria("Gatos")
                        .stock(15)
                        .imagenUrl("/assets/arena_aglomerante.png")
                        .build(),
                Producto.builder()
                        .nombre("Acuario panoramico LED 40 litros")
                        .descripcion("Vidrio curvo de alta transparencia con tapa desmontable e iluminacion LED de bajo consumo.")
                        .precio(74990.0)
                        .categoria("Acuario y Reptiles")
                        .stock(6)
                        .imagenUrl("/assets/acuario_led.png")
                        .build(),
                Producto.builder()
                        .nombre("Terrario compacto para reptiles pequenos")
                        .descripcion("Estructura ventilada con malla superior de seguridad para geckos y reptiles juveniles.")
                        .precio(62000.0)
                        .categoria("Acuario y Reptiles")
                        .stock(7)
                        .imagenUrl("/assets/terrario_reptiles_peque\u00f1os.png")
                        .build(),
                Producto.builder()
                        .nombre("Termocalefactor digital sumergible 100W")
                        .descripcion("Control preciso de temperatura con protector antichoque y apagado automatico.")
                        .precio(23990.0)
                        .categoria("Acuario y Reptiles")
                        .stock(13)
                        .imagenUrl("/assets/termocalefactor.png")
                        .build(),
                Producto.builder()
                        .nombre("Calentador compacto para nano acuarios 25W")
                        .descripcion("Tamano ultracompacto con ventosas reforzadas ideal para acuarios de hasta 25 litros.")
                        .precio(12990.0)
                        .categoria("Acuario y Reptiles")
                        .stock(19)
                        .imagenUrl("/assets/calentador_25w.png")
                        .build(),
                Producto.builder()
                        .nombre("Jaula modular doble nivel para cobayas")
                        .descripcion("Incluye rampa antideslizante, refugio y base profunda desmontable para limpieza rapida.")
                        .precio(98000.0)
                        .categoria("Pequenas Mascotas")
                        .stock(4)
                        .imagenUrl("/assets/jaula_cobayas.png")
                        .build(),
                Producto.builder()
                        .nombre("Corral plegable eco para conejos y hurones")
                        .descripcion("Paneles metalicos libres de plomo para crear una zona segura de juego interior o exterior.")
                        .precio(45990.0)
                        .categoria("Pequenas Mascotas")
                        .stock(10)
                        .imagenUrl("/assets/corral_plegable.png")
                        .build(),
                Producto.builder()
                        .nombre("Heno Timothy organico prensado (2 kg)")
                        .descripcion("Forraje verde de primer corte secado al sol, esencial para la salud digestiva diaria.")
                        .precio(13990.0)
                        .categoria("Pequenas Mascotas")
                        .stock(32)
                        .imagenUrl("/assets/heno_timothy.png")
                        .build(),
                Producto.builder()
                        .nombre("Pellets nutritivos para cobayas con vitamina C")
                        .descripcion("Formula balanceada enriquecida con vitamina C estabilizada y vegetales deshidratados.")
                        .precio(15990.0)
                        .categoria("Pequenas Mascotas")
                        .stock(26)
                        .imagenUrl("/assets/pellet_cobayas.png")
                        .build(),
                Producto.builder()
                        .nombre("Alimento hipoalergenico cordero y arroz perros")
                        .descripcion("Libre de granos refinados y colorantes, disenado para perros con piel o estomago sensible.")
                        .precio(44990.0)
                        .categoria("Perros")
                        .stock(12)
                        .imagenUrl("/assets/alimento_cordero_arroz.png")
                        .build(),
                Producto.builder()
                        .nombre("Arena de tofu natural soluble en agua (6 L)")
                        .descripcion("Granulos suaves de fibra de soya 100% ecologicos que no se adhieren a las patas.")
                        .precio(15500.0)
                        .categoria("Gatos")
                        .stock(27)
                        .imagenUrl("/assets/arena_tofu.png")
                        .build()
        );

        Map<String, Producto> existentesPorNombre = productoRepository.findAll().stream()
                .collect(Collectors.toMap(Producto::getNombre, Function.identity(), (a, b) -> a));

        List<Producto> porGuardar = new ArrayList<>();
        for (Producto base : catalogoBase) {
            Producto existente = existentesPorNombre.get(base.getNombre());
            if (existente == null) {
                porGuardar.add(base);
            } else if (base.getImagenUrl() != null && !base.getImagenUrl().equals(existente.getImagenUrl())) {
                existente.setImagenUrl(base.getImagenUrl());
                porGuardar.add(existente);
            }
        }

        if (!porGuardar.isEmpty()) {
            productoRepository.saveAll(porGuardar);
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
