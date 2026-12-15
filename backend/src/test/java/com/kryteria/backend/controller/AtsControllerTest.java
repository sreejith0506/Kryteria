package com.kryteria.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kryteria.backend.dto.AnalysisResponse;
import com.kryteria.backend.dto.AuthUser;
import com.kryteria.backend.dto.CareerSuggestion;
import com.kryteria.backend.dto.ResumeEnhanceRequest;
import com.kryteria.backend.exception.GlobalExceptionHandler;
import com.kryteria.backend.security.JwtAuthenticationFilter;
import com.kryteria.backend.security.JwtService;
import com.kryteria.backend.security.SecurityConfig;
import com.kryteria.backend.service.AtsAnalyzerService;
import com.kryteria.backend.service.PdfExtractorService;
import com.kryteria.backend.service.UserStoreService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AtsController.class)
@Import({GlobalExceptionHandler.class, SecurityConfig.class, JwtAuthenticationFilter.class})
class AtsControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private PdfExtractorService pdfExtractorService;

    @MockitoBean
    private AtsAnalyzerService atsAnalyzerService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserStoreService userStoreService;

    @BeforeEach
    void setUpAuth() {
        AuthUser mockUser = new AuthUser(
                "usr-test-1",
                "Test Recruiter",
                "recruiter@kryteria.ai",
                "Kryteria Labs",
                "Technical Recruiter",
                Instant.now()
        );
        when(jwtService.verifyToken("valid-test-token"))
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
    void healthEndpointReturnsUpWithoutAuth() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.service").value("Kryteria ATS Engine"))
                .andExpect(jsonPath("$.model").value("gemini-2.5-flash"));
    }

    @Test
    void analyzeEndpointRejectsMissingAuthToken() throws Exception {
        MockMultipartFile resume = new MockMultipartFile(
                "resume", "resume.pdf", "application/pdf", "%PDF-1.4 sample".getBytes());

        mockMvc.perform(multipart("/api/analyze")
                        .file(resume)
                        .param("jobDescription", "Looking for a Senior Engineer skilled in Java 21, Spring Boot, React, Kubernetes, and Terraform."))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void analyzeEndpointReturnsStructuredResponseWhenAuthenticated() throws Exception {
        MockMultipartFile resume = new MockMultipartFile(
                "resume", "resume.pdf", "application/pdf", "%PDF-1.4 sample".getBytes());

        when(pdfExtractorService.extractText(any())).thenReturn("Java 21 Spring Boot React");
        when(atsAnalyzerService.analyze(eq("Java 21 Spring Boot React"), any()))
                .thenReturn(new AnalysisResponse(
                        84,
                        "Alex Rivera",
                        "Strong backend and frontend alignment with minor cloud gaps.",
                        List.of("Java 21", "Spring Boot", "React"),
                        List.of("Kubernetes", "Terraform"),
                        List.of("Architected containerized Spring Boot microservices deployed via Kubernetes."),
                        List.of(new CareerSuggestion(
                                "Senior Full-Stack Java Engineer",
                                86,
                                "Strong Java 21 and React delivery.",
                                List.of("Kubernetes", "Terraform")
                        )),
                        "Senior Full-Stack Engineer specializing in Java 21, Spring Boot, and React."
                ));

        mockMvc.perform(multipart("/api/analyze")
                        .file(resume)
                        .header("Authorization", "Bearer valid-test-token")
                        .param("jobDescription", "Looking for a Senior Engineer skilled in Java 21, Spring Boot, React, Kubernetes, and Terraform."))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.matchScore").value(84))
                .andExpect(jsonPath("$.candidateName").value("Alex Rivera"))
                .andExpect(jsonPath("$.matchingSkills[0]").value("Java 21"))
                .andExpect(jsonPath("$.missingSkills[0]").value("Kubernetes"))
                .andExpect(jsonPath("$.careerSuggestions[0].roleTitle").value("Senior Full-Stack Java Engineer"))
                .andExpect(jsonPath("$.careerSuggestions[0].fitPercentage").value(86))
                .andExpect(jsonPath("$.tailoredSummary").exists());
    }

    @Test
    void analyzeRejectsBlankJobDescriptionWithJsonError() throws Exception {
        MockMultipartFile resume = new MockMultipartFile(
                "resume", "resume.pdf", "application/pdf", "%PDF-1.4 sample".getBytes());

        mockMvc.perform(multipart("/api/analyze")
                        .file(resume)
                        .header("Authorization", "Bearer valid-test-token")
                        .param("jobDescription", "   "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").exists())
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void enhanceResumeSectionReturnsQuantifiedBullets() throws Exception {
        when(atsAnalyzerService.enhanceResumeSection("experience", "built spring apis", "Backend Engineer"))
                .thenReturn("• Architected Spring Boot REST APIs serving 100K+ daily requests, reducing latency by 35%.");

        ResumeEnhanceRequest request = new ResumeEnhanceRequest(
                "experience", "built spring apis", "Backend Engineer");

        mockMvc.perform(post("/api/resume/enhance")
                        .header("Authorization", "Bearer valid-test-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enhancedText").value(
                        "• Architected Spring Boot REST APIs serving 100K+ daily requests, reducing latency by 35%."));
    }

    @Test
    void enhanceResumeSectionRequiresAuth() throws Exception {
        ResumeEnhanceRequest request = new ResumeEnhanceRequest(
                "experience", "built spring apis", "Backend Engineer");

        mockMvc.perform(post("/api/resume/enhance")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }
}
