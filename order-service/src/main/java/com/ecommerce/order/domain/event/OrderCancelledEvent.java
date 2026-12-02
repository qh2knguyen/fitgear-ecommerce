package com.ecommerce.order.domain.event;

import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.OrderStatus;
import com.ecommerce.order.domain.model.PaymentMethod;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Topic order.cancelled (docs/events.md). Payment refunds a SUCCESS payment (compensation), or, when it has
 * not charged the order yet, records it as CANCELLED so a late order.created is never charged. That record
 * needs userId, amount and paymentMethod, hence they travel with the event.
 */
public record OrderCancelledEvent(UUID eventId, Instant occurredAt, UUID orderId, UUID userId, BigDecimal amount,
                                  PaymentMethod paymentMethod, OrderStatus previousStatus, String reason) {

    public static OrderCancelledEvent of(Order order, OrderStatus previousStatus, Instant now) {
        return new OrderCancelledEvent(UUID.randomUUID(), now, order.getId(), order.getUserId(),
                order.getTotalAmount(), order.getPaymentMethod(), previousStatus, order.getCancelReason());
    }
}
