package com.ecommerce.order.infrastructure.messaging;

import com.ecommerce.order.domain.event.OrderCancelledEvent;
import com.ecommerce.order.domain.event.OrderCreatedEvent;
import com.ecommerce.order.domain.model.OrderStatus;
import com.ecommerce.order.domain.model.PaymentMethod;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class KafkaOrderEventPublisherTest {

    /** Same settings as Spring Boot's ObjectMapper. */
    private final ObjectMapper objectMapper = Jackson2ObjectMapperBuilder.json()
            .featuresToDisable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS).build();

    @Mock
    private KafkaTemplate<String, String> kafkaTemplate;

    private KafkaOrderEventPublisher publisher;
    private final UUID orderId = UUID.randomUUID();
    private final UUID userId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        publisher = new KafkaOrderEventPublisher(kafkaTemplate, objectMapper);
    }

    @AfterEach
    void clearSynchronization() {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.clearSynchronization();
        }
    }

    @Test
    void orderCreatedIsSentAsJsonKeyedByOrderId() throws Exception {
        when(kafkaTemplate.send(anyString(), anyString(), anyString())).thenReturn(new CompletableFuture<>());

        publisher.publish(new OrderCreatedEvent(UUID.randomUUID(), Instant.parse("2026-12-09T10:00:00Z"), orderId,
                userId, new BigDecimal("2580000"), PaymentMethod.CREDIT_CARD));

        var json = ArgumentCaptor.forClass(String.class);
        verify(kafkaTemplate).send(eq("order.created"), eq(orderId.toString()), json.capture());
        JsonNode body = objectMapper.readTree(json.getValue());
        assertThat(body.get("orderId").asText()).isEqualTo(orderId.toString());
        assertThat(body.get("userId").asText()).isEqualTo(userId.toString());
        assertThat(body.get("amount").decimalValue()).isEqualByComparingTo("2580000");
        assertThat(body.get("paymentMethod").asText()).isEqualTo("CREDIT_CARD");
        assertThat(body.get("occurredAt").asText()).isEqualTo("2026-12-09T10:00:00Z");
        assertThat(body.has("eventId")).isTrue();
    }

    @Test
    void insideTransactionTheEventWaitsForCommit() throws Exception {
        TransactionSynchronizationManager.initSynchronization();
        when(kafkaTemplate.send(anyString(), anyString(), anyString())).thenReturn(new CompletableFuture<>());

        publisher.publish(new OrderCancelledEvent(UUID.randomUUID(), Instant.parse("2026-12-09T10:05:00Z"), orderId,
                userId, new BigDecimal("2580000"), PaymentMethod.E_WALLET, OrderStatus.PAID, "Đổi ý"));

        verifyNoInteractions(kafkaTemplate);
        for (TransactionSynchronization sync : TransactionSynchronizationManager.getSynchronizations()) {
            sync.afterCommit();
        }

        var json = ArgumentCaptor.forClass(String.class);
        verify(kafkaTemplate).send(eq("order.cancelled"), eq(orderId.toString()), json.capture());
        JsonNode body = objectMapper.readTree(json.getValue());
        assertThat(body.get("previousStatus").asText()).isEqualTo("PAID");
        assertThat(body.get("reason").asText()).isEqualTo("Đổi ý");
    }

    @Test
    void rolledBackTransactionSendsNothing() {
        TransactionSynchronizationManager.initSynchronization();

        publisher.publish(new OrderCancelledEvent(UUID.randomUUID(), Instant.now(), orderId, userId, BigDecimal.TEN,
                PaymentMethod.E_WALLET, OrderStatus.PENDING, null));
        for (TransactionSynchronization sync : TransactionSynchronizationManager.getSynchronizations()) {
            sync.afterCompletion(TransactionSynchronization.STATUS_ROLLED_BACK);
        }

        verifyNoInteractions(kafkaTemplate);
    }
}
