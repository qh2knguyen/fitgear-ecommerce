package com.ecommerce.order.infrastructure.persistence;

import com.ecommerce.order.domain.model.Product;
import com.ecommerce.order.domain.model.ProductCategory;
import com.ecommerce.order.domain.repository.ProductRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

import java.util.Arrays;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

/** Adapter: domain {@link ProductRepository} backed by Spring Data JPA. */
@Repository
public class JpaProductRepository implements ProductRepository {

    private static final Sort BY_NAME = Sort.by("name");

    private final SpringDataProductRepository jpa;

    public JpaProductRepository(SpringDataProductRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public List<Product> findAll() {
        return jpa.findAll(BY_NAME).stream().map(JpaProductRepository::toDomain).toList();
    }

    @Override
    public List<Product> findByCategory(ProductCategory category) {
        return jpa.findByCategory(category, BY_NAME).stream().map(JpaProductRepository::toDomain).toList();
    }

    @Override
    public List<Product> findAllByIds(Collection<UUID> ids) {
        return jpa.findAllById(ids).stream().map(JpaProductRepository::toDomain).toList();
    }

    private static Product toDomain(ProductJpaEntity e) {
        return new Product(e.getId(), e.getName(), e.getDescription(), e.getPrice(), e.getImageUrl(),
                e.getCategory(), parseSizes(e.getSizes()));
    }

    /** "S, M,L" -> [S, M, L]; null or blank -> []. */
    static List<String> parseSizes(String sizes) {
        if (sizes == null || sizes.isBlank()) {
            return List.of();
        }
        return Arrays.stream(sizes.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }
}
