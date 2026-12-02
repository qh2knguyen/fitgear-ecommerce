package com.ecommerce.order.domain.exception;

import com.ecommerce.order.domain.model.OrderStatus;

import java.util.UUID;

/** The requested status change is not allowed by the order state machine. */
public class InvalidOrderStateException extends RuntimeException {

    private final OrderStatus currentStatus;

    public InvalidOrderStateException(UUID orderId, OrderStatus current, OrderStatus target) {
        super("Order " + orderId + " is " + current + " and cannot become " + target);
        this.currentStatus = current;
    }

    public OrderStatus getCurrentStatus() {
        return currentStatus;
    }
}
