package com.petstore.backend.service;

import com.petstore.backend.model.Usuario;
import com.petstore.backend.repository.UsuarioRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * Servicio de autenticacion y validacion de tokens Bearer firmados con HMAC-SHA256.
 */
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String HMAC_SECRET = "PetStore-EFT-Fullstack-Secret-Key-2026";
    private final UsuarioRepository usuarioRepository;
    private final Set<String> sesionesActivas = ConcurrentHashMap.newKeySet();

    /**
     * Valida email y password contra SQLite y genera la respuesta de sesion con token.
     */
    public Optional<Map<String, Object>> autenticar(String email, String password) {
        if (email == null || password == null) {
            return Optional.empty();
        }

        return usuarioRepository.findByEmail(email.trim())
                .filter(usuario -> usuario.getPassword().equals(password))
                .map(usuario -> {
                    String token = emitirToken(usuario);
                    sesionesActivas.add(token);

                    Map<String, Object> respuesta = new LinkedHashMap<>();
                    respuesta.put("token", token);
                    respuesta.put("nombre", usuario.getNombre());
                    respuesta.put("email", usuario.getEmail());
                    respuesta.put("rol", usuario.getRol());
                    return respuesta;
                });
    }

    /**
     * Verifica que el token Bearer sea valido mediante firma criptografica HMAC.
     */
    public boolean esTokenValido(String token) {
        if (token == null || token.isBlank()) {
            return false;
        }
        if (sesionesActivas.contains(token)) {
            return true;
        }

        String[] partes = token.split("\\.");
        if (partes.length != 2) {
            return false;
        }

        String firmaEsperada = firmar(partes[0]);
        return MessageDigest.isEqual(
                firmaEsperada.getBytes(StandardCharsets.UTF_8),
                partes[1].getBytes(StandardCharsets.UTF_8)
        );
    }

    /**
     * Extrae el rol codificado dentro de un token valido (formato: email|rol|timestamp).
     */
    public Optional<String> obtenerRol(String token) {
        if (!esTokenValido(token)) {
            return Optional.empty();
        }
        try {
            String[] partes = token.split("\\.");
            if (partes.length != 2) {
                return Optional.empty();
            }
            String carga = new String(Base64.getUrlDecoder().decode(partes[0]), StandardCharsets.UTF_8);
            String[] campos = carga.split("\\|");
            if (campos.length >= 2) {
                return Optional.of(campos[1]);
            }
        } catch (IllegalArgumentException ignored) {
            return Optional.empty();
        }
        return Optional.empty();
    }

    /**
     * Invalida un token en memoria al cerrar sesion.
     */
    public void cerrarSesion(String token) {
        if (token != null) {
            sesionesActivas.remove(token);
        }
    }

    private String emitirToken(Usuario usuario) {
        String carga = usuario.getEmail() + "|" + usuario.getRol() + "|" + System.currentTimeMillis();
        String cargaCodificada = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(carga.getBytes(StandardCharsets.UTF_8));
        String firma = firmar(cargaCodificada);
        return cargaCodificada + "." + firma;
    }

    private String firmar(String contenido) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec clave = new SecretKeySpec(
                    HMAC_SECRET.getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            );
            mac.init(clave);
            byte[] resultado = mac.doFinal(contenido.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(resultado);
        } catch (Exception ex) {
            throw new IllegalStateException("Error al firmar el token de autenticacion", ex);
        }
    }
}
