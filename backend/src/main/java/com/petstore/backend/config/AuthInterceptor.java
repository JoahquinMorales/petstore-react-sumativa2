package com.petstore.backend.config;

import com.petstore.backend.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Interceptor liviano de seguridad para operaciones de escritura en /api/productos.
 * Permite GET y OPTIONS sin autenticacion; exige Bearer token valido para POST, PUT y DELETE.
 */
@Component
@RequiredArgsConstructor
public class AuthInterceptor implements HandlerInterceptor {

    private final AuthService authService;

    @Override
    public boolean preHandle(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler
    ) throws Exception {
        String metodo = request.getMethod();

        if (HttpMethod.OPTIONS.matches(metodo) || HttpMethod.GET.matches(metodo)) {
            return true;
        }

        String headerAuth = request.getHeader("Authorization");
        if (headerAuth != null && headerAuth.startsWith("Bearer ")) {
            String token = headerAuth.substring(7).trim();
            if (authService.esTokenValido(token)) {
                boolean esAdmin = authService.obtenerRol(token)
                        .map(rol -> "ADMIN".equalsIgnoreCase(rol))
                        .orElse(false);
                if (esAdmin) {
                    return true;
                }
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.setContentType("application/json;charset=UTF-8");
                response.getWriter().write("{\"error\":\"Acceso denegado. Se requiere rol ADMIN.\"}");
                return false;
            }
        }

        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"error\":\"No autorizado. Token Bearer faltante o invalido.\"}");
        return false;
    }
}
