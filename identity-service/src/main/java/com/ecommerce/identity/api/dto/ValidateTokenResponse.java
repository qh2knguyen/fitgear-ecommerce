package com.ecommerce.identity.api.dto;

import com.ecommerce.identity.application.usecase.UserView;

import java.util.List;
import java.util.UUID;

public record ValidateTokenResponse(boolean valid, UUID userId, String email, List<String> roles) {

    public static ValidateTokenResponse from(UserView view) {
        return new ValidateTokenResponse(true, view.id(), view.email(), view.roles());
    }
}
