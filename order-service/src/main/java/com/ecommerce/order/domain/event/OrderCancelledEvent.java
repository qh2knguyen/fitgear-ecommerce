package com.ecommerce.order.domain.event;

import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.OrderStatus;

import java.time.Instant;
import java.util.UUID;

/** Topic order.cancelled (docs/events.md): previousStatus PAID means Payment must refund (compensation). */
public record OrderCancelledEvent(UUID eventId, Instant occurredAt, UUID orderId, OrderStatus previousStatus,
                                  String reason) {

    public static OrderCancelledEvent of(Order order, OrderStatus previousStatus, Instant now) {
        return new OrderCancelledEvent(UUID.randomUUID(), now, order.getId(), previousStatus, order.getCancelReason());
    }
}
