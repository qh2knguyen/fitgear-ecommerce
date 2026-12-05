package com.ecommerce.payment.infrastructure.simulation;

import org.springframework.boot.actuate.endpoint.SecurityContext;
import org.springframework.boot.actuate.endpoint.annotation.Endpoint;
import org.springframework.boot.actuate.endpoint.annotation.ReadOperation;
import org.springframework.boot.actuate.endpoint.annotation.WriteOperation;
import org.springframework.boot.actuate.endpoint.web.WebEndpointResponse;
import org.springframework.lang.Nullable;

import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * {@code /actuator/paymentfault}: switch the simulated fault while Payment runs (docs/circuit-breaker.md).
 * <ul>
 *   <li>GET: the current fault (any valid JWT).</li>
 *   <li>POST {@code {"mode":"SLOW|ERROR|NONE","durationSeconds":15,"delayMs":5000}}: ADMIN only;
 *       durationSeconds and delayMs are optional.</li>
 * </ul>
 * An operations switch, not a business API, so it lives in actuator rather than in a controller.
 */
@Endpoint(id = "paymentfault")
public class QueryFaultEndpoint {

    static final int MAX_DURATION_SECONDS = 600;
    static final long MAX_DELAY_MS = 60_000;
    private static final int STATUS_FORBIDDEN = 403;

    private final QueryFaultSimulator simulator;

    public QueryFaultEndpoint(QueryFaultSimulator simulator) {
        this.simulator = simulator;
    }

    @ReadOperation
    public Map<String, Object> current() {
        return view(simulator.current());
    }

    @WriteOperation
    public WebEndpointResponse<Map<String, Object>> change(QueryFaultMode mode, @Nullable Integer durationSeconds,
                                                          @Nullable Long delayMs, SecurityContext security) {
        if (!security.isUserInRole("ADMIN")) {
            return error(STATUS_FORBIDDEN, "FORBIDDEN", "Only ADMIN can change the fault");
        }
        if (durationSeconds != null && (durationSeconds < 1 || durationSeconds > MAX_DURATION_SECONDS)) {
            return error(WebEndpointResponse.STATUS_BAD_REQUEST, "VALIDATION_FAILED",
                    "durationSeconds must be between 1 and " + MAX_DURATION_SECONDS);
        }
        if (delayMs != null && (delayMs < 0 || delayMs > MAX_DELAY_MS)) {
            return error(WebEndpointResponse.STATUS_BAD_REQUEST, "VALIDATION_FAILED",
                    "delayMs must be between 0 and " + MAX_DELAY_MS);
        }
        Duration duration = durationSeconds == null ? null : Duration.ofSeconds(durationSeconds);
        return new WebEndpointResponse<>(view(simulator.activate(mode, delayMs, duration)));
    }

    private static Map<String, Object> view(QueryFaultSimulator.Fault fault) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("mode", fault.mode().name());
        body.put("delayMs", fault.delayMs());
        body.put("activeUntil", fault.until() == null ? null : fault.until().toString());
        return body;
    }

    private static WebEndpointResponse<Map<String, Object>> error(int status, String code, String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("code", code);
        body.put("message", message);
        return new WebEndpointResponse<>(body, status);
    }
}
