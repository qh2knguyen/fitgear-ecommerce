package com.ecommerce.order.api.dto;

import com.ecommerce.order.application.view.OrderItemView;

import java.math.BigDecimal;
import java.util.UUID;

/** {@code size} is null for one-size products. */
public record OrderItemResponse(UUID productId, String productName, String size, BigDecimal unitPrice,
                                int quantity, BigDecimal subtotal) {

    public static OrderItemResponse from(OrderItemView v) {
        return new OrderItemResponse(v.productId(), v.productName(), v.size(), v.unitPrice(), v.quantity(),
                v.subtotal());
    }
}
