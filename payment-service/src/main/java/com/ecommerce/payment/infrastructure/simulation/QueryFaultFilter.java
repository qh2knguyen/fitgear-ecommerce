package com.ecommerce.payment.infrastructure.simulation;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;

/**
 * Applies the simulated fault to {@code GET /payments/order/{orderId}}, the call Order makes through
 * circuit breaker paymentService. Registered after Spring Security (PaymentFaultConfig), so a request
 * without a valid token still gets 401, not the fault.
 */
public class QueryFaultFilter extends OncePerRequestFilter {

    static final String PATH_PREFIX = "/payments/order/";

    private final QueryFaultSimulator simulator;

    public QueryFaultFilter(QueryFaultSimulator simulator) {
        this.simulator = simulator;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !"GET".equals(request.getMethod()) || !request.getRequestURI().startsWith(PATH_PREFIX);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        QueryFaultSimulator.Fault fault = simulator.current();
        switch (fault.mode()) {
            case ERROR -> {
                response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.getWriter().write("{\"code\":\"SIMULATED_FAULT\",\"message\":\"Simulated Payment error\","
                        + "\"timestamp\":\"" + Instant.now() + "\"}");
                return;
            }
            case SLOW -> sleep(fault.delayMs());
            case NONE -> { }
        }
        chain.doFilter(request, response);
    }

    private static void sleep(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
