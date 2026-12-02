package com.ecommerce.order.application.command;

import com.ecommerce.order.application.port.OrderEventPublisher;
import com.ecommerce.order.application.view.OrderView;
import com.ecommerce.order.domain.event.OrderCancelledEvent;
import com.ecommerce.order.domain.exception.OrderAccessDeniedException;
import com.ecommerce.order.domain.exception.OrderNotFoundException;
import com.ecommerce.order.domain.model.Order;
import com.ecommerce.order.domain.model.OrderStatus;
import com.ecommerce.order.domain.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;

/**
 * POST /orders/{id}/cancel. The aggregate decides whether cancelling is allowed (PENDING or PAID);
 * OrderCancelledEvent tells Payment to refund or to never charge.
 * <p>
 * Load and save run in one transaction, so the optimistic lock (@Version) rejects a cancel that races
 * with a payment result instead of silently overwriting it.
 */
@Service
public class CancelOrderCommandHandler {

    private final OrderRepository orderRepository;
    private final OrderEventPublisher eventPublisher;
    private final Clock clock;

    public CancelOrderCommandHandler(OrderRepository orderRepository, OrderEventPublisher eventPublisher,
                                     Clock clock) {
        this.orderRepository = orderRepository;
        this.eventPublisher = eventPublisher;
        this.clock = clock;
    }

    @Transactional
    public OrderView handle(CancelOrderCommand command) {
        Order order = orderRepository.findById(command.orderId())
                .orElseThrow(() -> new OrderNotFoundException(command.orderId()));
        if (!order.isAccessibleBy(command.requester().userId(), command.requester().admin())) {
            throw new OrderAccessDeniedException(order.getId());
        }

        Instant now = clock.instant();
        OrderStatus previousStatus = order.cancel(command.reason(), now);
        Order saved = orderRepository.save(order);
        eventPublisher.publish(OrderCancelledEvent.of(saved, previousStatus, now));
        return OrderView.from(saved);
    }
}
