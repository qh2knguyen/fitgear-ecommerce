package com.ecommerce.payment.infrastructure.messaging;

import com.ecommerce.payment.application.usecase.CancelPaymentUseCase;
import com.ecommerce.payment.application.usecase.ProcessPaymentUseCase;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Kafka consumer (group payment-service): the asynchronous part of the Saga. Only translates messages into
 * use case commands; idempotency by orderId lives in the use cases. The offset is committed after the use
 * case returns; an exception (also a missing field, from the Command constructor) triggers the retries / DLT
 * of KafkaMessagingConfig.
 */
@Component
public class OrderEventsListener {

    private static final Logger log = LoggerFactory.getLogger(OrderEventsListener.class);

    private final ProcessPaymentUseCase processPayment;
    private final CancelPaymentUseCase cancelPayment;

    public OrderEventsListener(ProcessPaymentUseCase processPayment, CancelPaymentUseCase cancelPayment) {
        this.processPayment = processPayment;
        this.cancelPayment = cancelPayment;
    }

    @KafkaListener(topics = KafkaTopics.ORDER_CREATED)
    public void onOrderCreated(OrderCreatedMessage message) {
        log.info("[{}] received {}", KafkaTopics.ORDER_CREATED, message);
        processPayment.execute(new ProcessPaymentUseCase.Command(message.orderId(), message.userId(),
                message.amount(), message.paymentMethod()));
    }

    @KafkaListener(topics = KafkaTopics.ORDER_CANCELLED)
    public void onOrderCancelled(OrderCancelledMessage message) {
        log.info("[{}] received {}", KafkaTopics.ORDER_CANCELLED, message);
        cancelPayment.execute(new CancelPaymentUseCase.Command(message.orderId(), message.userId(),
                message.amount(), message.paymentMethod()));
    }
}
