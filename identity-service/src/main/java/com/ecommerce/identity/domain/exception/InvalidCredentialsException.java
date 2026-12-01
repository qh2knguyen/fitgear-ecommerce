package com.ecommerce.identity.domain.exception;

/** Wrong email or wrong password: deliberately the same error, so callers cannot probe which emails exist. */
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException() {
        super("Invalid email or password");
    }
}
