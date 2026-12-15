package com.kryteria.backend.controller;

import com.kryteria.backend.dto.AuthUser;
import com.kryteria.backend.dto.ScreeningRecord;
import com.kryteria.backend.dto.VersionComparisonResponse;
import com.kryteria.backend.exception.UnauthorizedException;
import com.kryteria.backend.security.JwtAuthenticationFilter;
import com.kryteria.backend.service.ScreeningHistoryService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * Authenticated CRUD and comparison endpoints for the signed-in user's PostgreSQL screening history.
 */
@RestController
@RequestMapping("/api/screenings")
public class ScreeningController {

    private final ScreeningHistoryService screeningHistoryService;

    public ScreeningController(ScreeningHistoryService screeningHistoryService) {
        this.screeningHistoryService = screeningHistoryService;
    }

    @GetMapping
    public ResponseEntity<List<ScreeningRecord>> list(
            @AuthenticationPrincipal AuthUser principal,
            HttpServletRequest request) {
        AuthUser user = requireUser(principal, request);
        return ResponseEntity.ok(screeningHistoryService.listForUser(user.id()));
    }

    @GetMapping("/compare")
    public ResponseEntity<VersionComparisonResponse> compare(
            @AuthenticationPrincipal AuthUser principal,
            HttpServletRequest request,
            @RequestParam("baseId") String baseId,
            @RequestParam("targetId") String targetId) {
        AuthUser user = requireUser(principal, request);
        return ResponseEntity.ok(screeningHistoryService.compareForUser(user.id(), baseId, targetId));
    }

    @PostMapping
    public ResponseEntity<ScreeningRecord> create(
            @AuthenticationPrincipal AuthUser principal,
            HttpServletRequest request,
            @Valid @RequestBody ScreeningRecord record) {
        AuthUser user = requireUser(principal, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(screeningHistoryService.saveForUser(user.id(), record));
    }

    @PatchMapping("/{id}/shortlist")
    public ResponseEntity<ScreeningRecord> toggleShortlist(
            @AuthenticationPrincipal AuthUser principal,
            HttpServletRequest request,
            @PathVariable("id") String id) {
        AuthUser user = requireUser(principal, request);
        return ResponseEntity.ok(screeningHistoryService.toggleShortlist(user.id(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteOne(
            @AuthenticationPrincipal AuthUser principal,
            HttpServletRequest request,
            @PathVariable("id") String id) {
        AuthUser user = requireUser(principal, request);
        screeningHistoryService.deleteForUser(user.id(), id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }

    @DeleteMapping
    public ResponseEntity<Map<String, String>> clearAll(
            @AuthenticationPrincipal AuthUser principal,
            HttpServletRequest request) {
        AuthUser user = requireUser(principal, request);
        screeningHistoryService.clearForUser(user.id());
        return ResponseEntity.ok(Map.of("message", "Pipeline cleared."));
    }

    private AuthUser requireUser(AuthUser principal, HttpServletRequest request) {
        if (principal != null) {
            return principal;
        }
        Object attr = request.getAttribute(JwtAuthenticationFilter.AUTH_USER_ATTR);
        if (attr instanceof AuthUser user) {
            return user;
        }
        throw new UnauthorizedException("Authentication required.");
    }
}
