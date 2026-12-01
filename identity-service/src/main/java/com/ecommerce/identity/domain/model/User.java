package com.ecommerce.identity.domain.model;

import java.time.Instant;
import java.util.Collections;
import java.util.EnumSet;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

/**
 * User aggregate. Pure Java: no JPA or web annotations (the JPA mapping lives in infrastructure).
 * The password is only ever stored as a hash produced by the application's PasswordHasher port.
 */
public class User {

    private final UUID id;
    private final String email;
    private final String passwordHash;
    private final String fullName;
    private final Set<Role> roles;
    private final Instant createdAt;

    private User(UUID id, String email, String passwordHash, String fullName, Set<Role> roles, Instant createdAt) {
        this.id = Objects.requireNonNull(id, "id");
        this.email = normalizeEmail(email);
        this.passwordHash = requireText(passwordHash, "passwordHash");
        this.fullName = requireText(fullName, "fullName").trim();
        if (roles == null || roles.isEmpty()) {
            throw new IllegalArgumentException("A user needs at least one role");
        }
        this.roles = Collections.unmodifiableSet(EnumSet.copyOf(roles));
        this.createdAt = Objects.requireNonNull(createdAt, "createdAt");
    }

    /** A self-registered user: always ROLE_CUSTOMER. */
    public static User registerCustomer(String email, String passwordHash, String fullName, Instant now) {
        return new User(UUID.randomUUID(), email, passwordHash, fullName, EnumSet.of(Role.ROLE_CUSTOMER), now);
    }

    /** The seeded administrator account. */
    public static User createAdmin(String email, String passwordHash, String fullName, Instant now) {
        return new User(UUID.randomUUID(), email, passwordHash, fullName, EnumSet.of(Role.ROLE_ADMIN), now);
    }

    /** Rebuilds a user loaded from storage. */
    public static User restore(UUID id, String email, String passwordHash, String fullName, Set<Role> roles,
                               Instant createdAt) {
        return new User(id, email, passwordHash, fullName, roles, createdAt);
    }

    /** Emails are compared case-insensitively: stored and looked up trimmed and lower-case. */
    public static String normalizeEmail(String email) {
        return requireText(email, "email").trim().toLowerCase(Locale.ROOT);
    }

    private static String requireText(String value, String name) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(name + " must not be blank");
        }
        return value;
    }

    public boolean hasRole(Role role) {
        return roles.contains(role);
    }

    public UUID getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public String getFullName() {
        return fullName;
    }

    public Set<Role> getRoles() {
        return roles;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
