package com.ecommerce.order.application.view;

import com.ecommerce.order.domain.model.OrderItem;

import java.math.BigDecimal;
import java.util.UUID;

public record OrderItemView(UUID productId, String productName, String size, BigDecimal unitPrice, int quantity,
                            BigDecimal subtotal) {

    public static OrderItemView from(OrderItem item) {
        return new OrderItemView(item.productId(), item.productName(), item.size(), item.unitPrice(),
                item.quantity(), item.subtotal());
    }
}
