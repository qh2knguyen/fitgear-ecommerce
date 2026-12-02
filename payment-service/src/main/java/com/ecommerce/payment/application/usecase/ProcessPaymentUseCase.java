package com.ecommerce.payment.application.usecase;

import com.ecommerce.payment.application.port.PaymentEventPublisher;
import com.ecommerce.payment.application.port.PaymentGateway;
import com.ecommerce.payment.domain.event.PaymentFailedEvent;
import com.ecommerce.payment.domain.event.PaymentSucceededEvent;
import com.ecommerce.payment.domain.exception.DuplicatePaymentException;
import com.ecommerce.payment.domain.model.Payment;
import com.ecommerce.payment.domain.model.PaymentMethod;
import com.ecommerce.payment.domain.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

/**
 * Saga step for order.created: charges the order once, records SUCCESS or FAILED and publishes
 * payment.succeeded / payment.failed.
 * <p>
 * Idempotent by orderId (Kafka delivers at least once): an order that already has a payment is not charged
 * again; its result is published again ({@code alreadyProcessed = true}) in case the first publish was lost.
 * A CANCELLED or REFUNDED payment means the order was cancelled, so nothing is published.
 * <p>
 * If order.cancelled stores a CANCELLED payment while the gateway is charging, the insert hits
 * UNIQUE(order_id) ({@link DuplicatePaymentException}) and that payment wins.
 * Not {@code @Transactional}: the (possibly slow) gateway call must not hold a database connection.
 */
@Service
public class ProcessPaymentUseCase {

    private static final Logger log = LoggerFactory.getLogger(ProcessPaymentUseCase.class);

    private final PaymentRepository paymentRepository;
    private final PaymentGateway paymentGateway;
    private final PaymentEventPublisher eventPublisher;
    private final Clock clock;

    public ProcessPaymentUseCase(PaymentRepository paymentRepository, PaymentGateway paymentGateway,
                                 PaymentEventPublisher eventPublisher, Clock clock) {
        this.paymentRepository = paymentRepository;
        this.paymentGateway = paymentGateway;
        this.eventPublisher = eventPublisher;
        this.clock = clock;
    }

    public Result execute(Command command) {
        Optional<Payment> existing = paymentRepository.findByOrderId(command.orderId());
        if (existing.isPresent()) {
            log.info("Order {} already has a {} payment: not charged again", command.orderId(),
                    existing.get().getStatus());
            return alreadyProcessed(existing.get());
        }

        PaymentGateway.ChargeResult charge =
                paymentGateway.charge(command.orderId(), command.amount(), command.method());
        Instant now = clock.instant();
        Payment payment = charge.approved()
                ? Payment.succeeded(command.orderId(), command.userId(), command.amount(), command.method(), now)
                : Payment.failed(command.orderId(), command.userId(), command.amount(), command.method(),
                        charge.declineReason(), now);

        Payment saved;
        try {
            saved = paymentRepository.save(payment);
        } catch (DuplicatePaymentException e) {
            Payment winner = paymentRepository.findByOrderId(command.orderId()).orElseThrow(() -> e);
            log.info("Order {} got a {} payment while charging: that one wins", command.orderId(),
                    winner.getStatus());
            return alreadyProcessed(winner);
        }
        publishOutcome(saved);
        return new Result(PaymentView.from(saved), false);
    }

    private Result alreadyProcessed(Payment payment) {
        publishOutcome(payment);
        return new Result(PaymentView.from(payment), true);
    }

    private void publishOutcome(Payment payment) {
        switch (payment.getStatus()) {
            case SUCCESS -> eventPublisher.publish(PaymentSucceededEvent.of(payment, clock.instant()));
            case FAILED -> eventPublisher.publish(PaymentFailedEvent.of(payment, clock.instant()));
            case REFUNDED, CANCELLED -> log.info("Order {} was cancelled (payment {}): no result to publish",
                    payment.getOrderId(), payment.getStatus());
        }
    }

    /** Payload of OrderCreatedEvent that matters for charging. */
    public record Command(UUID orderId, UUID userId, BigDecimal amount, PaymentMethod method) {

        public Command {
            Objects.requireNonNull(orderId, "orderId");
            Objects.requireNonNull(userId, "userId");
            Objects.requireNonNull(amount, "amount");
            Objects.requireNonNull(method, "method");
        }
    }

    public record Result(PaymentView payment, boolean alreadyProcessed) {
    }
}
