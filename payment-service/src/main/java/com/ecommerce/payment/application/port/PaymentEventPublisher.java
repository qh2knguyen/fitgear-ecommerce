package com.ecommerce.payment.application.port;

import com.ecommerce.payment.domain.event.PaymentFailedEvent;
import com.ecommerce.payment.domain.event.PaymentSucceededEvent;

/**
 * Publishes the Saga result to Order (topics payment.succeeded / payment.failed). Returns once the broker
 * has the event and throws otherwise, so the Kafka consumer that triggered the payment retries.
 */
public interface PaymentEventPublisher {

    void publish(PaymentSucceededEvent event);

    void publish(PaymentFailedEvent event);
}
