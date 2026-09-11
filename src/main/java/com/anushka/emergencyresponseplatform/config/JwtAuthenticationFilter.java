package com.anushka.emergencyresponseplatform.config;

import com.anushka.emergencyresponseplatform.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtService jwtService;

    public JwtAuthenticationFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        // Fast exit for CORS preflight requests
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        // 1. Get Authorization header
        String authHeader = request.getHeader("Authorization");

        // 2. If there is no Bearer token, continue normally (anonymous)
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        // 3. Extract JWT (never log the raw token value)
        String token = authHeader.substring(7).trim();

        if (token.isEmpty()) {
            log.warn("[JWT] Bearer prefix present but token value is empty. Path: {}",
                    request.getRequestURI());
            filterChain.doFilter(request, response);
            return;
        }

        try {

            // 4. Validate token — throws on expiry, bad signature, malformed
            if (jwtService.isTokenValid(token)) {

                // 5. Extract email and role from JWT
                String email = jwtService.extractEmail(token);
                String role = jwtService.extractRole(token);

                if (role == null || role.isBlank()) {
                    log.warn("[JWT] Token valid but 'role' claim is missing or blank. " +
                            "Email: {}. Path: {}", email, request.getRequestURI());
                    filterChain.doFilter(request, response);
                    return;
                }

                // 6. Convert role into Spring Security authority (ROLE_USER / ROLE_ADMIN)
                SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + role.trim().toUpperCase());

                // 7. Create authenticated user
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        email,
                        null,
                        List.of(authority));

                // 8. Tell Spring Security who is logged in
                SecurityContextHolder.getContext().setAuthentication(authentication);

                log.debug("[JWT] Authenticated user: {} with role: {} for path: {}",
                        email, role, request.getRequestURI());

            } else {
                // isTokenValid returned false without throwing — treat as invalid
                log.warn("[JWT] Token validation returned false (likely expired or malformed). " +
                        "Path: {}", request.getRequestURI());
                SecurityContextHolder.clearContext();
            }

        } catch (Exception e) {

            // Log the exception TYPE (not the token) so we can diagnose in Render logs
            // Common causes: ExpiredJwtException, MalformedJwtException, SignatureException
            log.warn(
                    "[JWT] Token validation failed — {}: {} — Path: {}",
                    e.getClass().getSimpleName(),
                    e.getMessage(),
                    request.getRequestURI());

            SecurityContextHolder.clearContext();
        }

        // 9. Continue request (Spring Security will enforce authorization rules)
        filterChain.doFilter(request, response);
    }
}
