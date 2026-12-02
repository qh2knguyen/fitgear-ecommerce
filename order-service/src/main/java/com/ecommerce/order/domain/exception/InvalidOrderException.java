package com.ecommerce.order.domain.exception;

/** The order breaks a business rule (no items, too many items, duplicate product, bad quantity). */
public class InvalidOrderException extends RuntimeException {

    public InvalidOrderException(String message) {
        super(message);
    }
}
