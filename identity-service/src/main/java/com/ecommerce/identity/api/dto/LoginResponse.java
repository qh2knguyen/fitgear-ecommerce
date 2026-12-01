package com.ecommerce.identity.api.dto;

import com.ecommerce.identity.application.usecase.LoginUseCase;

public record LoginResponse(String accessToken, String tokenType, long expiresIn, UserResponse user) {

    public static LoginResponse from(LoginUseCase.Result result) {
        return new LoginResponse(result.accessToken(), "Bearer", result.expiresInSeconds(),
                UserResponse.from(result.user()));
    }
}
