package com.kryteria.backend.dto;

/**
 * Authentication payload containing the signed JWT bearer token and user profile.
 */
public record AuthResponse(
        String token,
        AuthUser user,
        long expiresInSeconds
) {
}
