package com.ecommerce.payment.api.controller;

import com.ecommerce.common.security.CommonSecurityAutoConfiguration;
import com.ecommerce.common.security.JwtService;
import com.ecommerce.common.security.Roles;
import com.ecommerce.payment.application.usecase.GetPaymentByOrderUseCase;
import com.ecommerce.payment.application.usecase.PaymentView;
import com.ecommerce.payment.domain.exception.PaymentAccessDeniedException;
import com.ecommerce.payment.domain.exception.PaymentNotFoundException;
import com.ecommerce.payment.domain.model.PaymentMethod;
import com.ecommerce.payment.domain.model.PaymentStatus;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = PaymentController.class)
@ImportAutoConfiguration(CommonSecurityAutoConfiguration.class)
@TestPropertySource(properties = {
        // 48 zero bytes, Base64: test-only secret
        "app.security.jwt.secret=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
})
class PaymentWebTest {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private GetPaymentByOrderUseCase getPaymentByOrder;

    private final UUID userId = UUID.randomUUID();
    private final UUID orderId = UUID.randomUUID();

    private String bearer(String role) {
        return "Bearer " + jwtService.generateToken(userId, "alice@example.com", List.of(role));
    }

    @Test
    void noTokenGives401() throws Exception {
        mvc.perform(get("/payments/order/" + orderId))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void ownerGetsPayment() throws Exception {
        Instant at = Instant.parse("2026-12-04T09:00:02Z");
        when(getPaymentByOrder.execute(orderId, userId, false)).thenReturn(new PaymentView(UUID.randomUUID(),
                orderId, userId, new BigDecimal("2580000"), PaymentMethod.CREDIT_CARD, PaymentStatus.SUCCESS, null,
                at, at));

        mvc.perform(get("/payments/order/" + orderId).header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderId").value(orderId.toString()))
                .andExpect(jsonPath("$.status").value("SUCCESS"))
                .andExpect(jsonPath("$.amount").value(2580000))
                .andExpect(jsonPath("$.userId").doesNotExist());
    }

    @Test
    void notProcessedGives404() throws Exception {
        when(getPaymentByOrder.execute(orderId, userId, true)).thenThrow(new PaymentNotFoundException(orderId));

        mvc.perform(get("/payments/order/" + orderId).header("Authorization", bearer(Roles.ADMIN)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PAYMENT_NOT_FOUND"));
    }

    @Test
    void someoneElsesPaymentGives403() throws Exception {
        when(getPaymentByOrder.execute(orderId, userId, false)).thenThrow(new PaymentAccessDeniedException(orderId));

        mvc.perform(get("/payments/order/" + orderId).header("Authorization", bearer(Roles.CUSTOMER)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }
}
