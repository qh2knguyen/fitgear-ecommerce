package com.ecommerce.order.application.command;

import com.ecommerce.order.application.Requester;

import java.util.UUID;

/** Cancel an order: by its owner or by an admin. {@code reason} is optional. */
public record CancelOrderCommand(UUID orderId, Requester requester, String reason) {
}
