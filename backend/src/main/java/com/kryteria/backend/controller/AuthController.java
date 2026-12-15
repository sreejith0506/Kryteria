package com.kryteria.backend.controller;

import com.kryteria.backend.dto.AuthResponse;
import com.kryteria.backend.dto.AuthUser;
import com.kryteria.backend.dto.LoginRequest;
import com.kryteria.backend.dto.RegisterRequest;
import com.kryteria.backend.exception.UnauthorizedException;
import com.kryteria.backend.security.JwtAuthenticationFilter;
import com.kryteria.backend.service.UserStoreService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * REST endpoints for Kryteria user registration, login, demo sessions, and profile verification.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserStoreService userStoreService;

    public AuthController(UserStoreService userStoreService) {
        this.userStoreService = userStoreService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userStoreService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(userStoreService.login(request));
    }

    @PostMapping("/demo")
    public ResponseEntity<AuthResponse> demoLogin() {
        return ResponseEntity.ok(userStoreService.loginDemo());
    }

    @GetMapping("/me")
    public ResponseEntity<AuthUser> me(
            @AuthenticationPrincipal AuthUser principal,
            HttpServletRequest request) {
        if (principal != null) {
            return ResponseEntity.ok(principal);
        }
        Object attr = request.getAttribute(JwtAuthenticationFilter.AUTH_USER_ATTR);
        if (attr instanceof AuthUser user) {
            return ResponseEntity.ok(user);
        }
        throw new UnauthorizedException("Authentication required.");
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout() {
        return ResponseEntity.ok(Map.of("message", "Signed out successfully."));
    }
}
