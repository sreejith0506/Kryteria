package com.kryteria.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kryteria.backend.dto.AnalysisResponse;
import com.kryteria.backend.dto.AuthResponse;
import com.kryteria.backend.dto.CareerSuggestion;
import com.kryteria.backend.dto.LoginRequest;
import com.kryteria.backend.dto.RegisterRequest;
import com.kryteria.backend.dto.ScreeningRecord;
import com.kryteria.backend.dto.VersionComparisonResponse;
import com.kryteria.backend.exception.ConflictException;
import com.kryteria.backend.exception.UnauthorizedException;
import com.kryteria.backend.repository.ScreeningRepository;
import com.kryteria.backend.repository.UserRepository;
import com.kryteria.backend.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DataJpaTest
@ActiveProfiles("test")
class AuthServiceTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ScreeningRepository screeningRepository;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private UserStoreService userStoreService;
    private ScreeningHistoryService screeningHistoryService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtService = new JwtService("KryteriaTestJwtSecretKey2026MustBeAtLeast256BitsLong!", 86_400_000L);
        userStoreService = new UserStoreService(userRepository, passwordEncoder, jwtService);
        screeningHistoryService = new ScreeningHistoryService(
                screeningRepository,
                userRepository,
                new ObjectMapper()
        );
    }

    @Test
    void bcryptEncoderGeneratesSaltedHashesAndVerifies() {
        String hash1 = passwordEncoder.encode("SuperSecret123!");
        String hash2 = passwordEncoder.encode("SuperSecret123!");

        assertNotEquals(hash1, hash2);
        assertTrue(passwordEncoder.matches("SuperSecret123!", hash1));
        assertFalse(passwordEncoder.matches("WrongPass123!", hash1));
    }

    @Test
    void jwtServiceSignsAndVerifiesClaimsWithJjwt() {
        AuthResponse response = userStoreService.register(new RegisterRequest(
                "Taylor Chen",
                "taylor@kryteria.io",
                "KryteriaPass99!",
                "TalentOps",
                "Hiring Manager"
        ));

        JwtService.TokenClaims claims = jwtService.verifyToken(response.token());
        assertEquals(response.user().id(), claims.userId());
        assertEquals("taylor@kryteria.io", claims.email());
        assertEquals("Taylor Chen", claims.fullName());

        assertThrows(UnauthorizedException.class, () -> jwtService.verifyToken(response.token() + "tamper"));
    }

    @Test
    void userStorePersistsToJpaAndPreventsDuplicates() {
        userStoreService.register(new RegisterRequest(
                "Maya Patel",
                "Maya@Example.com",
                "SecurePass123!",
                "Nexus AI",
                "Technical Recruiter"
        ));

        assertThrows(ConflictException.class, () -> userStoreService.register(new RegisterRequest(
                "Maya Duplicate",
                "maya@example.com",
                "SecurePass123!",
                "Nexus AI",
                "Technical Recruiter"
        )));

        AuthResponse loggedIn = userStoreService.login(new LoginRequest("maya@example.com", "SecurePass123!"));
        assertEquals("Maya Patel", loggedIn.user().fullName());
        assertNotNull(loggedIn.token());

        AuthResponse demo = userStoreService.loginDemo();
        assertEquals(UserStoreService.DEMO_EMAIL, demo.user().email());
    }

    @Test
    void screeningHistoryServicePersistsIsolatesAndComparesVersions() {
        AuthResponse userA = userStoreService.register(new RegisterRequest(
                "User A",
                "usera@kryteria.io",
                "SecurePass123!",
                "Alpha",
                "Recruiter"
        ));
        AuthResponse userB = userStoreService.register(new RegisterRequest(
                "User B",
                "userb@kryteria.io",
                "SecurePass123!",
                "Beta",
                "Recruiter"
        ));

        ScreeningRecord v1 = new ScreeningRecord(
                "scr-v1",
                "2026-12-11T10:00:00Z",
                "alex-v1.pdf",
                "Senior Engineer",
                "Java 21 Spring Boot React Kafka",
                false,
                false,
                new AnalysisResponse(
                        72,
                        "Alex Rivera",
                        "Solid Java baseline; missing Kafka.",
                        List.of("Java 21", "Spring Boot"),
                        List.of("Kafka", "Kubernetes"),
                        List.of("Built microservices"),
                        List.of(new CareerSuggestion("Backend Java Engineer", 82, "Strong Java foundation", List.of("Kafka"))),
                        "Java 21 & Spring Boot backend engineer."
                )
        );
        ScreeningRecord v2 = new ScreeningRecord(
                "scr-v2",
                "2026-12-12T10:00:00Z",
                "alex-v2.pdf",
                "Senior Engineer",
                "Java 21 Spring Boot React Kafka",
                false,
                false,
                new AnalysisResponse(
                        88,
                        "Alex Rivera",
                        "Strong match after adding Kafka streaming.",
                        List.of("Java 21", "Spring Boot", "Kafka"),
                        List.of("Kubernetes"),
                        List.of("Architected Kafka-backed microservices"),
                        List.of(new CareerSuggestion("Staff Distributed Systems Engineer", 90, "Strong Kafka & Java delivery", List.of("Kubernetes"))),
                        "Staff backend engineer specializing in Java 21, Spring Boot, and Kafka."
                )
        );

        screeningHistoryService.saveForUser(userA.user().id(), v1);
        screeningHistoryService.saveForUser(userA.user().id(), v2);

        assertEquals(2, screeningHistoryService.listForUser(userA.user().id()).size());
        assertEquals(0, screeningHistoryService.listForUser(userB.user().id()).size());
        ScreeningRecord savedV2 = screeningHistoryService.listForUser(userA.user().id()).stream()
                .filter(r -> "scr-v2".equals(r.id()))
                .findFirst()
                .orElseThrow();
        assertEquals("Staff Distributed Systems Engineer", savedV2.analysis().careerSuggestions().get(0).roleTitle());
        assertEquals("Staff backend engineer specializing in Java 21, Spring Boot, and Kafka.", savedV2.analysis().tailoredSummary());

        ScreeningRecord toggled = screeningHistoryService.toggleShortlist(userA.user().id(), "scr-v2");
        assertTrue(toggled.shortlisted());

        VersionComparisonResponse diff = screeningHistoryService.compareForUser(
                userA.user().id(), "scr-v1", "scr-v2");
        assertEquals(16, diff.scoreDelta());
        assertEquals(16, diff.scoreSpread());
        assertEquals(List.of("Kafka"), diff.resolvedGaps());
        assertEquals(List.of("Kafka"), diff.uniqueToTarget());
        assertEquals(List.of("Kubernetes"), diff.sharedMissing());

        screeningHistoryService.deleteForUser(userA.user().id(), "scr-v1");
        assertEquals(1, screeningHistoryService.listForUser(userA.user().id()).size());
    }
}
