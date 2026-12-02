package com.ecommerce.order.infrastructure.persistence;

import com.ecommerce.order.domain.model.Product;
import com.ecommerce.order.domain.repository.ProductRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

/** Adapter: domain {@link ProductRepository} backed by Spring Data JPA. */
@Repository
public class JpaProductRepository implements ProductRepository {

    private final SpringDataProductRepository jpa;

    public JpaProductRepository(SpringDataProductRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public List<Product> findAll() {
        return jpa.findAll(Sort.by("name")).stream().map(JpaProductRepository::toDomain).toList();
    }

    @Override
    public List<Product> findAllByIds(Collection<UUID> ids) {
        return jpa.findAllById(ids).stream().map(JpaProductRepository::toDomain).toList();
    }

    private static Product toDomain(ProductJpaEntity e) {
        return new Product(e.getId(), e.getName(), e.getDescription(), e.getPrice(), e.getImageUrl());
    }
}
