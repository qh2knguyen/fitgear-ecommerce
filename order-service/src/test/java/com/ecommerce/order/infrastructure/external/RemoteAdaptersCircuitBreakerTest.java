package com.ecommerce.order.infrastructure.external;

import com.ecommerce.order.application.exception.IdentityUnavailableException;
import com.ecommerce.order.application.exception.UserNotVerifiedException;
import com.ecommerce.order.application.port.PaymentLookup;
import com.ecommerce.order.application.port.PaymentQueryPort;
import com.ecommerce.order.application.port.UserVerifier;
import feign.FeignException;
import feign.Request;
import feign.Response;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import io.github.resilience4j.springboot3.circuitbreaker.autoconfigure.CircuitBreakerAutoConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.autoconfigure.aop.AopAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/**
 * The adapters with the real Resilience4j aspect (Feign clients mocked): fallbacks map failures as
 * documented, 404 / 401 are not breaker failures, and an OPEN breaker short-circuits the call.
 */
@SpringBootTest(classes = {IdentityServiceAdapter.class, PaymentServiceAdapter.class}, properties = {
        "resilience4j.circuitbreaker.configs.default.sliding-window-size=4",
        "resilience4j.circuitbreaker.configs.default.minimum-number-of-calls=4",
        "resilience4j.circuitbreaker.configs.default.failure-rate-threshold=50",
        "resilience4j.circuitbreaker.configs.default.wait-duration-in-open-state=1m",
        "resilience4j.circuitbreaker.instances.identityService.base-config=default",
        "resilience4j.circuitbreaker.instances.identityService.ignore-exceptions="
                + "com.ecommerce.order.application.exception.UserNotVerifiedException",
        "resilience4j.circuitbreaker.instances.paymentService.base-config=default"
})
@ImportAutoConfiguration({AopAutoConfiguration.class, CircuitBreakerAutoConfiguration.class})
class RemoteAdaptersCircuitBreakerTest {

    @MockitoBean
    private IdentityClient identityClient;
    @MockitoBean
    private PaymentClient paymentClient;

    @Autowired
    private UserVerifier userVerifier;
    @Autowired
    private PaymentQueryPort paymentQuery;
    @Autowired
    private CircuitBreakerRegistry registry;

    private final UUID userId = UUID.randomUUID();
    private final UUID orderId = UUID.randomUUID();

    @BeforeEach
    void resetBreakers() {
        registry.getAllCircuitBreakers().forEach(CircuitBreaker::reset);
    }

    private static FeignException httpError(int status) {
        Request request = Request.create(Request.HttpMethod.GET, "http://test/x", Map.of(), null,
                StandardCharsets.UTF_8, null);
        Response response = Response.builder().status(status).reason("x").request(request).headers(Map.of()).build();
        return FeignException.errorStatus("Client#call()", response);
    }

    @Test
    void identityConfirmsUser() {
        when(identityClient.validate())
                .thenReturn(new IdentityClient.ValidateTokenResponse(true, userId, "a@b.c", List.of("ROLE_CUSTOMER")));

        userVerifier.verify(userId);
    }

    @Test
    void identityRejectionIsNotAnOutage() {
        when(identityClient.validate()).thenThrow(httpError(401));

        for (int i = 0; i < 6; i++) {
            assertThatThrownBy(() -> userVerifier.verify(userId)).isInstanceOf(UserNotVerifiedException.class);
        }
        assertThat(registry.circuitBreaker("identityService").getState()).isEqualTo(CircuitBreaker.State.CLOSED);
    }

    @Test
    void tokenOfAnotherUserIsRejected() {
        when(identityClient.validate()).thenReturn(
                new IdentityClient.ValidateTokenResponse(true, UUID.randomUUID(), "x@y.z", List.of()));

        assertThatThrownBy(() -> userVerifier.verify(userId)).isInstanceOf(UserNotVerifiedException.class);
    }

    @Test
    void identityErrorsBecome503AndOpenTheBreaker() {
        when(identityClient.validate()).thenThrow(httpError(500));

        for (int i = 0; i < 4; i++) {
            assertThatThrownBy(() -> userVerifier.verify(userId)).isInstanceOf(IdentityUnavailableException.class);
        }
        assertThat(registry.circuitBreaker("identityService").getState()).isEqualTo(CircuitBreaker.State.OPEN);
    }

    @Test
    void paymentFoundIsMapped() {
        UUID paymentId = UUID.randomUUID();
        Instant at = Instant.parse("2026-12-04T09:00:02Z");
        when(paymentClient.getByOrderId(orderId)).thenReturn(new PaymentClient.PaymentResponse(paymentId, orderId,
                new BigDecimal("2580000"), "CREDIT_CARD", "SUCCESS", null, at, at));

        PaymentLookup lookup = paymentQuery.findByOrderId(orderId);

        assertThat(lookup).isInstanceOfSatisfying(PaymentLookup.Found.class, found -> {
            assertThat(found.payment().paymentId()).isEqualTo(paymentId);
            assertThat(found.payment().status()).isEqualTo("SUCCESS");
            assertThat(found.payment().processedAt()).isEqualTo(at);
        });
    }

    @Test
    void payment404MeansNotProcessedYetAndIsNotAFailure() {
        when(paymentClient.getByOrderId(any())).thenThrow(httpError(404));

        for (int i = 0; i < 6; i++) {
            assertThat(paymentQuery.findByOrderId(orderId)).isInstanceOf(PaymentLookup.NotYetProcessed.class);
        }
        assertThat(registry.circuitBreaker("paymentService").getState()).isEqualTo(CircuitBreaker.State.CLOSED);
    }

    @Test
    void paymentErrorsFallBackThenOpenBreakerSkipsTheCall() {
        when(paymentClient.getByOrderId(any())).thenThrow(httpError(500));

        for (int i = 0; i < 4; i++) {
            assertThat(paymentQuery.findByOrderId(orderId)).isInstanceOf(PaymentLookup.Unavailable.class);
        }
        assertThat(registry.circuitBreaker("paymentService").getState()).isEqualTo(CircuitBreaker.State.OPEN);

        clearInvocations(paymentClient);
        assertThat(paymentQuery.findByOrderId(orderId)).isEqualTo(
                new PaymentLookup.Unavailable(PaymentServiceAdapter.UNAVAILABLE_MESSAGE));
        verifyNoInteractions(paymentClient);
    }
}
