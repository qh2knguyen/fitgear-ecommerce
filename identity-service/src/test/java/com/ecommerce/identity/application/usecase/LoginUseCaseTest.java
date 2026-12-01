package com.ecommerce.identity.application.usecase;

import com.ecommerce.identity.application.port.PasswordHasher;
import com.ecommerce.identity.application.port.TokenIssuer;
import com.ecommerce.identity.domain.exception.InvalidCredentialsException;
import com.ecommerce.identity.domain.model.User;
import com.ecommerce.identity.domain.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LoginUseCaseTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordHasher passwordHasher;
    @Mock
    private TokenIssuer tokenIssuer;

    private LoginUseCase useCase;
    private User alice;

    @BeforeEach
    void setUp() {
        useCase = new LoginUseCase(userRepository, passwordHasher, tokenIssuer);
        alice = User.registerCustomer("alice@example.com", "hashed", "Alice", Instant.parse("2026-12-01T10:00:00Z"));
    }

    @Test
    void returnsTokenWhenPasswordMatches() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(alice));
        when(passwordHasher.matches("Secret123", "hashed")).thenReturn(true);
        when(tokenIssuer.issue(alice)).thenReturn(new TokenIssuer.IssuedToken("jwt-token", 3600));

        LoginUseCase.Result result = useCase.execute(new LoginUseCase.Command("ALICE@example.com", "Secret123"));

        assertThat(result.accessToken()).isEqualTo("jwt-token");
        assertThat(result.expiresInSeconds()).isEqualTo(3600);
        assertThat(result.user().id()).isEqualTo(alice.getId());
        assertThat(result.user().roles()).containsExactly("ROLE_CUSTOMER");
    }

    @Test
    void rejectsWrongPassword() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(alice));
        when(passwordHasher.matches("wrong-pass", "hashed")).thenReturn(false);

        assertThatThrownBy(() -> useCase.execute(new LoginUseCase.Command("alice@example.com", "wrong-pass")))
                .isInstanceOf(InvalidCredentialsException.class);
        verify(tokenIssuer, never()).issue(any());
    }

    @Test
    void rejectsUnknownEmailWithTheSameError() {
        when(userRepository.findByEmail("nobody@example.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> useCase.execute(new LoginUseCase.Command("nobody@example.com", "Secret123")))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessage("Invalid email or password");
        verify(tokenIssuer, never()).issue(any());
    }
}
