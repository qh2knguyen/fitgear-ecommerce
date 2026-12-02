package com.ecommerce.order.api.dto;

import com.ecommerce.order.application.port.PaymentLookup;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * The {@code payment} block of GET /orders/{id} (docs/api.md). Null fields are left out:
 * <ul>
 *   <li>processed: {@code available: true} + the payment fields</li>
 *   <li>not processed yet: {@code { "available": true }}</li>
 *   <li>Payment down / circuit OPEN: {@code { "available": false, "message": "..." }}</li>
 * </ul>
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record PaymentInfoResponse(boolean available, UUID paymentId, String status, BigDecimal amount,
                                  String method, String failureReason, Instant processedAt, String message) {

    public static PaymentInfoResponse from(PaymentLookup lookup) {
        return switch (lookup) {
            case PaymentLookup.Found(var p) -> new PaymentInfoResponse(true, p.paymentId(), p.status(), p.amount(),
                    p.method(), p.failureReason(), p.processedAt(), null);
            case PaymentLookup.NotYetProcessed() -> new PaymentInfoResponse(true, null, null, null, null, null,
                    null, null);
            case PaymentLookup.Unavailable(var message) -> new PaymentInfoResponse(false, null, null, null, null,
                    null, null, message);
        };
    }
}
