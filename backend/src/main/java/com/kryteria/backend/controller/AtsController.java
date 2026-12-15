package com.kryteria.backend.controller;

import com.kryteria.backend.dto.AnalysisResponse;
import com.kryteria.backend.dto.ResumeEnhanceRequest;
import com.kryteria.backend.dto.ResumeEnhanceResponse;
import com.kryteria.backend.service.AtsAnalyzerService;
import com.kryteria.backend.service.PdfExtractorService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.Map;

/**
 * REST endpoints for Kryteria ATS analysis, resume section enhancement, and service health checks.
 */
@RestController
@RequestMapping("/api")
public class AtsController {

    private static final int MIN_JOB_DESCRIPTION_LENGTH = 20;

    private final PdfExtractorService pdfExtractorService;
    private final AtsAnalyzerService atsAnalyzerService;
    private final String configuredModel;

    public AtsController(
            PdfExtractorService pdfExtractorService,
            AtsAnalyzerService atsAnalyzerService,
            @Value("${spring.ai.google.genai.chat.options.model:gemini-2.5-flash}") String configuredModel) {
        this.pdfExtractorService = pdfExtractorService;
        this.atsAnalyzerService = atsAnalyzerService;
        this.configuredModel = configuredModel;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "Kryteria ATS Engine",
                "model", configuredModel,
                "timestamp", Instant.now().toString()
        ));
    }

    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AnalysisResponse> analyze(
            @RequestParam("resume") MultipartFile resume,
            @RequestParam("jobDescription") String jobDescription) {
        if (jobDescription == null || jobDescription.isBlank()) {
            throw new IllegalArgumentException("Job description is required and cannot be empty.");
        }

        String normalizedJd = jobDescription.trim();
        if (normalizedJd.length() < MIN_JOB_DESCRIPTION_LENGTH) {
            throw new IllegalArgumentException(
                    "Job description is too short. Please provide at least " + MIN_JOB_DESCRIPTION_LENGTH + " characters.");
        }

        String resumeText = pdfExtractorService.extractText(resume);
        AnalysisResponse analysis = atsAnalyzerService.analyze(resumeText, normalizedJd);
        return ResponseEntity.ok(analysis);
    }

    @PostMapping("/resume/enhance")
    public ResponseEntity<ResumeEnhanceResponse> enhanceResumeSection(
            @Valid @RequestBody ResumeEnhanceRequest request) {
        String enhanced = atsAnalyzerService.enhanceResumeSection(
                request.sectionType(),
                request.rawText(),
                request.targetRole()
        );
        return ResponseEntity.ok(new ResumeEnhanceResponse(enhanced));
    }
}
