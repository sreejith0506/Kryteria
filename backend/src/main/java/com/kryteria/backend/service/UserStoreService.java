package com.kryteria.backend.service;

import com.kryteria.backend.dto.AuthResponse;
import com.kryteria.backend.dto.AuthUser;
import com.kryteria.backend.dto.LoginRequest;
import com.kryteria.backend.dto.RegisterRequest;
import com.kryteria.backend.entity.UserEntity;
import com.kryteria.backend.exception.ConflictException;
import com.kryteria.backend.exception.UnauthorizedException;
import com.kryteria.backend.repository.UserRepository;
import com.kryteria.backend.security.JwtService;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

/**
 * PostgreSQL-backed user store and JWT authentication coordinator.
 */
@Service
public class UserStoreService {

    public static final String DEMO_EMAIL = "demo@kryteria.ai";
    public static final String DEMO_PASSWORD = "KryteriaDemo123!";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserStoreService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void ensureDemoUserSeeded() {
        if (!userRepository.existsByEmailIgnoreCase(DEMO_EMAIL)) {
            userRepository.save(createDemoUserEntity());
        }
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        String fullName = request.fullName().trim();
        String company = request.company() != null && !request.company().isBlank()
                ? request.company().trim()
                : "Independent Workspace";
        String role = request.role() != null && !request.role().isBlank()
                ? request.role().trim()
                : "Technical Recruiter";

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists. Please sign in instead.");
        }

        UserEntity created = new UserEntity(
                "usr-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12),
                fullName,
                email,
                company,
                role,
                passwordEncoder.encode(request.password()),
                Instant.now()
        );

        UserEntity saved = userRepository.save(created);
        AuthUser publicUser = saved.toPublicUser();
        return new AuthResponse(jwtService.generateToken(publicUser), publicUser, jwtService.getTtlSeconds());
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());

        UserEntity existing = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedException(
                        "Invalid email or password. Please verify your credentials."));

        if (!passwordEncoder.matches(request.password(), existing.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password. Please verify your credentials.");
        }

        AuthUser publicUser = existing.toPublicUser();
        return new AuthResponse(jwtService.generateToken(publicUser), publicUser, jwtService.getTtlSeconds());
    }

    @Transactional
    public AuthResponse loginDemo() {
        UserEntity demoUser = userRepository.findByEmailIgnoreCase(DEMO_EMAIL)
                .orElseGet(() -> userRepository.save(createDemoUserEntity()));

        AuthUser publicUser = demoUser.toPublicUser();
        return new AuthResponse(jwtService.generateToken(publicUser), publicUser, jwtService.getTtlSeconds());
    }

    @Transactional(readOnly = true)
    public Optional<AuthUser> findById(String userId) {
        if (userId == null || userId.isBlank()) {
            return Optional.empty();
        }
        return userRepository.findById(userId).map(UserEntity::toPublicUser);
    }

    private UserEntity createDemoUserEntity() {
        return new UserEntity(
                "usr-demo-recruiter",
                "Elena Vance",
                DEMO_EMAIL,
                "Kryteria Talent Labs",
                "Lead Technical Recruiter",
                passwordEncoder.encode(DEMO_PASSWORD),
                Instant.now()
        );
    }

    private static String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
