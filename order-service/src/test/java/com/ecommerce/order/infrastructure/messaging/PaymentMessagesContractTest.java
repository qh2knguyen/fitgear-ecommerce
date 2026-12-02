package com.ecommerce.order.infrastructure.messaging;

import com.fasterxml.jackson.databind.SerializationFeature;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.junit.jupiter.api.Test;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;
import org.springframework.kafka.support.converter.StringJsonMessageConverter;
import org.springframework.messaging.Message;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * The JSON that Payment publishes (docs/events.md) is turned into Order's own message classes by the
 * converter of KafkaMessagingConfig, using only the listener's parameter type (no type headers).
 */
class PaymentMessagesContractTest {

    private final StringJsonMessageConverter converter = new StringJsonMessageConverter(
            Jackson2ObjectMapperBuilder.json().featuresToDisable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS).build());

    private final UUID orderId = UUID.randomUUID();

    @Test
    void readsPaymentSucceeded() {
        UUID paymentId = UUID.randomUUID();
        String json = """
                {"eventId":"%s","occurredAt":"2026-12-09T10:00:03Z","orderId":"%s","paymentId":"%s"}
                """.formatted(UUID.randomUUID(), orderId, paymentId);

        PaymentSucceededMessage message = convert(json, PaymentSucceededMessage.class);

        assertThat(message.orderId()).isEqualTo(orderId);
        assertThat(message.paymentId()).isEqualTo(paymentId);
        assertThat(message.occurredAt()).isEqualTo(Instant.parse("2026-12-09T10:00:03Z"));
    }

    @Test
    void readsPaymentFailedAndIgnoresUnknownFields() {
        String json = """
                {"eventId":"%s","occurredAt":"2026-12-09T10:00:03Z","orderId":"%s",
                 "reason":"Card declined (simulated)","somethingNew":42}
                """.formatted(UUID.randomUUID(), orderId);

        PaymentFailedMessage message = convert(json, PaymentFailedMessage.class);

        assertThat(message.orderId()).isEqualTo(orderId);
        assertThat(message.reason()).isEqualTo("Card declined (simulated)");
    }

    private <T> T convert(String json, Class<T> type) {
        var record = new ConsumerRecord<>("topic", 0, 0L, orderId.toString(), json);
        Message<?> message = converter.toMessage(record, null, null, type);
        return type.cast(message.getPayload());
    }
}
