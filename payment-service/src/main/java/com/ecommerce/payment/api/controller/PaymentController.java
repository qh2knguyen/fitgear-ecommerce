package com.ecommerce.payment.api.controller;

import com.ecommerce.common.security.AuthenticatedUser;
import com.ecommerce.payment.api.dto.PaymentResponse;
import com.ecommerce.payment.application.usecase.GetPaymentByOrderUseCase;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/payments")
@Tag(name = "Payments")
public class PaymentController {

    private final GetPaymentByOrderUseCase getPaymentByOrder;

    public PaymentController(GetPaymentByOrderUseCase getPaymentByOrder) {
        this.getPaymentByOrder = getPaymentByOrder;
    }

    @GetMapping("/order/{orderId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Payment of an order (called by Order with the customer's JWT; owner, ADMIN)")
    public PaymentResponse byOrder(@PathVariable UUID orderId, @AuthenticationPrincipal AuthenticatedUser caller) {
        return PaymentResponse.from(getPaymentByOrder.execute(orderId, caller.userId(), caller.isAdmin()));
    }
}
