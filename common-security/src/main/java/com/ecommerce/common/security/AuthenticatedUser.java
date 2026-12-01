package com.ecommerce.common.security;

import java.util.List;
import java.util.UUID;

/**
 * The caller, read from a verified JWT. Available in controllers through
 * {@code @AuthenticationPrincipal AuthenticatedUser user}.
 *
 * @param userId {@code sub} claim
 * @param email  {@code email} claim
 * @param roles  {@code roles} claim, e.g. ROLE_CUSTOMER, ROLE_ADMIN
 */
public record AuthenticatedUser(UUID userId, String email, List<String> roles) {

    public AuthenticatedUser {
        roles = roles == null ? List.of() : List.copyOf(roles);
    }

    public boolean hasRole(String role) {
        return roles.contains(role);
    }

    public boolean isAdmin() {
        return hasRole(Roles.ADMIN);
    }
}
