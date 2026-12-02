package com.ecommerce.order.domain.exception;

import java.util.UUID;

/** A customer asked for an order that belongs to someone else. */
public class OrderAccessDeniedException extends RuntimeException {

    public OrderAccessDeniedException(UUID orderId) {
        super("You are not allowed to access order " + orderId);
    }
}
