package com.ecommerce.identity.application.usecase;

import com.ecommerce.identity.application.port.PasswordHasher;
import com.ecommerce.identity.domain.exception.EmailAlreadyExistsException;
import com.ecommerce.identity.domain.model.User;
import com.ecommerce.identity.domain.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;

/** Registers a new customer; the password is stored as a BCrypt hash. */
@Service
public class RegisterUserUseCase {

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;
    private final Clock clock;

    public RegisterUserUseCase(UserRepository userRepository, PasswordHasher passwordHasher, Clock clock) {
        this.userRepository = userRepository;
        this.passwordHasher = passwordHasher;
        this.clock = clock;
    }

    @Transactional
    public UserView execute(Command command) {
        String email = User.normalizeEmail(command.email());
        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException(email);
        }
        User user = User.registerCustomer(email, passwordHasher.hash(command.password()), command.fullName(),
                clock.instant());
        return UserView.from(userRepository.save(user));
    }

    public record Command(String email, String password, String fullName) {
    }
}
