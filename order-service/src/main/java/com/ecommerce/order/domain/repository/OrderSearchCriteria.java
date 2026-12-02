package com.ecommerce.order.domain.repository;

import com.ecommerce.order.domain.model.OrderStatus;

import java.util.UUID;

/**
 * Filter for {@link OrderRepository#search}. A null field means "any".
 *
 * @param userId only orders of this user
 * @param status only orders in this status
 */
public record OrderSearchCriteria(UUID userId, OrderStatus status) {
}
