package com.kryteria.backend.exception;

/**
 * Thrown when authentication credentials or bearer tokens are missing, invalid, or expired.
 */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}
