package com.ecommerce.order.application.query;

import com.ecommerce.order.domain.model.OrderStatus;

import java.util.Objects;
import java.util.UUID;

/**
 * A page of orders, newest first.
 *
 * @param userId only this user's orders; null = every user (GET /admin/orders, ADMIN only)
 * @param status optional status filter
 * @param page   0-based
 */
public record GetOrderHistoryQuery(UUID userId, OrderStatus status, int page, int size) {

    public static GetOrderHistoryQuery ofUser(UUID userId, OrderStatus status, int page, int size) {
        return new GetOrderHistoryQuery(Objects.requireNonNull(userId, "userId"), status, page, size);
    }
}
