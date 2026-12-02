package com.ecommerce.order.domain.model;

/**
 * Order state machine (docs/architecture.md):
 * <pre>
 * PENDING -> PAID | FAILED | CANCELLED
 * PAID    -> CANCELLED (refund by Payment)
 * FAILED, CANCELLED: final
 * </pre>
 */
public enum OrderStatus {
    PENDING,
    PAID,
    FAILED,
    CANCELLED;

    public boolean canTransitionTo(OrderStatus target) {
        return switch (this) {
            case PENDING -> target == PAID || target == FAILED || target == CANCELLED;
            case PAID -> target == CANCELLED;
            case FAILED, CANCELLED -> false;
        };
    }

    public boolean isFinal() {
        return this == FAILED || this == CANCELLED;
    }
}
