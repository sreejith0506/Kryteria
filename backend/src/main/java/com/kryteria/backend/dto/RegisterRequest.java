package com.kryteria.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Payload for creating a new Kryteria account.
 */
public record RegisterRequest(
        @NotBlank(message = "Full name is required.")
        @Size(min = 2, max = 80, message = "Full name must be between 2 and 80 characters.")
        String fullName,

        @NotBlank(message = "Work email is required.")
        @Email(message = "Please enter a valid email address.")
        @Size(max = 120, message = "Email address is too long.")
        String email,

        @NotBlank(message = "Password is required.")
        @Size(min = 8, max = 128, message = "Password must be at least 8 characters long.")
        String password,

        @Size(max = 100, message = "Company name must be under 100 characters.")
        String company,

        @Size(max = 60, message = "Role must be under 60 characters.")
        String role
) {
}
