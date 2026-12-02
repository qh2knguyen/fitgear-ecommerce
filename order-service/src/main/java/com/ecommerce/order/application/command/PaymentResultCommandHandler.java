package com.ecommerce.order.application.command;

import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Consumer;

/**
 * Last step of the Saga: applies payment.succeeded / payment.failed to the order (called by the Kafka
 * consumer in infrastructure.messaging).
 * <p>
 * Idempotent by orderId: only a PENDING order changes ({@link Order#isAwaitingPayment()}); a duplicate
 * event, or one that arrives after the customer cancelled, is ignored. Load and save run in one transaction,
 * so the optimistic lock (@Version) rejects a write that races with a cancel; the consumer then retries,
 * reloads the order and ignores the event.
 */
@Service
public class PaymentResultCommandHandler {

    private static final Logger log = LoggerFactory.getLogger(PaymentResultCommandHandler.class);

    private final OrderRepository orderRepository;
    private final Clock clock;

    public PaymentResultCommandHandler(OrderRepository orderRepository, Clock clock) {
        this.orderRepository = orderRepository;
        this.clock = clock;
    }

    /** @return true when the order went PENDING -> PAID, false when the event was ignored */
    @Transactional
    public boolean handle(MarkOrderPaidCommand command) {
        return apply(command.orderId(), "PAID", order -> order.markPaid(clock.instant()));
    }

    /** @return true when the order went PENDING -> FAILED, false when the event was ignored */
    @Transactional
    public boolean handle(MarkOrderFailedCommand command) {
        return apply(command.orderId(), "FAILED", order -> order.markFailed(command.reason(), clock.instant()));
    }

    private boolean apply(UUID orderId, String target, Consumer<Order> transition) {
        Optional<Order> found = orderRepository.findById(orderId);
        if (found.isEmpty()) {
            log.warn("Payment result for unknown order {} ignored", orderId);
            return false;
        }
        Order order = found.get();
        if (!order.isAwaitingPayment()) {
            log.info("Order {} is already {}: payment result ({}) ignored", orderId, order.getStatus(), target);
            return false;
        }
        transition.accept(order);
        orderRepository.save(order);
        log.info("Order {} PENDING -> {}", orderId, order.getStatus());
        return true;
    }
}
