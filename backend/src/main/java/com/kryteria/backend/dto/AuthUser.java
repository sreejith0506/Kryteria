package com.kryteria.backend.dto;

import java.time.Instant;

/**
 * Public user profile representation returned by auth endpoints (excludes credentials).
 */
public record AuthUser(
        String id,
        String fullName,
        String email,
        String company,
        String role,
        Instant createdAt
) {
}
