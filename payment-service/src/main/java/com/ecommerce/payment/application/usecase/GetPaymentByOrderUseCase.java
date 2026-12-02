package com.ecommerce.payment.application.usecase;

import com.ecommerce.payment.domain.exception.PaymentAccessDeniedException;
import com.ecommerce.payment.domain.exception.PaymentNotFoundException;
import com.ecommerce.payment.domain.model.Payment;
import com.ecommerce.payment.domain.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * GET /payments/order/{orderId}. Called by Order over Feign with the customer's JWT forwarded, or by an
 * admin: the customer only gets the payment of their own order.
 */
@Service
public class GetPaymentByOrderUseCase {

    private final PaymentRepository paymentRepository;

    public GetPaymentByOrderUseCase(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    /**
     * @throws PaymentNotFoundException     the order has not been processed yet
     * @throws PaymentAccessDeniedException the payment belongs to another customer
     */
    @Transactional(readOnly = true)
    public PaymentView execute(UUID orderId, UUID requesterId, boolean admin) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new PaymentNotFoundException(orderId));
        if (!payment.isVisibleTo(requesterId, admin)) {
            throw new PaymentAccessDeniedException(orderId);
        }
        return PaymentView.from(payment);
    }
}
