package com.ecommerce.order.application.port;

import com.ecommerce.order.domain.event.OrderCancelledEvent;
import com.ecommerce.order.domain.event.OrderCreatedEvent;

/** Publishes the Saga events of Order (topics order.created, order.cancelled; Kafka from M3). */
public interface OrderEventPublisher {

    void publish(OrderCreatedEvent event);

    void publish(OrderCancelledEvent event);
}
