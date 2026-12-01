package com.ecommerce.identity.api.dto;

import com.ecommerce.identity.application.usecase.UserView;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record UserResponse(UUID id, String email, String fullName, List<String> roles, Instant createdAt) {

    public static UserResponse from(UserView view) {
        return new UserResponse(view.id(), view.email(), view.fullName(), view.roles(), view.createdAt());
    }
}
