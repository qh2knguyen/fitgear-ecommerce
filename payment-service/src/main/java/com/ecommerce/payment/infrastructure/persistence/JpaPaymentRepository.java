package com.ecommerce.payment.infrastructure.persistence;

import com.ecommerce.payment.domain.model.Payment;
import com.ecommerce.payment.domain.repository.PaymentRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

/** Adapter: domain {@link PaymentRepository} backed by Spring Data JPA. */
@Repository
@Transactional
public class JpaPaymentRepository implements PaymentRepository {

    private final SpringDataPaymentRepository jpa;

    public JpaPaymentRepository(SpringDataPaymentRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Payment> findByOrderId(UUID orderId) {
        return jpa.findByOrderId(orderId).map(JpaPaymentRepository::toDomain);
    }

    /** New payment: inserted. Existing: only status fields are copied; @Version guards concurrent updates. */
    @Override
    public Payment save(Payment payment) {
        PaymentJpaEntity entity = jpa.findById(payment.getId()).orElseGet(() -> new PaymentJpaEntity(
                payment.getId(), payment.getOrderId(), payment.getUserId(), payment.getAmount(), payment.getMethod(),
                payment.getCreatedAt()));
        entity.updateState(payment.getStatus(), payment.getFailureReason(), payment.getUpdatedAt());
        return toDomain(jpa.save(entity));
    }

    private static Payment toDomain(PaymentJpaEntity e) {
        return Payment.restore(e.getId(), e.getOrderId(), e.getUserId(), e.getAmount(), e.getMethod(),
                e.getStatus(), e.getFailureReason(), e.getCreatedAt(), e.getUpdatedAt());
    }
}
