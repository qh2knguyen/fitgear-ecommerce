package com.ecommerce.identity.application.usecase;

import com.ecommerce.identity.application.port.PasswordHasher;
import com.ecommerce.identity.application.port.TokenIssuer;
import com.ecommerce.identity.domain.exception.InvalidCredentialsException;
import com.ecommerce.identity.domain.model.User;
import com.ecommerce.identity.domain.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Checks email + password and issues a JWT (userId, email, roles, exp). */
@Service
public class LoginUseCase {

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;
    private final TokenIssuer tokenIssuer;

    public LoginUseCase(UserRepository userRepository, PasswordHasher passwordHasher, TokenIssuer tokenIssuer) {
        this.userRepository = userRepository;
        this.passwordHasher = passwordHasher;
        this.tokenIssuer = tokenIssuer;
    }

    @Transactional(readOnly = true)
    public Result execute(Command command) {
        User user = userRepository.findByEmail(User.normalizeEmail(command.email()))
                .filter(u -> passwordHasher.matches(command.password(), u.getPasswordHash()))
                .orElseThrow(InvalidCredentialsException::new);
        TokenIssuer.IssuedToken token = tokenIssuer.issue(user);
        return new Result(token.accessToken(), token.expiresInSeconds(), UserView.from(user));
    }

    public record Command(String email, String password) {
    }

    public record Result(String accessToken, long expiresInSeconds, UserView user) {
    }
}
