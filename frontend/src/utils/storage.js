const HISTORY_STORAGE_PREFIX = 'kryteria_screening_history_v1';

function getStorageKey(userId) {
  return `${HISTORY_STORAGE_PREFIX}:${userId || 'guest'}`;
}

export function loadScreeningHistory(userId) {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScreeningHistory(records, userId) {
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(records.slice(0, 50)));
  } catch {
    // Ignore storage quota issues in restricted browser modes
  }
}

export function extractJobTitleFromJd(jobDescription) {
  if (!jobDescription) return 'Target Role';
  const firstNonEmptyLine = jobDescription
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);
  if (!firstNonEmptyLine) return 'Target Role';
  return firstNonEmptyLine.length > 64
    ? `${firstNonEmptyLine.slice(0, 61)}...`
    : firstNonEmptyLine;
}

export function getFitTier(score) {
  if (score >= 75) return 'strong';
  if (score >= 50) return 'moderate';
  return 'gap';
}

/**
 * Derives the three Hero Score Bento sub-metrics (Keyword Alignment, Role Relevance, Impact & Clarity)
 * from the backend AnalysisResponse, using explicit fields if provided or grounded calculations.
 */
export function computeSubMetrics(analysis) {
  if (!analysis) {
    return { keywordAlignment: 0, roleRelevance: 0, impactClarity: 0 };
  }

  const clamp = (val) => Math.max(0, Math.min(100, Math.round(val)));
  const score = clamp(analysis.matchScore ?? 0);
  const matched = analysis.matchingSkills?.length ?? 0;
  const missing = analysis.missingSkills?.length ?? 0;
  const totalSkills = matched + missing;

  const rawCoverage = totalSkills > 0 ? Math.round((matched / totalSkills) * 100) : score;
  const keywordAlignment =
    typeof analysis.keywordAlignment === 'number'
      ? clamp(analysis.keywordAlignment)
      : clamp(rawCoverage * 0.65 + score * 0.35);

  const roleRelevance =
    typeof analysis.roleRelevance === 'number'
      ? clamp(analysis.roleRelevance)
      : clamp(score * 0.8 + rawCoverage * 0.2 + (score >= 70 ? 4 : -2));

  const bulletCount = analysis.bulletRewriteSuggestions?.length ?? 0;
  const impactBase = score * 0.72 + Math.min(28, Math.max(10, 28 - bulletCount * 2));
  const impactClarity =
    typeof analysis.impactClarity === 'number'
      ? clamp(analysis.impactClarity)
      : clamp(impactBase);

  return { keywordAlignment, roleRelevance, impactClarity };
}

export function computeDashboardKpis(history, currentAnalysis) {
  const totalCount = history.length;
  const shortlistedCount = history.filter((item) => item.shortlisted).length;

  const avgScore =
    totalCount > 0
      ? Math.round(
          history.reduce((sum, item) => sum + (item.analysis?.matchScore ?? 0), 0) / totalCount
        )
      : currentAnalysis
      ? Math.round(currentAnalysis.matchScore ?? 0)
      : null;

  const topRecord =
    totalCount > 0
      ? history.reduce((best, item) =>
          (item.analysis?.matchScore ?? 0) > (best.analysis?.matchScore ?? 0) ? item : best
        )
      : null;

  const activeSkillSource = currentAnalysis || topRecord?.analysis || null;
  const matched = activeSkillSource?.matchingSkills?.length ?? 0;
  const missing = activeSkillSource?.missingSkills?.length ?? 0;
  const coveragePct = matched + missing > 0 ? Math.round((matched / (matched + missing)) * 100) : null;

  return {
    totalCount,
    shortlistedCount,
    avgScore,
    topRecord,
    coveragePct,
    matchedCount: matched,
    totalSkillsCount: matched + missing,
  };
}

export function downloadAnalysisReportJson(record) {
  const payload = {
    exportedBy: 'Kryteria ATS Intelligence',
    exportedAt: new Date().toISOString(),
    ...record,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeName = (record.analysis?.candidateName || 'candidate')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  anchor.href = url;
  anchor.download = `kryteria-ats-report-${safeName}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}
