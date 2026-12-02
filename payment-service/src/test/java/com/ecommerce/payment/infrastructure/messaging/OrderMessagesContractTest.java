package com.ecommerce.payment.infrastructure.messaging;

import com.ecommerce.payment.domain.model.PaymentMethod;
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
 * The JSON that Order publishes (docs/events.md) is turned into Payment's own message classes by the
 * converter of KafkaMessagingConfig, using only the listener's parameter type (no type headers).
 */
class OrderMessagesContractTest {

    private final StringJsonMessageConverter converter = new StringJsonMessageConverter(
            Jackson2ObjectMapperBuilder.json().featuresToDisable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS).build());

    private final UUID orderId = UUID.randomUUID();
    private final UUID userId = UUID.randomUUID();

    @Test
    void readsOrderCreated() {
        String json = """
                {"eventId":"%s","occurredAt":"2026-12-09T10:00:00Z","orderId":"%s","userId":"%s",
                 "amount":2580000,"paymentMethod":"CREDIT_CARD"}
                """.formatted(UUID.randomUUID(), orderId, userId);

        OrderCreatedMessage message = convert(json, OrderCreatedMessage.class);

        assertThat(message.orderId()).isEqualTo(orderId);
        assertThat(message.userId()).isEqualTo(userId);
        assertThat(message.amount()).isEqualByComparingTo("2580000");
        assertThat(message.paymentMethod()).isEqualTo(PaymentMethod.CREDIT_CARD);
        assertThat(message.occurredAt()).isEqualTo(Instant.parse("2026-12-09T10:00:00Z"));
    }

    @Test
    void readsOrderCancelled() {
        String json = """
                {"eventId":"%s","occurredAt":"2026-12-09T10:05:00Z","orderId":"%s","userId":"%s",
                 "amount":2580000,"paymentMethod":"E_WALLET","previousStatus":"PAID","reason":"Đổi ý"}
                """.formatted(UUID.randomUUID(), orderId, userId);

        OrderCancelledMessage message = convert(json, OrderCancelledMessage.class);

        assertThat(message.orderId()).isEqualTo(orderId);
        assertThat(message.paymentMethod()).isEqualTo(PaymentMethod.E_WALLET);
        assertThat(message.previousStatus()).isEqualTo("PAID");
        assertThat(message.reason()).isEqualTo("Đổi ý");
    }

    private <T> T convert(String json, Class<T> type) {
        var record = new ConsumerRecord<>("topic", 0, 0L, orderId.toString(), json);
        Message<?> message = converter.toMessage(record, null, null, type);
        return type.cast(message.getPayload());
    }
}
