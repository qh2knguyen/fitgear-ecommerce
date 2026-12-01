package com.ecommerce.identity.application.usecase;

import com.ecommerce.identity.application.port.PasswordHasher;
import com.ecommerce.identity.domain.model.User;
import com.ecommerce.identity.domain.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;

/** Creates the administrator account once; does nothing when the email already exists. */
@Service
public class SeedAdminUseCase {

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;
    private final Clock clock;

    public SeedAdminUseCase(UserRepository userRepository, PasswordHasher passwordHasher, Clock clock) {
        this.userRepository = userRepository;
        this.passwordHasher = passwordHasher;
        this.clock = clock;
    }

    /** @return true when the account was created by this call */
    @Transactional
    public boolean execute(String email, String password, String fullName) {
        String normalized = User.normalizeEmail(email);
        if (userRepository.existsByEmail(normalized)) {
            return false;
        }
        userRepository.save(User.createAdmin(normalized, passwordHasher.hash(password), fullName, clock.instant()));
        return true;
    }
}
