package com.kryteria.backend.dto;

import java.util.List;

/**
 * Structured ATS analysis response returned by Gemini and exposed by the Kryteria API.
 */
public record AnalysisResponse(
        int matchScore,
        String candidateName,
        String executiveSummary,
        List<String> matchingSkills,
        List<String> missingSkills,
        List<String> bulletRewriteSuggestions,
        List<CareerSuggestion> careerSuggestions,
        String tailoredSummary
) {
}
