package com.ecommerce.identity.application.usecase;

import com.ecommerce.identity.domain.model.User;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** What use cases return about a user: never the password hash. */
public record UserView(UUID id, String email, String fullName, List<String> roles, Instant createdAt) {

    public static UserView from(User user) {
        List<String> roles = user.getRoles().stream().map(Enum::name).sorted().toList();
        return new UserView(user.getId(), user.getEmail(), user.getFullName(), roles, user.getCreatedAt());
    }
}
