package com.ecommerce.order.domain.model;

import com.ecommerce.order.domain.exception.InvalidOrderException;
import com.ecommerce.order.domain.exception.InvalidOrderStateException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

/**
 * Order aggregate root. Pure Java: no JPA or web annotations (the JPA mapping lives in infrastructure).
 * Every status change goes through {@link #transitionTo}, which enforces {@link OrderStatus#canTransitionTo}.
 */
public class Order {

    public static final int MAX_ITEMS = 20;

    private final UUID id;
    private final UUID userId;
    private final PaymentMethod paymentMethod;
    private final List<OrderItem> items;
    private final BigDecimal totalAmount;
    private final Instant createdAt;
    private OrderStatus status;
    private String failureReason;
    private String cancelReason;
    private Instant updatedAt;

    private Order(UUID id, UUID userId, OrderStatus status, PaymentMethod paymentMethod, List<OrderItem> items,
                  String failureReason, String cancelReason, Instant createdAt, Instant updatedAt) {
        this.id = Objects.requireNonNull(id, "id");
        this.userId = Objects.requireNonNull(userId, "userId");
        this.status = Objects.requireNonNull(status, "status");
        this.paymentMethod = Objects.requireNonNull(paymentMethod, "paymentMethod");
        this.items = List.copyOf(validateItems(items));
        this.totalAmount = this.items.stream().map(OrderItem::subtotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        this.failureReason = failureReason;
        this.cancelReason = cancelReason;
        this.createdAt = Objects.requireNonNull(createdAt, "createdAt");
        this.updatedAt = Objects.requireNonNull(updatedAt, "updatedAt");
    }

    /** A new order, waiting for payment. */
    public static Order place(UUID userId, List<OrderItem> items, PaymentMethod paymentMethod, Instant now) {
        return new Order(UUID.randomUUID(), userId, OrderStatus.PENDING, paymentMethod, items, null, null, now, now);
    }

    /** Rebuilds an order loaded from storage. */
    public static Order restore(UUID id, UUID userId, OrderStatus status, PaymentMethod paymentMethod,
                                List<OrderItem> items, String failureReason, String cancelReason,
                                Instant createdAt, Instant updatedAt) {
        return new Order(id, userId, status, paymentMethod, items, failureReason, cancelReason, createdAt, updatedAt);
    }

    private static List<OrderItem> validateItems(List<OrderItem> items) {
        if (items == null || items.isEmpty()) {
            throw new InvalidOrderException("An order needs at least one item");
        }
        if (items.size() > MAX_ITEMS) {
            throw new InvalidOrderException("An order can have at most " + MAX_ITEMS + " items");
        }
        // The same product may appear in different sizes (a shirt in M and in L), but not twice in one size.
        Set<LineKey> lines = new HashSet<>();
        for (OrderItem item : items) {
            if (!lines.add(new LineKey(item.productId(), item.size()))) {
                throw new InvalidOrderException("Product " + item.productId()
                        + (item.size() == null ? "" : " size " + item.size()) + " appears more than once");
            }
        }
        return items;
    }

    private record LineKey(UUID productId, String size) {
    }

    /**
     * Only a PENDING order accepts a payment result. In any other status a payment event is a duplicate
     * (Kafka delivers at least once) or arrived after the order was cancelled, and must be ignored.
     */
    public boolean isAwaitingPayment() {
        return status == OrderStatus.PENDING;
    }

    /** Payment succeeded (Saga: payment.succeeded). */
    public void markPaid(Instant now) {
        transitionTo(OrderStatus.PAID, now);
    }

    /** Payment failed (Saga: payment.failed). */
    public void markFailed(String reason, Instant now) {
        transitionTo(OrderStatus.FAILED, now);
        this.failureReason = reason;
    }

    /**
     * Cancels a PENDING or PAID order.
     *
     * @return the status before cancelling: PAID means Payment has to refund
     * @throws InvalidOrderStateException when the order is already FAILED or CANCELLED
     */
    public OrderStatus cancel(String reason, Instant now) {
        OrderStatus previous = status;
        transitionTo(OrderStatus.CANCELLED, now);
        this.cancelReason = reason == null || reason.isBlank() ? null : reason.trim();
        return previous;
    }

    private void transitionTo(OrderStatus target, Instant now) {
        if (!status.canTransitionTo(target)) {
            throw new InvalidOrderStateException(id, status, target);
        }
        this.status = target;
        this.updatedAt = Objects.requireNonNull(now, "now");
    }

    /** The owner sees their own order; an admin sees every order. */
    public boolean isAccessibleBy(UUID requesterId, boolean admin) {
        return admin || userId.equals(requesterId);
    }

    /** Total number of units across all lines. */
    public int itemCount() {
        return items.stream().mapToInt(OrderItem::quantity).sum();
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public List<OrderItem> getItems() {
        return items;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public String getFailureReason() {
        return failureReason;
    }

    public String getCancelReason() {
        return cancelReason;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
