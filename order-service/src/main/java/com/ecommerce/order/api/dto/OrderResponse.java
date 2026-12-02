package com.ecommerce.order.api.dto;

import com.ecommerce.order.application.view.OrderDetailView;
import com.ecommerce.order.application.view.OrderView;
import com.ecommerce.order.domain.model.OrderStatus;
import com.ecommerce.order.domain.model.PaymentMethod;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * An order. {@code payment} is only present on GET /orders/{id}; POST /orders and cancel leave it out.
 */
public record OrderResponse(UUID id, UUID userId, OrderStatus status, PaymentMethod paymentMethod,
                            BigDecimal totalAmount, List<OrderItemResponse> items, String failureReason,
                            String cancelReason, Instant createdAt, Instant updatedAt,
                            @JsonInclude(JsonInclude.Include.NON_NULL) PaymentInfoResponse payment) {

    public static OrderResponse from(OrderView v) {
        return from(v, null);
    }

    public static OrderResponse from(OrderDetailView detail) {
        return from(detail.order(), PaymentInfoResponse.from(detail.payment()));
    }

    private static OrderResponse from(OrderView v, PaymentInfoResponse payment) {
        return new OrderResponse(v.id(), v.userId(), v.status(), v.paymentMethod(), v.totalAmount(),
                v.items().stream().map(OrderItemResponse::from).toList(), v.failureReason(), v.cancelReason(),
                v.createdAt(), v.updatedAt(), payment);
    }
}
