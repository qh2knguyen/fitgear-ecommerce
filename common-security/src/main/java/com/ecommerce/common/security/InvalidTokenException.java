package com.ecommerce.common.security;

/** The token is malformed, has a bad signature or has expired. */
public class InvalidTokenException extends RuntimeException {

    public InvalidTokenException(String message, Throwable cause) {
        super(message, cause);
    }
}
