package com.ecommerce.identity.application.usecase;

import com.ecommerce.identity.domain.exception.InvalidCredentialsException;
import com.ecommerce.identity.domain.model.User;
import com.ecommerce.identity.domain.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Used by other services (Order, via Feign) to confirm that the caller of a request is a real user.
 * Signature and expiry are already checked by the JWT filter; this adds "the user still exists" and
 * returns the roles currently stored.
 */
@Service
public class ValidateTokenUseCase {

    private final UserRepository userRepository;

    public ValidateTokenUseCase(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /** @throws InvalidCredentialsException when the user in the token no longer exists */
    @Transactional(readOnly = true)
    public UserView execute(UUID userId) {
        User user = userRepository.findById(userId).orElseThrow(InvalidCredentialsException::new);
        return UserView.from(user);
    }
}
