package com.kryteria.backend.dto;

import java.util.List;

/**
 * Server-computed comparison between two persisted screening versions for Scan History & Version Comparison.
 */
public record VersionComparisonResponse(
        ScreeningRecord base,
        ScreeningRecord target,
        int scoreDelta,
        int scoreSpread,
        String leader,
        List<String> sharedMatched,
        List<String> uniqueToBase,
        List<String> uniqueToTarget,
        List<String> sharedMissing,
        List<String> resolvedGaps
) {
}
