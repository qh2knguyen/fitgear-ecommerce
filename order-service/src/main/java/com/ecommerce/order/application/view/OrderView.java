package com.ecommerce.order.application.view;

import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.OrderStatus;
import com.ecommerce.order.domain.model.PaymentMethod;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Full order as use cases return it. */
public record OrderView(UUID id, UUID userId, OrderStatus status, PaymentMethod paymentMethod,
                        BigDecimal totalAmount, List<OrderItemView> items, String failureReason,
                        String cancelReason, Instant createdAt, Instant updatedAt) {

    public static OrderView from(Order order) {
        return new OrderView(order.getId(), order.getUserId(), order.getStatus(), order.getPaymentMethod(),
                order.getTotalAmount(), order.getItems().stream().map(OrderItemView::from).toList(),
                order.getFailureReason(), order.getCancelReason(), order.getCreatedAt(), order.getUpdatedAt());
    }
}
