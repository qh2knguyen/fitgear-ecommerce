package com.ecommerce.order.api.dto;

import jakarta.validation.constraints.Size;

/** Optional body of POST /orders/{id}/cancel. */
public record CancelOrderRequest(@Size(max = 500) String reason) {
}
