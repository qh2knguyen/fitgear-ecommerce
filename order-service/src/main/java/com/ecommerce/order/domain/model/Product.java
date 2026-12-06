package com.ecommerce.order.domain.model;

import com.ecommerce.order.domain.exception.InvalidOrderException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

/**
 * A sample product (seeded by Flyway). Its price is the only price an order trusts.
 * {@code sizes} lists the sizes the customer must choose from; empty means one size (no choice).
 */
public record Product(UUID id, String name, String description, BigDecimal price, String imageUrl,
                      ProductCategory category, List<String> sizes) {

    public Product {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(price, "price");
        Objects.requireNonNull(category, "category");
        if (price.signum() < 0) {
            throw new IllegalArgumentException("price must not be negative");
        }
        sizes = sizes == null ? List.of() : List.copyOf(sizes);
    }

    public boolean hasSizes() {
        return !sizes.isEmpty();
    }

    /**
     * Checks the size a customer picked for this product and returns it in canonical form.
     *
     * @param requested the size from the request, may be null or blank
     * @return the matching size from {@link #sizes}, or null for a one-size product
     * @throws InvalidOrderException when a size is missing, unknown, or given for a one-size product
     */
    public String resolveSize(String requested) {
        String size = requested == null || requested.isBlank() ? null : requested.trim();
        if (!hasSizes()) {
            if (size != null) {
                throw new InvalidOrderException("Product " + id + " has no sizes (got " + size + ")");
            }
            return null;
        }
        if (size == null) {
            throw new InvalidOrderException("Product " + id + " needs a size, one of " + sizes);
        }
        return sizes.stream().filter(s -> s.equalsIgnoreCase(size)).findFirst()
                .orElseThrow(() -> new InvalidOrderException(
                        "Size " + size + " is not available for product " + id + ", choose one of " + sizes));
    }
}
