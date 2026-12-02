package com.ecommerce.order.infrastructure.messaging;

import com.ecommerce.order.application.port.OrderEventPublisher;
import com.ecommerce.order.domain.event.OrderCancelledEvent;
import com.ecommerce.order.domain.event.OrderCreatedEvent;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.UUID;

/**
 * {@link OrderEventPublisher} over Kafka: topics order.created / order.cancelled, message key = orderId
 * (all events of one order land in the same partition, in order), value = the event as JSON.
 * <p>
 * Inside a transaction the event is sent only after the commit, so Payment never hears about an order
 * change that was rolled back (for example a cancel rejected by the optimistic lock). Sending is
 * asynchronous; a failed send is logged (see docs/async.md for the limits of this choice).
 */
@Component
public class KafkaOrderEventPublisher implements OrderEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(KafkaOrderEventPublisher.class);

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public KafkaOrderEventPublisher(KafkaTemplate<String, String> kafkaTemplate, ObjectMapper objectMapper) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public void publish(OrderCreatedEvent event) {
        sendAfterCommit(KafkaTopics.ORDER_CREATED, event.orderId(), event);
    }

    @Override
    public void publish(OrderCancelledEvent event) {
        sendAfterCommit(KafkaTopics.ORDER_CANCELLED, event.orderId(), event);
    }

    private void sendAfterCommit(String topic, UUID orderId, Object event) {
        String json = toJson(event);
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    send(topic, orderId, json);
                }
            });
        } else {
            send(topic, orderId, json);
        }
    }

    private void send(String topic, UUID orderId, String json) {
        kafkaTemplate.send(topic, orderId.toString(), json).whenComplete((result, ex) -> {
            if (ex != null) {
                log.error("[{}] send FAILED for order {}: {}", topic, orderId, ex.toString());
            } else {
                var metadata = result.getRecordMetadata();
                log.info("[{}] sent order {} (partition {}, offset {})", topic, orderId, metadata.partition(),
                        metadata.offset());
            }
        });
    }

    private String toJson(Object event) {
        try {
            return objectMapper.writeValueAsString(event);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Cannot serialize " + event.getClass().getSimpleName(), e);
        }
    }
}
