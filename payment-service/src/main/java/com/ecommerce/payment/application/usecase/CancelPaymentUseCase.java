package com.ecommerce.payment.application.usecase;

import com.ecommerce.payment.domain.exception.DuplicatePaymentException;
import com.ecommerce.payment.domain.model.Payment;
import com.ecommerce.payment.domain.model.PaymentMethod;
import com.ecommerce.payment.domain.model.PaymentStatus;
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
 * Saga compensation for order.cancelled (docs/events.md):
 * <ul>
 *   <li>SUCCESS: refund, the payment becomes REFUNDED;</li>
 *   <li>no payment yet: store a CANCELLED payment, so a late order.created is never charged;</li>
 *   <li>FAILED, REFUNDED, CANCELLED: nothing to do (also makes a duplicate event harmless).</li>
 * </ul>
 * If order.created stores its result while the CANCELLED payment is being inserted, UNIQUE(order_id)
 * rejects the insert and the stored result is handled instead (a SUCCESS is refunded).
 */
@Service
public class CancelPaymentUseCase {

    private static final Logger log = LoggerFactory.getLogger(CancelPaymentUseCase.class);

    private final PaymentRepository paymentRepository;
    private final Clock clock;

    public CancelPaymentUseCase(PaymentRepository paymentRepository, Clock clock) {
        this.paymentRepository = paymentRepository;
        this.clock = clock;
    }

    public Outcome execute(Command command) {
        Optional<Payment> existing = paymentRepository.findByOrderId(command.orderId());
        if (existing.isEmpty()) {
            try {
                paymentRepository.save(Payment.cancelledBeforeCharge(command.orderId(), command.userId(),
                        command.amount(), command.method(), clock.instant()));
                log.info("Order {} cancelled before payment: recorded as CANCELLED, will not be charged",
                        command.orderId());
                return Outcome.CANCELLED_BEFORE_CHARGE;
            } catch (DuplicatePaymentException e) {
                existing = Optional.of(paymentRepository.findByOrderId(command.orderId()).orElseThrow(() -> e));
            }
        }

        Payment payment = existing.get();
        if (payment.getStatus() != PaymentStatus.SUCCESS) {
            log.info("Order {} cancelled, payment is {}: nothing to refund", command.orderId(), payment.getStatus());
            return Outcome.NOTHING_TO_DO;
        }
        Instant now = clock.instant();
        payment.refund(now);
        paymentRepository.save(payment);
        log.info("Order {} cancelled: payment {} SUCCESS -> REFUNDED ({})", command.orderId(), payment.getId(),
                payment.getAmount());
        return Outcome.REFUNDED;
    }

    /** Payload of OrderCancelledEvent that matters for compensation. */
    public record Command(UUID orderId, UUID userId, BigDecimal amount, PaymentMethod method) {

        public Command {
            Objects.requireNonNull(orderId, "orderId");
            Objects.requireNonNull(userId, "userId");
            Objects.requireNonNull(amount, "amount");
            Objects.requireNonNull(method, "method");
        }
    }

    public enum Outcome {
        REFUNDED,
        CANCELLED_BEFORE_CHARGE,
        NOTHING_TO_DO
    }
}
