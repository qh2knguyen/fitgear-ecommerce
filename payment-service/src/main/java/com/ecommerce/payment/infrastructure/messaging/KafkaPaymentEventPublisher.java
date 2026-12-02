package com.ecommerce.payment.infrastructure.messaging;

import com.ecommerce.payment.application.port.PaymentEventPublisher;
import com.ecommerce.payment.domain.event.PaymentFailedEvent;
import com.ecommerce.payment.domain.event.PaymentSucceededEvent;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.util.UUID;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

/**
 * {@link PaymentEventPublisher} over Kafka: topics payment.succeeded / payment.failed, message key = orderId,
 * value = the event as JSON.
 * <p>
 * Waits for the broker's acknowledgement: it runs on the consumer thread of order.created, so a failed send
 * makes that record fail and be retried (the retry finds the stored payment and publishes again) instead of
 * leaving the order PENDING forever.
 */
@Component
public class KafkaPaymentEventPublisher implements PaymentEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(KafkaPaymentEventPublisher.class);
    private static final long SEND_TIMEOUT_SECONDS = 10;

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public KafkaPaymentEventPublisher(KafkaTemplate<String, String> kafkaTemplate, ObjectMapper objectMapper) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public void publish(PaymentSucceededEvent event) {
        send(KafkaTopics.PAYMENT_SUCCEEDED, event.orderId(), event);
    }

    @Override
    public void publish(PaymentFailedEvent event) {
        send(KafkaTopics.PAYMENT_FAILED, event.orderId(), event);
    }

    private void send(String topic, UUID orderId, Object event) {
        try {
            var metadata = kafkaTemplate.send(topic, orderId.toString(), objectMapper.writeValueAsString(event))
                    .get(SEND_TIMEOUT_SECONDS, TimeUnit.SECONDS)
                    .getRecordMetadata();
            log.info("[{}] sent order {} (partition {}, offset {})", topic, orderId, metadata.partition(),
                    metadata.offset());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while sending to " + topic, e);
        } catch (ExecutionException | TimeoutException e) {
            throw new IllegalStateException("Could not send order " + orderId + " to " + topic, e);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Cannot serialize " + event.getClass().getSimpleName(), e);
        }
    }
}
