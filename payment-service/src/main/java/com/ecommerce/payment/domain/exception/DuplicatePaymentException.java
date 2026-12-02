package com.ecommerce.payment.domain.exception;

import java.util.UUID;

/**
 * Another payment was stored for the same order in the meantime (UNIQUE(order_id)): two Saga events for one
 * order were handled at the same time. The caller reloads the winner instead of failing.
 */
public class DuplicatePaymentException extends RuntimeException {

    public DuplicatePaymentException(UUID orderId, Throwable cause) {
        super("A payment for order " + orderId + " already exists", cause);
    }
}
