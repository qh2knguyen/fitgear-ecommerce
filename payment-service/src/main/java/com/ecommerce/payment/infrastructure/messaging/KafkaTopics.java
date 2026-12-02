package com.ecommerce.payment.infrastructure.messaging;

/** Topic names (docs/events.md). Failed records go to {@code <topic>.DLT} after the retries. */
public final class KafkaTopics {

    public static final String ORDER_CREATED = "order.created";
    public static final String ORDER_CANCELLED = "order.cancelled";
    public static final String PAYMENT_SUCCEEDED = "payment.succeeded";
    public static final String PAYMENT_FAILED = "payment.failed";
    public static final String DLT_SUFFIX = ".DLT";

    private KafkaTopics() {
    }
}
