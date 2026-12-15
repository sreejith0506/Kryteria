package com.kryteria.backend.dto;

/**
 * Response payload containing the quantified, ATS-optimized resume text.
 */
public record ResumeEnhanceResponse(
        String enhancedText
) {
}
