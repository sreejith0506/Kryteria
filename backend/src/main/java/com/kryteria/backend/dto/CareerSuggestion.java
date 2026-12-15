package com.kryteria.backend.dto;

import java.util.List;

/**
 * AI-recommended career role alignment and upskilling path derived from a candidate's resume.
 */
public record CareerSuggestion(
        String roleTitle,
        int fitPercentage,
        String reasoning,
        List<String> nextSkillsToLearn
) {
}
