package com.ecommerce.identity.infrastructure.persistence;

import com.ecommerce.identity.domain.model.User;
import com.ecommerce.identity.domain.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Adapter: domain {@link UserRepository} backed by Spring Data JPA. */
@Repository
public class JpaUserRepository implements UserRepository {

    private final SpringDataUserRepository jpa;

    public JpaUserRepository(SpringDataUserRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public Optional<User> findById(UUID id) {
        return jpa.findById(id).map(JpaUserRepository::toDomain);
    }

    @Override
    public Optional<User> findByEmail(String email) {
        return jpa.findByEmail(email).map(JpaUserRepository::toDomain);
    }

    @Override
    public boolean existsByEmail(String email) {
        return jpa.existsByEmail(email);
    }

    @Override
    public User save(User user) {
        return toDomain(jpa.save(toEntity(user)));
    }

    @Override
    public List<User> findAll(int page, int size) {
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return jpa.findAll(pageable).map(JpaUserRepository::toDomain).getContent();
    }

    @Override
    public long count() {
        return jpa.count();
    }

    private static UserJpaEntity toEntity(User user) {
        return new UserJpaEntity(user.getId(), user.getEmail(), user.getPasswordHash(), user.getFullName(),
                user.getRoles(), user.getCreatedAt());
    }

    private static User toDomain(UserJpaEntity e) {
        return User.restore(e.getId(), e.getEmail(), e.getPasswordHash(), e.getFullName(), e.getRoles(),
                e.getCreatedAt());
    }
}
