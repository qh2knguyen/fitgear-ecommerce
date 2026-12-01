package com.ecommerce.identity.application.usecase;

import com.ecommerce.identity.domain.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** All users, newest first (GET /users, ADMIN only). */
@Service
public class ListUsersUseCase {

    private final UserRepository userRepository;

    public ListUsersUseCase(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public Page execute(int page, int size) {
        List<UserView> content = userRepository.findAll(page, size).stream().map(UserView::from).toList();
        long total = userRepository.count();
        int totalPages = (int) ((total + size - 1) / size);
        return new Page(content, page, size, total, totalPages);
    }

    public record Page(List<UserView> content, int page, int size, long totalElements, int totalPages) {
    }
}
