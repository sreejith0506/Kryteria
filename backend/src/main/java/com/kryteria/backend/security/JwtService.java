package com.kryteria.backend.security;

import com.kryteria.backend.dto.AuthUser;
import com.kryteria.backend.exception.UnauthorizedException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Date;

/**
 * Stateless HS256 JWT issuer and verifier powered by JJWT (0.12.6).
 */
@Service
public class JwtService {

    private final SecretKey signingKey;
    private final long expirationMs;

    public JwtService(
            @Value("${jwt.secret:KryteriaSuperSecretKeyForJwtSigning2026MustBe256BitsLong!}") String secret,
            @Value("${jwt.expiration-ms:86400000}") long expirationMs) {
        this.signingKey = buildSigningKey(secret);
        this.expirationMs = expirationMs > 0 ? expirationMs : 86_400_000L;
    }

    public long getTtlSeconds() {
        return Math.max(1L, expirationMs / 1000L);
    }

    public String generateToken(AuthUser user) {
        Instant now = Instant.now();
        Instant expiresAt = now.plusMillis(expirationMs);

        return Jwts.builder()
                .subject(user.id())
                .claim("email", user.email())
                .claim("name", user.fullName())
                .claim("company", user.company() != null ? user.company() : "")
                .claim("role", user.role() != null ? user.role() : "Technical Recruiter")
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiresAt))
                .signWith(signingKey)
                .compact();
    }

    public TokenClaims verifyToken(String token) {
        if (token == null || token.isBlank()) {
            throw new UnauthorizedException("Authentication token is missing.");
        }

        try {
            Claims claims = Jwts.parser()
                    .verifyWith(signingKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            String userId = claims.getSubject();
            String email = claims.get("email", String.class);
            if (userId == null || userId.isBlank() || email == null || email.isBlank()) {
                throw new UnauthorizedException("Authentication token is missing required claims.");
            }

            Instant issuedAt = claims.getIssuedAt() != null ? claims.getIssuedAt().toInstant() : Instant.now();
            Instant expiresAt = claims.getExpiration() != null ? claims.getExpiration().toInstant() : Instant.now();

            return new TokenClaims(
                    userId,
                    email,
                    claims.get("name", String.class),
                    claims.get("company", String.class),
                    claims.get("role", String.class),
                    issuedAt,
                    expiresAt
            );
        } catch (ExpiredJwtException ex) {
            throw new UnauthorizedException("Session expired. Please sign in again.");
        } catch (UnauthorizedException ex) {
            throw ex;
        } catch (JwtException | IllegalArgumentException ex) {
            throw new UnauthorizedException("Invalid or malformed authentication token.");
        }
    }

    private static SecretKey buildSigningKey(String secret) {
        byte[] raw = (secret == null ? "" : secret).getBytes(StandardCharsets.UTF_8);
        if (raw.length >= 32) {
            return Keys.hmacShaKeyFor(raw);
        }
        try {
            byte[] derived = MessageDigest.getInstance("SHA-256").digest(raw);
            return Keys.hmacShaKeyFor(derived);
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("SHA-256 unavailable for JWT key derivation.", ex);
        }
    }

    public record TokenClaims(
            String userId,
            String email,
            String fullName,
            String company,
            String role,
            Instant issuedAt,
            Instant expiresAt
    ) {
    }
}
