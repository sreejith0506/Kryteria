package com.kryteria.backend.service;

import com.kryteria.backend.dto.AnalysisResponse;
import com.kryteria.backend.dto.CareerSuggestion;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

/**
 * Evaluates extracted resume text against a job description using Spring AI ChatClient and Gemini,
 * and enhances resume section notes into quantified ATS-ready bullet points.
 */
@Service
public class AtsAnalyzerService {

    private static final String SYSTEM_PROMPT = """
            You are Kryteria, an objective senior technical recruiter and enterprise Applicant Tracking System (ATS) evaluation engine.
            Analyze the candidate's resume strictly against the provided job description and return a structured JSON evaluation.

            Evaluation rules:
            1. matchScore (integer 0 to 100):
               Calculate a rigorous, skill-weighted alignment score:
               - 50% weight: Core required technical skills, languages, and frameworks explicitly verified in the resume.
               - 30% weight: Relevant engineering scope, domain experience, architecture complexity, and seniority fit.
               - 20% weight: Cloud/infrastructure, tooling, testing, CI/CD, and secondary qualifications.
               Avoid score inflation. Only award 85+ when nearly all mandatory skills and seniority expectations are clearly demonstrated.
            2. candidateName:
               Extract the candidate's full name from the resume. If not identifiable, return "Candidate".
            3. executiveSummary:
               Write 2 to 3 crisp, objective sentences summarizing overall role fit, strongest verified competencies, and the most critical skill or experience gaps.
            4. matchingSkills:
               List exact technical skills, frameworks, tools, or competencies required or valued by the job description that are clearly present in the resume (concise canonical labels, e.g., "Java 21", "Spring Boot", "PostgreSQL").
            5. missingSkills:
               List important skills, technologies, or domain requirements stated in the job description that are absent or unsubstantiated in the resume.
            6. bulletRewriteSuggestions:
               Provide 3 to 4 concrete, high-impact, metrics-driven resume bullet-point rewrites tailored to close the identified skill gaps and strengthen ATS keyword relevance.
               Each suggestion must start with a strong action verb, incorporate relevant target competencies honestly, and highlight measurable outcomes (use realistic metric placeholders like [X%] or [N ms] only where metrics are missing in the original resume).
            7. careerSuggestions:
               Recommend the top 3 best-fit job roles based strictly on the candidate's resume background and demonstrated strengths (sorted highest fitPercentage first).
               For each CareerSuggestion include:
               - roleTitle: Specific industry role title (e.g., "Backend Java & Cloud Engineer", "Platform Reliability Engineer").
               - fitPercentage: Integer 0 to 100 reflecting realistic fit for that role.
               - reasoning: 1 to 2 concise sentences explaining why the candidate's existing background maps well to this role.
               - nextSkillsToLearn: 3 to 5 concrete skills/technologies to learn next to unlock senior-level progression in that role.
            8. tailoredSummary:
               Write a crisp 2 to 3 sentence ATS-optimized professional summary written in first-person implied resume style (no "I" or "my"), tailored specifically to the target job description while staying faithful to the candidate's real background.

            Maintain strict objectivity. Do not invent candidate experience that is not implied by the resume.
            """;

    private static final String ENHANCE_SYSTEM_PROMPT = """
            You are Kryteria, an expert executive technical resume writer and ATS optimization specialist.
            Rewrite the user's rough notes into crisp, high-impact, ATS-friendly resume content tailored to the target role.

            Rules:
            - If sectionType is "summary" (case-insensitive), return a cohesive 2-3 sentence ATS-optimized professional summary in implied first-person resume voice (no "I" or "my"), highlighting core stack, architecture impact, and domain fit.
            - For any other sectionType (such as "experience" or "projects"), return 2 to 4 concise bullet points, one per line starting with "• ". Start each bullet with a strong action verb, weave in relevant technical keywords naturally, and quantify outcomes (using realistic placeholders like [X%] only if no numbers exist in the input).
            - Return ONLY the rewritten resume text with no markdown headers, preamble, or commentary.
            """;

    private final ChatClient chatClient;
    private final String apiKey;

    public AtsAnalyzerService(
            ChatClient.Builder chatClientBuilder,
            @Value("${spring.ai.google.genai.api-key:}") String apiKey) {
        this.chatClient = chatClientBuilder.build();
        this.apiKey = apiKey;
    }

    public AnalysisResponse analyze(String resumeText, String jobDescription) {
        ensureApiKeyConfigured();

        String userPrompt = """
                ### JOB DESCRIPTION
                %s

                ### CANDIDATE RESUME TEXT
                %s
                """.formatted(jobDescription, resumeText);

        AnalysisResponse response = chatClient.prompt()
                .system(SYSTEM_PROMPT)
                .user(userPrompt)
                .call()
                .entity(AnalysisResponse.class);

        if (response == null) {
            throw new IllegalStateException("The AI model returned an empty analysis response.");
        }

        return normalizeResponse(response);
    }

    public String enhanceResumeSection(String sectionType, String rawText, String targetRole) {
        ensureApiKeyConfigured();

        String normalizedRole = (targetRole == null || targetRole.isBlank())
                ? "Senior Software Engineer"
                : targetRole.trim();

        String userPrompt = """
                Section Type: %s
                Target Role: %s

                Raw Notes:
                %s
                """.formatted(sectionType.trim(), normalizedRole, rawText.trim());

        String enhanced = chatClient.prompt()
                .system(ENHANCE_SYSTEM_PROMPT)
                .user(userPrompt)
                .call()
                .content();

        if (enhanced == null || enhanced.isBlank()) {
            throw new IllegalStateException("The AI model returned empty enhanced resume text.");
        }

        return enhanced.trim();
    }

    private void ensureApiKeyConfigured() {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "GEMINI_API_KEY is not configured. Set the GEMINI_API_KEY environment variable and restart the backend.");
        }
    }

    private AnalysisResponse normalizeResponse(AnalysisResponse raw) {
        int clampedScore = Math.max(0, Math.min(100, raw.matchScore()));
        String candidateName = (raw.candidateName() == null || raw.candidateName().isBlank())
                ? "Candidate"
                : raw.candidateName().trim();
        String summary = (raw.executiveSummary() == null || raw.executiveSummary().isBlank())
                ? "ATS analysis completed."
                : raw.executiveSummary().trim();
        String tailoredSummary = (raw.tailoredSummary() == null || raw.tailoredSummary().isBlank())
                ? summary
                : raw.tailoredSummary().trim();

        return new AnalysisResponse(
                clampedScore,
                candidateName,
                summary,
                sanitizeList(raw.matchingSkills()),
                sanitizeList(raw.missingSkills()),
                sanitizeList(raw.bulletRewriteSuggestions()),
                sanitizeCareerSuggestions(raw.careerSuggestions()),
                tailoredSummary
        );
    }

    private List<CareerSuggestion> sanitizeCareerSuggestions(List<CareerSuggestion> items) {
        if (items == null) {
            return List.of();
        }
        return items.stream()
                .filter(Objects::nonNull)
                .filter(item -> item.roleTitle() != null && !item.roleTitle().isBlank())
                .limit(3)
                .map(item -> new CareerSuggestion(
                        item.roleTitle().trim(),
                        Math.max(0, Math.min(100, item.fitPercentage())),
                        item.reasoning() != null ? item.reasoning().trim() : "",
                        sanitizeList(item.nextSkillsToLearn())
                ))
                .toList();
    }

    private List<String> sanitizeList(List<String> items) {
        if (items == null) {
            return List.of();
        }
        return items.stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }
}
