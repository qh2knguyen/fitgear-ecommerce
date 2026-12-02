package com.ecommerce.payment.application.usecase;

import com.ecommerce.payment.application.port.PaymentGateway;
import com.ecommerce.payment.domain.model.Payment;
import com.ecommerce.payment.domain.model.PaymentMethod;
import com.ecommerce.payment.domain.repository.PaymentRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

/**
 * Charges an order once and records SUCCESS or FAILED. Triggered by OrderCreatedEvent from M3 (Kafka
 * consumer); the consumer then publishes payment.succeeded / payment.failed from the result.
 * <p>
 * Idempotent by orderId: an order that already has a payment is not charged again, the existing result
 * is returned with {@code alreadyProcessed = true} (Kafka delivers at least once).
 * Not {@code @Transactional}: the (possibly slow) gateway call must not hold a database connection.
 */
@Service
public class ProcessPaymentUseCase {

    private final PaymentRepository paymentRepository;
    private final PaymentGateway paymentGateway;
    private final Clock clock;

    public ProcessPaymentUseCase(PaymentRepository paymentRepository, PaymentGateway paymentGateway, Clock clock) {
        this.paymentRepository = paymentRepository;
        this.paymentGateway = paymentGateway;
        this.clock = clock;
    }

    public Result execute(Command command) {
        Optional<Payment> existing = paymentRepository.findByOrderId(command.orderId());
        if (existing.isPresent()) {
            return new Result(PaymentView.from(existing.get()), true);
        }

        PaymentGateway.ChargeResult charge =
                paymentGateway.charge(command.orderId(), command.amount(), command.method());
        Instant now = clock.instant();
        Payment payment = charge.approved()
                ? Payment.succeeded(command.orderId(), command.userId(), command.amount(), command.method(), now)
                : Payment.failed(command.orderId(), command.userId(), command.amount(), command.method(),
                        charge.declineReason(), now);
        return new Result(PaymentView.from(paymentRepository.save(payment)), false);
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
