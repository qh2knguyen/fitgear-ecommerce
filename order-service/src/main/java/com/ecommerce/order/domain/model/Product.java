package com.ecommerce.order.domain.model;

import java.math.BigDecimal;
import java.util.Objects;
import java.util.UUID;

/** A sample product (seeded by Flyway). Its price is the only price an order trusts. */
public record Product(UUID id, String name, String description, BigDecimal price, String imageUrl) {

    public Product {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(price, "price");
        if (price.signum() < 0) {
            throw new IllegalArgumentException("price must not be negative");
        }
    }
}
