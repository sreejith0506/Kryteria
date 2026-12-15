package com.kryteria.backend.security;

import com.kryteria.backend.dto.AuthUser;
import com.kryteria.backend.exception.UnauthorizedException;
import com.kryteria.backend.service.UserStoreService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Spring Security filter that validates JWT Bearer tokens and populates SecurityContextHolder.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    public static final String AUTH_USER_ATTR = "kryteria.authUser";
    public static final String AUTH_ERROR_ATTR = "kryteria.authError";
    private static final String BEARER_PREFIX = "Bearer ";

    private final JwtService jwtService;
    private final UserStoreService userStoreService;

    public JwtAuthenticationFilter(JwtService jwtService, UserStoreService userStoreService) {
        this.jwtService = jwtService;
        this.userStoreService = userStoreService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith(BEARER_PREFIX)) {
            String token = header.substring(BEARER_PREFIX.length()).trim();
            try {
                JwtService.TokenClaims claims = jwtService.verifyToken(token);
                AuthUser user = userStoreService.findById(claims.userId())
                        .orElseThrow(() -> new UnauthorizedException(
                                "Account session is no longer valid. Please sign in again."));

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                user,
                                null,
                                List.of(new SimpleGrantedAuthority("ROLE_USER"))
                        );
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);
                request.setAttribute(AUTH_USER_ATTR, user);
            } catch (UnauthorizedException ex) {
                SecurityContextHolder.clearContext();
                request.setAttribute(AUTH_ERROR_ATTR, ex.getMessage());
            }
        }

        filterChain.doFilter(request, response);
    }
}
