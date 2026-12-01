package com.ecommerce.identity.domain.repository;

import com.ecommerce.identity.domain.model.User;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Port to user storage. Implemented with JPA in infrastructure.persistence. Emails are passed normalized. */
public interface UserRepository {

    Optional<User> findById(UUID id);

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    User save(User user);

    /** Newest first. */
    List<User> findAll(int page, int size);

    long count();
}
