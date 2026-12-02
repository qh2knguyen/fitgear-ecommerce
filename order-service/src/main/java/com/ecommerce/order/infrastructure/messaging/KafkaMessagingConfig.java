package com.ecommerce.order.infrastructure.messaging;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaAdmin;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.CommonErrorHandler;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.kafka.support.converter.RecordMessageConverter;
import org.springframework.kafka.support.converter.StringJsonMessageConverter;
import org.springframework.util.backoff.FixedBackOff;

/**
 * Kafka wiring (docs/events.md). Spring Boot auto-configures the producer, consumer and listener container
 * from {@code spring.kafka.*}; this class adds the topics, the JSON conversion and the error handling.
 */
@Configuration
public class KafkaMessagingConfig {

    static final int PARTITIONS = 3;

    /** Every topic this service touches, so the order of service start-up does not matter. */
    @Bean
    KafkaAdmin.NewTopics sagaTopics() {
        return new KafkaAdmin.NewTopics(
                topic(KafkaTopics.ORDER_CREATED),
                topic(KafkaTopics.ORDER_CANCELLED),
                topic(KafkaTopics.PAYMENT_SUCCEEDED),
                topic(KafkaTopics.PAYMENT_FAILED),
                topic(KafkaTopics.PAYMENT_SUCCEEDED + KafkaTopics.DLT_SUFFIX),
                topic(KafkaTopics.PAYMENT_FAILED + KafkaTopics.DLT_SUFFIX));
    }

    private static NewTopic topic(String name) {
        return TopicBuilder.name(name).partitions(PARTITIONS).replicas(1).build();
    }

    /**
     * Values are plain JSON strings without Java type headers: the listener method's parameter type decides
     * the class, so Order and Payment do not share event classes. Uses Spring Boot's ObjectMapper (ISO-8601
     * dates, unknown fields ignored).
     */
    @Bean
    RecordMessageConverter kafkaMessageConverter(ObjectMapper objectMapper) {
        return new StringJsonMessageConverter(objectMapper);
    }

    /**
     * A record that keeps failing is retried 3 times, 1 s apart, then published to {@code <topic>.DLT}
     * (same partition) so it does not block the partition. Bad data (unreadable JSON, a missing field) goes
     * to the DLT at once: retrying would not fix it.
     */
    @Bean
    CommonErrorHandler kafkaErrorHandler(KafkaTemplate<String, String> kafkaTemplate) {
        var handler = new DefaultErrorHandler(new DeadLetterPublishingRecoverer(kafkaTemplate),
                new FixedBackOff(1000L, 3));
        handler.addNotRetryableExceptions(NullPointerException.class, IllegalArgumentException.class);
        return handler;
    }
}
