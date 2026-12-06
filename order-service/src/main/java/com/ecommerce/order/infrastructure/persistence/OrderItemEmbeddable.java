package com.ecommerce.order.infrastructure.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.math.BigDecimal;
import java.util.UUID;

/** One row of order_items. Lines never change after the order is placed. */
@Embeddable
public class OrderItemEmbeddable {

    @Column(name = "product_id", nullable = false)
    private UUID productId;

    @Column(name = "product_name", nullable = false)
    private String productName;

    /** Null for one-size products (and for orders placed before sizes existed). */
    @Column(name = "size", length = 10)
    private String size;

    @Column(name = "unit_price", nullable = false, precision = 15, scale = 0)
    private BigDecimal unitPrice;

    @Column(name = "quantity", nullable = false)
    private int quantity;

    protected OrderItemEmbeddable() {
    }

    OrderItemEmbeddable(UUID productId, String productName, String size, BigDecimal unitPrice, int quantity) {
        this.productId = productId;
        this.productName = productName;
        this.size = size;
        this.unitPrice = unitPrice;
        this.quantity = quantity;
    }

    UUID getProductId() {
        return productId;
    }

    String getProductName() {
        return productName;
    }

    String getSize() {
        return size;
    }

    BigDecimal getUnitPrice() {
        return unitPrice;
    }

    int getQuantity() {
        return quantity;
    }
}
