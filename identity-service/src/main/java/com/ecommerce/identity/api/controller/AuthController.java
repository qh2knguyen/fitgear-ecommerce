package com.ecommerce.identity.api.controller;

import com.ecommerce.common.security.AuthenticatedUser;
import com.ecommerce.identity.api.dto.LoginRequest;
import com.ecommerce.identity.api.dto.LoginResponse;
import com.ecommerce.identity.api.dto.RegisterRequest;
import com.ecommerce.identity.api.dto.UserResponse;
import com.ecommerce.identity.api.dto.ValidateTokenResponse;
import com.ecommerce.identity.application.usecase.LoginUseCase;
import com.ecommerce.identity.application.usecase.RegisterUserUseCase;
import com.ecommerce.identity.application.usecase.ValidateTokenUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@Tag(name = "Auth")
public class AuthController {

    private final RegisterUserUseCase registerUser;
    private final LoginUseCase login;
    private final ValidateTokenUseCase validateToken;

    public AuthController(RegisterUserUseCase registerUser, LoginUseCase login, ValidateTokenUseCase validateToken) {
        this.registerUser = registerUser;
        this.login = login;
        this.validateToken = validateToken;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @SecurityRequirements
    @Operation(summary = "Register a customer account (public)")
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        var command = new RegisterUserUseCase.Command(request.email(), request.password(), request.fullName());
        return UserResponse.from(registerUser.execute(command));
    }

    @PostMapping("/login")
    @SecurityRequirements
    @Operation(summary = "Log in and receive a JWT (public)")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return LoginResponse.from(login.execute(new LoginUseCase.Command(request.email(), request.password())));
    }

    @GetMapping("/validate")
    @Operation(summary = "Validate the bearer token (internal, called by other services)")
    public ValidateTokenResponse validate(@AuthenticationPrincipal AuthenticatedUser caller) {
        return ValidateTokenResponse.from(validateToken.execute(caller.userId()));
    }
}
