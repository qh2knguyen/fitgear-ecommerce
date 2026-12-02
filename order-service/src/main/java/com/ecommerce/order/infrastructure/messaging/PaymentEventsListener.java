package com.ecommerce.order.infrastructure.messaging;

import com.ecommerce.order.application.command.MarkOrderFailedCommand;
import com.ecommerce.order.application.command.MarkOrderPaidCommand;
import com.ecommerce.order.application.command.PaymentResultCommandHandler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Kafka consumer (group order-service) for the result of the Saga. Only translates messages into commands;
 * the business rules (idempotency included) live in {@link PaymentResultCommandHandler}. The offset is
 * committed after the handler returns; an exception triggers the retries / DLT of KafkaMessagingConfig.
 */
@Component
public class PaymentEventsListener {

    private static final Logger log = LoggerFactory.getLogger(PaymentEventsListener.class);

    private final PaymentResultCommandHandler handler;

    public PaymentEventsListener(PaymentResultCommandHandler handler) {
        this.handler = handler;
    }

    @KafkaListener(topics = KafkaTopics.PAYMENT_SUCCEEDED)
    public void onPaymentSucceeded(PaymentSucceededMessage message) {
        log.info("[{}] received {}", KafkaTopics.PAYMENT_SUCCEEDED, message);
        handler.handle(new MarkOrderPaidCommand(message.orderId(), message.paymentId()));
    }

    @KafkaListener(topics = KafkaTopics.PAYMENT_FAILED)
    public void onPaymentFailed(PaymentFailedMessage message) {
        log.info("[{}] received {}", KafkaTopics.PAYMENT_FAILED, message);
        handler.handle(new MarkOrderFailedCommand(message.orderId(), message.reason()));
    }
}
