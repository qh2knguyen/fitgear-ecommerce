package com.ecommerce.order.api.dto;

import com.ecommerce.order.application.view.OrderItemView;

import java.math.BigDecimal;
import java.util.UUID;

public record OrderItemResponse(UUID productId, String productName, BigDecimal unitPrice, int quantity,
                                BigDecimal subtotal) {

    public static OrderItemResponse from(OrderItemView v) {
        return new OrderItemResponse(v.productId(), v.productName(), v.unitPrice(), v.quantity(), v.subtotal());
    }
}
