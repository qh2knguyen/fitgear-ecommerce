package com.ecommerce.order.application.exception;

/**
 * Identity answered and rejected the caller (user deleted, token refused). A business answer, not an
 * outage: it does not count as a circuit breaker failure. 401.
 */
public class UserNotVerifiedException extends RuntimeException {

    public UserNotVerifiedException(String message) {
        super(message);
    }
}
