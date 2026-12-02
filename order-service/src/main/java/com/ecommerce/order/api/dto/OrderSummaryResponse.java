package com.ecommerce.order.api.dto;

import com.ecommerce.order.application.view.OrderSummaryView;
import com.ecommerce.order.domain.model.OrderStatus;
import com.ecommerce.order.domain.model.PaymentMethod;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/** One row of GET /orders and GET /admin/orders. {@code itemCount} = total units. */
public record OrderSummaryResponse(UUID id, UUID userId, OrderStatus status, BigDecimal totalAmount, int itemCount,
                                   PaymentMethod paymentMethod, Instant createdAt) {

    public static OrderSummaryResponse from(OrderSummaryView v) {
        return new OrderSummaryResponse(v.id(), v.userId(), v.status(), v.totalAmount(), v.itemCount(),
                v.paymentMethod(), v.createdAt());
    }
}
