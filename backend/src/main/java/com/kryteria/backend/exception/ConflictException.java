package com.kryteria.backend.exception;

/**
 * Thrown when attempting to register a resource that already exists (e.g., duplicate email).
 */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
