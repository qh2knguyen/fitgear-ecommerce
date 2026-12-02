package com.ecommerce.payment.domain.exception;

import java.util.UUID;

/** A customer asked for the payment of someone else's order. */
public class PaymentAccessDeniedException extends RuntimeException {

    public PaymentAccessDeniedException(UUID orderId) {
        super("You are not allowed to access the payment of order " + orderId);
    }
}
