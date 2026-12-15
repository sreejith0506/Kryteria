package com.kryteria.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * PostgreSQL JPA entity representing a persisted ATS resume screening record.
 */
@Entity
@Table(
        name = "screenings",
        indexes = {
                @Index(name = "idx_screenings_user_created", columnList = "user_id, created_at DESC")
        }
)
public class ScreeningEntity {

    @Id
    @Column(name = "id", nullable = false, length = 80)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserEntity user;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;

    @Column(name = "job_title", length = 255)
    private String jobTitle;

    @Column(name = "job_description", columnDefinition = "TEXT")
    private String jobDescription;

    @Column(name = "is_demo", nullable = false)
    private boolean isDemo;

    @Column(name = "shortlisted", nullable = false)
    private boolean shortlisted;

    @Column(name = "match_score", nullable = false)
    private int matchScore;

    @Column(name = "candidate_name", length = 180)
    private String candidateName;

    @Column(name = "executive_summary", columnDefinition = "TEXT")
    private String executiveSummary;

    @Column(name = "matching_skills_json", columnDefinition = "TEXT", nullable = false)
    private String matchingSkillsJson;

    @Column(name = "missing_skills_json", columnDefinition = "TEXT", nullable = false)
    private String missingSkillsJson;

    @Column(name = "bullet_rewrites_json", columnDefinition = "TEXT", nullable = false)
    private String bulletRewritesJson;

    @Column(name = "career_suggestions_json", columnDefinition = "TEXT")
    private String careerSuggestionsJson;

    @Column(name = "tailored_summary", columnDefinition = "TEXT")
    private String tailoredSummary;

    protected ScreeningEntity() {
    }

    public ScreeningEntity(
            String id,
            UserEntity user,
            Instant createdAt,
            String fileName,
            String jobTitle,
            String jobDescription,
            boolean isDemo,
            boolean shortlisted,
            int matchScore,
            String candidateName,
            String executiveSummary,
            String matchingSkillsJson,
            String missingSkillsJson,
            String bulletRewritesJson,
            String careerSuggestionsJson,
            String tailoredSummary) {
        this.id = id;
        this.user = user;
        this.createdAt = createdAt;
        this.fileName = fileName;
        this.jobTitle = jobTitle;
        this.jobDescription = jobDescription;
        this.isDemo = isDemo;
        this.shortlisted = shortlisted;
        this.matchScore = matchScore;
        this.candidateName = candidateName;
        this.executiveSummary = executiveSummary;
        this.matchingSkillsJson = matchingSkillsJson;
        this.missingSkillsJson = missingSkillsJson;
        this.bulletRewritesJson = bulletRewritesJson;
        this.careerSuggestionsJson = careerSuggestionsJson;
        this.tailoredSummary = tailoredSummary;
    }

    public String getId() {
        return id;
    }

    public UserEntity getUser() {
        return user;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public String getFileName() {
        return fileName;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public String getJobDescription() {
        return jobDescription;
    }

    public boolean isDemo() {
        return isDemo;
    }

    public boolean isShortlisted() {
        return shortlisted;
    }

    public void setShortlisted(boolean shortlisted) {
        this.shortlisted = shortlisted;
    }

    public int getMatchScore() {
        return matchScore;
    }

    public String getCandidateName() {
        return candidateName;
    }

    public String getExecutiveSummary() {
        return executiveSummary;
    }

    public String getMatchingSkillsJson() {
        return matchingSkillsJson;
    }

    public String getMissingSkillsJson() {
        return missingSkillsJson;
    }

    public String getBulletRewritesJson() {
        return bulletRewritesJson;
    }

    public String getCareerSuggestionsJson() {
        return careerSuggestionsJson;
    }

    public String getTailoredSummary() {
        return tailoredSummary;
    }
}
