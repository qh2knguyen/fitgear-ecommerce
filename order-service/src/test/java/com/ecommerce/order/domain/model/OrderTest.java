package com.ecommerce.order.domain.model;

import com.ecommerce.order.domain.exception.InvalidOrderException;
import com.ecommerce.order.domain.exception.InvalidOrderStateException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class OrderTest {

    private static final Instant T0 = Instant.parse("2026-12-04T09:00:00Z");
    private static final Instant T1 = Instant.parse("2026-12-04T09:05:00Z");

    private final UUID userId = UUID.randomUUID();
    private final Product keyboard = new Product(UUID.randomUUID(), "Keyboard", null, new BigDecimal("1290000"), null);
    private final Product mouse = new Product(UUID.randomUUID(), "Mouse", null, new BigDecimal("450000"), null);

    private Order newOrder() {
        return Order.place(userId, List.of(OrderItem.of(keyboard, 2), OrderItem.of(mouse, 1)),
                PaymentMethod.CREDIT_CARD, T0);
    }

    @Test
    void placedOrderIsPendingWithTotalFromLines() {
        Order order = newOrder();

        assertThat(order.getStatus()).isEqualTo(OrderStatus.PENDING);
        assertThat(order.getTotalAmount()).isEqualByComparingTo("3030000");
        assertThat(order.itemCount()).isEqualTo(3);
        assertThat(order.getCreatedAt()).isEqualTo(T0);
        assertThat(order.getUpdatedAt()).isEqualTo(T0);
    }

    @Test
    void rejectsEmptyOrder() {
        assertThatThrownBy(() -> Order.place(userId, List.of(), PaymentMethod.E_WALLET, T0))
                .isInstanceOf(InvalidOrderException.class);
    }

    @Test
    void rejectsMoreThan20Lines() {
        List<OrderItem> items = IntStream.range(0, Order.MAX_ITEMS + 1)
                .mapToObj(i -> new OrderItem(UUID.randomUUID(), "P" + i, BigDecimal.TEN, 1))
                .toList();

        assertThatThrownBy(() -> Order.place(userId, items, PaymentMethod.E_WALLET, T0))
                .isInstanceOf(InvalidOrderException.class)
                .hasMessageContaining("at most 20");
    }

    @Test
    void rejectsSameProductTwice() {
        var items = List.of(OrderItem.of(keyboard, 1), OrderItem.of(keyboard, 2));

        assertThatThrownBy(() -> Order.place(userId, items, PaymentMethod.E_WALLET, T0))
                .isInstanceOf(InvalidOrderException.class)
                .hasMessageContaining("more than once");
    }

    @Test
    void rejectsQuantityOutOfRange() {
        assertThatThrownBy(() -> OrderItem.of(keyboard, 0)).isInstanceOf(InvalidOrderException.class);
        assertThatThrownBy(() -> OrderItem.of(keyboard, 100)).isInstanceOf(InvalidOrderException.class);
    }

    @Test
    void pendingCanBePaidThenCancelled() {
        Order order = newOrder();

        order.markPaid(T1);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.PAID);
        assertThat(order.getUpdatedAt()).isEqualTo(T1);

        OrderStatus previous = order.cancel("  Đổi ý  ", T1);
        assertThat(previous).isEqualTo(OrderStatus.PAID);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.CANCELLED);
        assertThat(order.getCancelReason()).isEqualTo("Đổi ý");
    }

    @Test
    void pendingCanFailWithReason() {
        Order order = newOrder();

        order.markFailed("Card declined", T1);

        assertThat(order.getStatus()).isEqualTo(OrderStatus.FAILED);
        assertThat(order.getFailureReason()).isEqualTo("Card declined");
    }

    @Test
    void failedOrderCannotBeCancelled() {
        Order order = newOrder();
        order.markFailed("Card declined", T1);

        assertThatThrownBy(() -> order.cancel(null, T1))
                .isInstanceOf(InvalidOrderStateException.class)
                .hasMessageContaining("FAILED");
    }

    @Test
    void cancelledOrderCannotBePaidOrCancelledAgain() {
        Order order = newOrder();
        order.cancel(null, T1);

        assertThatThrownBy(() -> order.markPaid(T1)).isInstanceOf(InvalidOrderStateException.class);
        assertThatThrownBy(() -> order.cancel(null, T1)).isInstanceOf(InvalidOrderStateException.class);
        assertThat(order.getCancelReason()).isNull();
    }

    @Test
    void paidOrderCannotFail() {
        Order order = newOrder();
        order.markPaid(T1);

        assertThatThrownBy(() -> order.markFailed("late", T1)).isInstanceOf(InvalidOrderStateException.class);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.PAID);
    }

    @Test
    void onlyPendingOrderAwaitsPayment() {
        Order pending = newOrder();
        Order paid = newOrder();
        paid.markPaid(T1);
        Order cancelled = newOrder();
        cancelled.cancel(null, T1);

        assertThat(pending.isAwaitingPayment()).isTrue();
        assertThat(paid.isAwaitingPayment()).isFalse();
        assertThat(cancelled.isAwaitingPayment()).isFalse();
    }

    @ParameterizedTest
    @EnumSource(value = OrderStatus.class, names = {"FAILED", "CANCELLED"})
    void finalStatesHaveNoWayOut(OrderStatus status) {
        for (OrderStatus target : OrderStatus.values()) {
            assertThat(status.canTransitionTo(target)).isFalse();
        }
        assertThat(status.isFinal()).isTrue();
    }

    @Test
    void onlyOwnerOrAdminCanAccess() {
        Order order = newOrder();

        assertThat(order.isAccessibleBy(userId, false)).isTrue();
        assertThat(order.isAccessibleBy(UUID.randomUUID(), false)).isFalse();
        assertThat(order.isAccessibleBy(UUID.randomUUID(), true)).isTrue();
    }

    @Test
    void itemsCannotBeModifiedFromOutside() {
        Order order = newOrder();

        assertThatThrownBy(() -> order.getItems().add(OrderItem.of(mouse, 1)))
                .isInstanceOf(UnsupportedOperationException.class);
        assertThat(order.getItems()).hasSize(2);
    }
}
