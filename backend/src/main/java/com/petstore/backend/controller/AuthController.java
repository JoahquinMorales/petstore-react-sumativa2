package com.petstore.backend.controller;

import com.petstore.backend.service.AuthService;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints de autenticacion: POST /api/auth/login y POST /api/auth/logout.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credenciales) {
        String email = credenciales == null ? null : credenciales.get("email");
        String password = credenciales == null ? null : credenciales.get("password");

        return authService.autenticar(email, password)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Credenciales invalidas")));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            @RequestHeader(value = "Authorization", required = false) String headerAuth
    ) {
        if (headerAuth != null && headerAuth.startsWith("Bearer ")) {
            authService.cerrarSesion(headerAuth.substring(7).trim());
        }
        return ResponseEntity.ok(Map.of("mensaje", "Sesion cerrada correctamente"));
    }
}
