package com.kryteria.backend.controller;

import com.kryteria.backend.dto.AnalysisResponse;
import com.kryteria.backend.dto.AuthUser;
import com.kryteria.backend.dto.ScreeningRecord;
import com.kryteria.backend.dto.VersionComparisonResponse;
import com.kryteria.backend.exception.GlobalExceptionHandler;
import com.kryteria.backend.security.JwtAuthenticationFilter;
import com.kryteria.backend.security.JwtService;
import com.kryteria.backend.security.SecurityConfig;
import com.kryteria.backend.service.ScreeningHistoryService;
import com.kryteria.backend.service.UserStoreService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ScreeningController.class)
@Import({GlobalExceptionHandler.class, SecurityConfig.class, JwtAuthenticationFilter.class})
class ScreeningControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ScreeningHistoryService screeningHistoryService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserStoreService userStoreService;

    @BeforeEach
    void setUpAuth() {
        AuthUser mockUser = new AuthUser(
                "usr-1",
                "Test Recruiter",
                "recruiter@kryteria.ai",
                "Kryteria Labs",
                "Technical Recruiter",
                Instant.now()
        );
        when(jwtService.verifyToken("valid-jwt"))
                .thenReturn(new JwtService.TokenClaims(
                        mockUser.id(),
                        mockUser.email(),
                        mockUser.fullName(),
                        mockUser.company(),
                        mockUser.role(),
                        Instant.now(),
                        Instant.now().plusSeconds(3600)
                ));
        when(userStoreService.findById(mockUser.id())).thenReturn(Optional.of(mockUser));
    }

    @Test
    void screeningsEndpointRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/screenings"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void compareEndpointReturnsServerComputedVersionDelta() throws Exception {
        ScreeningRecord base = new ScreeningRecord(
                "scr-1",
                "2026-12-11T10:00:00Z",
                "resume_v1.pdf",
                "Java SDE",
                "Java Spring Boot Kafka",
                false,
                false,
                new AnalysisResponse(70, "Alex", "Baseline", List.of("Java"), List.of("Kafka"), List.of("b1"), List.of(), "Baseline summary")
        );
        ScreeningRecord target = new ScreeningRecord(
                "scr-2",
                "2026-12-12T10:00:00Z",
                "resume_v2.pdf",
                "Java SDE",
                "Java Spring Boot Kafka",
                false,
                true,
                new AnalysisResponse(88, "Alex", "Improved", List.of("Java", "Kafka"), List.of(), List.of("b2"), List.of(), "Improved summary")
        );

        when(screeningHistoryService.compareForUser("usr-1", "scr-1", "scr-2"))
                .thenReturn(new VersionComparisonResponse(
                        base,
                        target,
                        18,
                        18,
                        "Alex",
                        List.of("Java"),
                        List.of(),
                        List.of("Kafka"),
                        List.of(),
                        List.of("Kafka")
                ));

        mockMvc.perform(get("/api/screenings/compare")
                        .param("baseId", "scr-1")
                        .param("targetId", "scr-2")
                        .header("Authorization", "Bearer valid-jwt"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.scoreDelta").value(18))
                .andExpect(jsonPath("$.resolvedGaps[0]").value("Kafka"))
                .andExpect(jsonPath("$.uniqueToTarget[0]").value("Kafka"));
    }
}
