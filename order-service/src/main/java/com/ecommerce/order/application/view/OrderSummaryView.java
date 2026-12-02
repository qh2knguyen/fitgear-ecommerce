package com.ecommerce.order.application.view;

import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.OrderStatus;
import com.ecommerce.order.domain.model.PaymentMethod;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/** One row of an order list. {@code itemCount} is the total number of units. */
public record OrderSummaryView(UUID id, UUID userId, OrderStatus status, BigDecimal totalAmount, int itemCount,
                               PaymentMethod paymentMethod, Instant createdAt) {

    public static OrderSummaryView from(Order order) {
        return new OrderSummaryView(order.getId(), order.getUserId(), order.getStatus(), order.getTotalAmount(),
                order.itemCount(), order.getPaymentMethod(), order.getCreatedAt());
    }
}
