package com.ecommerce.identity.application.usecase;

import com.ecommerce.identity.domain.exception.UserNotFoundException;
import com.ecommerce.identity.domain.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/** Profile of one user (GET /users/me). */
@Service
public class GetUserUseCase {

    private final UserRepository userRepository;

    public GetUserUseCase(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public UserView execute(UUID userId) {
        return userRepository.findById(userId).map(UserView::from)
                .orElseThrow(() -> new UserNotFoundException(userId));
    }
}
