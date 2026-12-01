package com.ecommerce.identity.api.controller;

import com.ecommerce.common.security.CommonSecurityAutoConfiguration;
import com.ecommerce.common.security.JwtService;
import com.ecommerce.common.security.Roles;
import com.ecommerce.identity.application.usecase.GetUserUseCase;
import com.ecommerce.identity.application.usecase.ListUsersUseCase;
import com.ecommerce.identity.application.usecase.LoginUseCase;
import com.ecommerce.identity.application.usecase.RegisterUserUseCase;
import com.ecommerce.identity.application.usecase.UserView;
import com.ecommerce.identity.application.usecase.ValidateTokenUseCase;
import com.ecommerce.identity.domain.exception.EmailAlreadyExistsException;
import com.ecommerce.identity.domain.exception.InvalidCredentialsException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Web layer + the real shared security (JWT filter, 401/403 handlers, exception handlers); use cases mocked.
 */
@WebMvcTest(controllers = {AuthController.class, UserController.class})
@ImportAutoConfiguration(CommonSecurityAutoConfiguration.class)
@TestPropertySource(properties = {
        // 48 zero bytes, Base64: test-only secret
        "app.security.jwt.secret=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        "app.security.public-paths=/auth/register,/auth/login"
})
class SecurityWebTest {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private RegisterUserUseCase registerUser;
    @MockitoBean
    private LoginUseCase login;
    @MockitoBean
    private ValidateTokenUseCase validateToken;
    @MockitoBean
    private GetUserUseCase getUser;
    @MockitoBean
    private ListUsersUseCase listUsers;

    private final UUID userId = UUID.randomUUID();

    private String bearer(String role) {
        return "Bearer " + jwtService.generateToken(userId, "alice@example.com", List.of(role));
    }

    private UserView alice() {
        return new UserView(userId, "alice@example.com", "Alice", List.of(Roles.CUSTOMER), Instant.now());
    }

    @Test
    void noTokenGives401() throws Exception {
        mvc.perform(get("/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void invalidTokenGives401WithReason() throws Exception {
        mvc.perform(get("/users/me").header("Authorization", "Bearer abc.def.ghi"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Token is invalid"));
    }

    @Test
    void customerCanReadOwnProfile() throws Exception {
        when(getUser.execute(userId)).thenReturn(alice());

        mvc.perform(get("/users/me").header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("alice@example.com"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void customerCannotListUsers403() throws Exception {
        mvc.perform(get("/users").header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void adminCanListUsers() throws Exception {
        when(listUsers.execute(0, 10)).thenReturn(new ListUsersUseCase.Page(List.of(alice()), 0, 10, 1, 1));

        mvc.perform(get("/users").header("Authorization", bearer(Roles.ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void validateReturnsUserOfToken() throws Exception {
        when(validateToken.execute(userId)).thenReturn(alice());

        mvc.perform(get("/auth/validate").header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true))
                .andExpect(jsonPath("$.userId").value(userId.toString()));
    }

    @Test
    void registerIsPublicAndValidatesBody() throws Exception {
        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"not-an-email\",\"password\":\"short\",\"fullName\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.errors.length()").value(3));
    }

    @Test
    void registerDuplicateGives409() throws Exception {
        when(registerUser.execute(any())).thenThrow(new EmailAlreadyExistsException("alice@example.com"));

        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"alice@example.com\",\"password\":\"Secret123\",\"fullName\":\"Alice\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_ALREADY_EXISTS"));
    }

    @Test
    void registerReturns201() throws Exception {
        when(registerUser.execute(any())).thenReturn(alice());

        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"alice@example.com\",\"password\":\"Secret123\",\"fullName\":\"Alice\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.roles[0]").value("ROLE_CUSTOMER"));
    }

    @Test
    void wrongPasswordGives401InvalidCredentials() throws Exception {
        when(login.execute(any())).thenThrow(new InvalidCredentialsException());

        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"alice@example.com\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }
}
