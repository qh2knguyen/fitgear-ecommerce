package com.ecommerce.order.infrastructure.persistence;

import com.ecommerce.order.domain.model.ProductCategory;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.UUID;

/** JPA mapping of products (seeded by V2/V3 migrations). Read-only for the application. */
@Entity
@Table(name = "products")
public class ProductJpaEntity {

    @Id
    private UUID id;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "description")
    private String description;

    @Column(name = "price", nullable = false, precision = 15, scale = 0)
    private BigDecimal price;

    @Column(name = "image_url")
    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false, length = 20)
    private ProductCategory category;

    /** Comma-separated sizes ("S,M,L,XL"), null for one-size products. */
    @Column(name = "sizes", length = 100)
    private String sizes;

    protected ProductJpaEntity() {
    }

    UUID getId() {
        return id;
    }

    String getName() {
        return name;
    }

    String getDescription() {
        return description;
    }

    BigDecimal getPrice() {
        return price;
    }

    String getImageUrl() {
        return imageUrl;
    }

    ProductCategory getCategory() {
        return category;
    }

    String getSizes() {
        return sizes;
    }
}
