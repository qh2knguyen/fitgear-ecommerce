package com.ecommerce.order.infrastructure.messaging;

import com.ecommerce.order.application.port.OrderEventPublisher;
import com.ecommerce.order.domain.event.OrderCancelledEvent;
import com.ecommerce.order.domain.event.OrderCreatedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * M2 stand-in for the Kafka publisher: only logs the events. Replaced by a Kafka implementation in M3
 * (topics order.created / order.cancelled); the use cases do not change.
 */
@Component
public class LoggingOrderEventPublisher implements OrderEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(LoggingOrderEventPublisher.class);

    @Override
    public void publish(OrderCreatedEvent event) {
        log.info("[order.created] (not sent until M3) {}", event);
    }

    @Override
    public void publish(OrderCancelledEvent event) {
        log.info("[order.cancelled] (not sent until M3) {}", event);
    }
}
