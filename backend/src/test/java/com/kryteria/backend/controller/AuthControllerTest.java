package com.kryteria.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kryteria.backend.dto.AuthResponse;
import com.kryteria.backend.dto.AuthUser;
import com.kryteria.backend.dto.LoginRequest;
import com.kryteria.backend.dto.RegisterRequest;
import com.kryteria.backend.exception.ConflictException;
import com.kryteria.backend.exception.GlobalExceptionHandler;
import com.kryteria.backend.exception.UnauthorizedException;
import com.kryteria.backend.security.JwtAuthenticationFilter;
import com.kryteria.backend.security.JwtService;
import com.kryteria.backend.security.SecurityConfig;
import com.kryteria.backend.service.UserStoreService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@Import({GlobalExceptionHandler.class, SecurityConfig.class, JwtAuthenticationFilter.class})
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private UserStoreService userStoreService;

    @MockitoBean
    private JwtService jwtService;

    @Test
    void registerCreatesUserAndReturns201() throws Exception {
        AuthUser user = new AuthUser(
                "usr-123",
                "Jordan Lee",
                "jordan@acme.io",
                "Acme Corp",
                "Technical Recruiter",
                Instant.now()
        );
        when(userStoreService.register(any(RegisterRequest.class)))
                .thenReturn(new AuthResponse("jwt-token-123", user, 86400));

        RegisterRequest req = new RegisterRequest(
                "Jordan Lee",
                "jordan@acme.io",
                "StrongPass123!",
                "Acme Corp",
                "Technical Recruiter"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").value("jwt-token-123"))
                .andExpect(jsonPath("$.user.email").value("jordan@acme.io"))
                .andExpect(jsonPath("$.user.fullName").value("Jordan Lee"));
    }

    @Test
    void registerReturns409OnDuplicateEmail() throws Exception {
        when(userStoreService.register(any(RegisterRequest.class)))
                .thenThrow(new ConflictException("An account with this email already exists."));

        RegisterRequest req = new RegisterRequest(
                "Jordan Lee",
                "jordan@acme.io",
                "StrongPass123!",
                "Acme Corp",
                "Technical Recruiter"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void registerRejectsShortPasswordWith400() throws Exception {
        RegisterRequest req = new RegisterRequest(
                "Jordan Lee",
                "jordan@acme.io",
                "short",
                "Acme Corp",
                "Technical Recruiter"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Password must be at least 8 characters long."));
    }

    @Test
    void loginRejectsInvalidCredentialsWith401() throws Exception {
        when(userStoreService.login(any(LoginRequest.class)))
                .thenThrow(new UnauthorizedException("Invalid email or password."));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest("jordan@acme.io", "wrongpass"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void meReturnsAuthenticatedUserProfile() throws Exception {
        AuthUser user = new AuthUser(
                "usr-demo",
                "Elena Vance",
                "demo@kryteria.ai",
                "Kryteria Talent Labs",
                "Lead Technical Recruiter",
                Instant.now()
        );
        when(jwtService.verifyToken("demo-jwt"))
                .thenReturn(new JwtService.TokenClaims(
                        user.id(),
                        user.email(),
                        user.fullName(),
                        user.company(),
                        user.role(),
                        Instant.now(),
                        Instant.now().plusSeconds(3600)
                ));
        when(userStoreService.findById(user.id())).thenReturn(Optional.of(user));

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer demo-jwt"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("demo@kryteria.ai"))
                .andExpect(jsonPath("$.fullName").value("Elena Vance"));
    }

    @Test
    void meRejectsUnauthenticatedRequestWith401() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }
}
