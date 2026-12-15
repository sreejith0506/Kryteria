package com.kryteria.backend.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Request payload for AI-assisted resume section bullet/summary enhancement.
 */
public record ResumeEnhanceRequest(
        @NotBlank(message = "Section type is required.")
        String sectionType,
        @NotBlank(message = "Raw text is required for enhancement.")
        String rawText,
        String targetRole
) {
}
