package com.ecommerce.identity.api.controller;

import com.ecommerce.common.security.AuthenticatedUser;
import com.ecommerce.identity.api.dto.PageResponse;
import com.ecommerce.identity.api.dto.UserResponse;
import com.ecommerce.identity.application.usecase.GetUserUseCase;
import com.ecommerce.identity.application.usecase.ListUsersUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/users")
@Tag(name = "Users")
public class UserController {

    private final GetUserUseCase getUser;
    private final ListUsersUseCase listUsers;

    public UserController(GetUserUseCase getUser, ListUsersUseCase listUsers) {
        this.getUser = getUser;
        this.listUsers = listUsers;
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Profile of the logged-in user (CUSTOMER, ADMIN)")
    public UserResponse me(@AuthenticationPrincipal AuthenticatedUser caller) {
        return UserResponse.from(getUser.execute(caller.userId()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "All users, newest first (ADMIN)")
    public PageResponse<UserResponse> list(@RequestParam(defaultValue = "0") @Min(0) int page,
                                           @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        ListUsersUseCase.Page result = listUsers.execute(page, size);
        return new PageResponse<>(result.content().stream().map(UserResponse::from).toList(),
                result.page(), result.size(), result.totalElements(), result.totalPages());
    }
}
