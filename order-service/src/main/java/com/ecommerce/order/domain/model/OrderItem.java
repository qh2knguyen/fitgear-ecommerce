package com.ecommerce.order.domain.model;

import com.ecommerce.order.domain.exception.InvalidOrderException;

import java.math.BigDecimal;
import java.util.Objects;
import java.util.UUID;

/**
 * One line of an order. Value object: the product name and price are copied when the order is placed,
 * so later price changes do not alter existing orders.
 */
public record OrderItem(UUID productId, String productName, BigDecimal unitPrice, int quantity) {

    public static final int MIN_QUANTITY = 1;
    public static final int MAX_QUANTITY = 99;

    public OrderItem {
        Objects.requireNonNull(productId, "productId");
        Objects.requireNonNull(productName, "productName");
        Objects.requireNonNull(unitPrice, "unitPrice");
        if (unitPrice.signum() < 0) {
            throw new InvalidOrderException("Unit price must not be negative");
        }
        if (quantity < MIN_QUANTITY || quantity > MAX_QUANTITY) {
            throw new InvalidOrderException(
                    "Quantity must be between " + MIN_QUANTITY + " and " + MAX_QUANTITY + " (got " + quantity + ")");
        }
    }

    /** A line for {@code quantity} units of {@code product} at its current price. */
    public static OrderItem of(Product product, int quantity) {
        return new OrderItem(product.id(), product.name(), product.price(), quantity);
    }

    public BigDecimal subtotal() {
        return unitPrice.multiply(BigDecimal.valueOf(quantity));
    }
}
