package com.ecommerce.order.api.exception;

import com.ecommerce.common.web.ErrorResponse;
import com.ecommerce.order.application.exception.IdentityUnavailableException;
import com.ecommerce.order.application.exception.UserNotVerifiedException;
import com.ecommerce.order.domain.exception.InvalidOrderException;
import com.ecommerce.order.domain.exception.InvalidOrderStateException;
import com.ecommerce.order.domain.exception.OrderAccessDeniedException;
import com.ecommerce.order.domain.exception.OrderNotFoundException;
import com.ecommerce.order.domain.exception.ProductNotFoundException;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Maps order exceptions to HTTP (docs/api.md). Anything not handled here falls through to the shared
 * CommonExceptionHandler (validation, 403, 500 ...).
 */
@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE)
public class OrderExceptionHandler {

    @ExceptionHandler(OrderNotFoundException.class)
    public ResponseEntity<ErrorResponse> orderNotFound(OrderNotFoundException ex) {
        return error(HttpStatus.NOT_FOUND, "ORDER_NOT_FOUND", ex.getMessage());
    }

    @ExceptionHandler(ProductNotFoundException.class)
    public ResponseEntity<ErrorResponse> productNotFound(ProductNotFoundException ex) {
        return error(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", ex.getMessage());
    }

    @ExceptionHandler(OrderAccessDeniedException.class)
    public ResponseEntity<ErrorResponse> accessDenied(OrderAccessDeniedException ex) {
        return error(HttpStatus.FORBIDDEN, ErrorResponse.FORBIDDEN, ex.getMessage());
    }

    @ExceptionHandler(InvalidOrderStateException.class)
    public ResponseEntity<ErrorResponse> invalidState(InvalidOrderStateException ex) {
        return error(HttpStatus.CONFLICT, "INVALID_ORDER_STATE", ex.getMessage());
    }

    @ExceptionHandler(InvalidOrderException.class)
    public ResponseEntity<ErrorResponse> invalidOrder(InvalidOrderException ex) {
        return error(HttpStatus.BAD_REQUEST, ErrorResponse.VALIDATION_ERROR, ex.getMessage());
    }

    @ExceptionHandler(UserNotVerifiedException.class)
    public ResponseEntity<ErrorResponse> userNotVerified(UserNotVerifiedException ex) {
        return error(HttpStatus.UNAUTHORIZED, ErrorResponse.UNAUTHORIZED, ex.getMessage());
    }

    @ExceptionHandler(IdentityUnavailableException.class)
    public ResponseEntity<ErrorResponse> identityUnavailable(IdentityUnavailableException ex) {
        return error(HttpStatus.SERVICE_UNAVAILABLE, "IDENTITY_UNAVAILABLE", ex.getMessage());
    }

    private static ResponseEntity<ErrorResponse> error(HttpStatus status, String code, String message) {
        return ResponseEntity.status(status).body(ErrorResponse.of(code, message));
    }
}
