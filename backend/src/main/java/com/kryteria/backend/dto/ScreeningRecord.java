package com.kryteria.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * Persisted screening record owned by an authenticated Kryteria user.
 */
public record ScreeningRecord(
        String id,
        String createdAt,
        @NotBlank(message = "Resume file name is required.")
        String fileName,
        String jobTitle,
        String jobDescription,
        boolean isDemo,
        boolean shortlisted,
        @NotNull(message = "Analysis payload is required.")
        AnalysisResponse analysis
) {
    public ScreeningRecord withShortlisted(boolean nextShortlisted) {
        return new ScreeningRecord(
                id,
                createdAt,
                fileName,
                jobTitle,
                jobDescription,
                isDemo,
                nextShortlisted,
                analysis
        );
    }
}
