package com.ecommerce.order.application.query;

import com.ecommerce.order.application.Requester;

import java.util.UUID;

/** One order with its payment: for its owner or an admin. */
public record GetOrderDetailQuery(UUID orderId, Requester requester) {
}
