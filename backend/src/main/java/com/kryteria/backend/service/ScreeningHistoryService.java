package com.kryteria.backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kryteria.backend.dto.AnalysisResponse;
import com.kryteria.backend.dto.CareerSuggestion;
import com.kryteria.backend.dto.ScreeningRecord;
import com.kryteria.backend.dto.VersionComparisonResponse;
import com.kryteria.backend.entity.ScreeningEntity;
import com.kryteria.backend.entity.UserEntity;
import com.kryteria.backend.exception.UnauthorizedException;
import com.kryteria.backend.repository.ScreeningRepository;
import com.kryteria.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Set;
import java.util.UUID;

/**
 * PostgreSQL-backed per-user persistence for ATS Scan History and Version Comparison.
 */
@Service
public class ScreeningHistoryService {

    private static final TypeReference<List<String>> STRING_LIST_TYPE = new TypeReference<>() {};
    private static final TypeReference<List<CareerSuggestion>> CAREER_LIST_TYPE = new TypeReference<>() {};

    private final ScreeningRepository screeningRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public ScreeningHistoryService(
            ScreeningRepository screeningRepository,
            UserRepository userRepository,
            ObjectMapper objectMapper) {
        this.screeningRepository = screeningRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<ScreeningRecord> listForUser(String userId) {
        return screeningRepository.findByUser_IdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public ScreeningRecord saveForUser(String userId, ScreeningRecord incoming) {
        UserEntity owner = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("Account session is no longer valid."));

        String id = (incoming.id() != null && !incoming.id().isBlank())
                ? incoming.id().trim()
                : "scr-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);

        Instant createdAt = parseInstantOrNow(incoming.createdAt());
        AnalysisResponse analysis = incoming.analysis();

        ScreeningEntity entity = new ScreeningEntity(
                id,
                owner,
                createdAt,
                incoming.fileName(),
                incoming.jobTitle(),
                incoming.jobDescription(),
                incoming.isDemo(),
                incoming.shortlisted(),
                analysis.matchScore(),
                analysis.candidateName(),
                analysis.executiveSummary(),
                writeJson(analysis.matchingSkills()),
                writeJson(analysis.missingSkills()),
                writeJson(analysis.bulletRewriteSuggestions()),
                writeJson(analysis.careerSuggestions() == null ? List.of() : analysis.careerSuggestions()),
                analysis.tailoredSummary()
        );

        ScreeningEntity saved = screeningRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public ScreeningRecord toggleShortlist(String userId, String recordId) {
        ScreeningEntity entity = screeningRepository.findByIdAndUser_Id(recordId, userId)
                .orElseThrow(() -> new NoSuchElementException("Screening record not found."));
        entity.setShortlisted(!entity.isShortlisted());
        ScreeningEntity saved = screeningRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public void deleteForUser(String userId, String recordId) {
        screeningRepository.deleteByIdAndUser_Id(recordId, userId);
    }

    @Transactional
    public void clearForUser(String userId) {
        screeningRepository.deleteByUser_Id(userId);
    }

    @Transactional(readOnly = true)
    public VersionComparisonResponse compareForUser(String userId, String baseId, String targetId) {
        ScreeningRecord base = toDto(
                screeningRepository.findByIdAndUser_Id(baseId, userId)
                        .orElseThrow(() -> new NoSuchElementException("Base screening record not found."))
        );
        ScreeningRecord target = toDto(
                screeningRepository.findByIdAndUser_Id(targetId, userId)
                        .orElseThrow(() -> new NoSuchElementException("Target screening record not found."))
        );

        Set<String> baseMatched = new LinkedHashSet<>(safeList(base.analysis().matchingSkills()));
        Set<String> targetMatched = new LinkedHashSet<>(safeList(target.analysis().matchingSkills()));
        Set<String> baseMissing = new LinkedHashSet<>(safeList(base.analysis().missingSkills()));
        Set<String> targetMissing = new LinkedHashSet<>(safeList(target.analysis().missingSkills()));

        List<String> sharedMatched = baseMatched.stream().filter(targetMatched::contains).toList();
        List<String> uniqueToBase = baseMatched.stream().filter(s -> !targetMatched.contains(s)).toList();
        List<String> uniqueToTarget = targetMatched.stream().filter(s -> !baseMatched.contains(s)).toList();
        List<String> sharedMissing = baseMissing.stream().filter(targetMissing::contains).toList();
        List<String> resolvedGaps = baseMissing.stream().filter(targetMatched::contains).toList();

        int scoreBase = base.analysis().matchScore();
        int scoreTarget = target.analysis().matchScore();
        int delta = scoreTarget - scoreBase;
        int spread = Math.abs(delta);
        String leader = scoreBase == scoreTarget
                ? "Tie"
                : scoreBase > scoreTarget
                ? defaultName(base.analysis().candidateName(), "Version A")
                : defaultName(target.analysis().candidateName(), "Version B");

        return new VersionComparisonResponse(
                base,
                target,
                delta,
                spread,
                leader,
                sharedMatched,
                uniqueToBase,
                uniqueToTarget,
                sharedMissing,
                resolvedGaps
        );
    }

    private ScreeningRecord toDto(ScreeningEntity entity) {
        AnalysisResponse analysis = new AnalysisResponse(
                entity.getMatchScore(),
                entity.getCandidateName(),
                entity.getExecutiveSummary(),
                readList(entity.getMatchingSkillsJson(), STRING_LIST_TYPE),
                readList(entity.getMissingSkillsJson(), STRING_LIST_TYPE),
                readList(entity.getBulletRewritesJson(), STRING_LIST_TYPE),
                readList(entity.getCareerSuggestionsJson(), CAREER_LIST_TYPE),
                entity.getTailoredSummary()
        );

        return new ScreeningRecord(
                entity.getId(),
                entity.getCreatedAt().toString(),
                entity.getFileName(),
                entity.getJobTitle(),
                entity.getJobDescription(),
                entity.isDemo(),
                entity.isShortlisted(),
                analysis
        );
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value == null ? List.of() : value);
        } catch (JsonProcessingException ex) {
            return "[]";
        }
    }

    private <T> List<T> readList(String json, TypeReference<List<T>> typeRef) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            return objectMapper.readValue(json, typeRef);
        } catch (JsonProcessingException ex) {
            return List.of();
        }
    }

    private static Instant parseInstantOrNow(String raw) {
        if (raw == null || raw.isBlank()) {
            return Instant.now();
        }
        try {
            return Instant.parse(raw);
        } catch (DateTimeParseException ex) {
            return Instant.now();
        }
    }

    private static List<String> safeList(List<String> items) {
        return items == null ? List.of() : items;
    }

    private static String defaultName(String name, String fallback) {
        return (name == null || name.isBlank()) ? fallback : name;
    }
}
