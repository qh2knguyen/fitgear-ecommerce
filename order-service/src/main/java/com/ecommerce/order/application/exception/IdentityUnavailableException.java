package com.ecommerce.order.application.exception;

/** Identity could not be asked (circuit open, timeout, 5xx), so the order cannot be placed now. 503. */
public class IdentityUnavailableException extends RuntimeException {

    public IdentityUnavailableException(Throwable cause) {
        super("Identity service is temporarily unavailable", cause);
    }
}
