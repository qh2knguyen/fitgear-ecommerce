package com.ecommerce.payment.infrastructure.simulation;

import org.junit.jupiter.api.Test;
import org.springframework.boot.actuate.endpoint.SecurityContext;
import org.springframework.boot.actuate.endpoint.web.WebEndpointResponse;

import java.security.Principal;
import java.time.Clock;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class QueryFaultEndpointTest {

    private final QueryFaultSimulator simulator =
            new QueryFaultSimulator(new QueryFaultProperties(null, null), Clock.systemUTC());
    private final QueryFaultEndpoint endpoint = new QueryFaultEndpoint(simulator);

    private static SecurityContext withRoles(String... roles) {
        return new SecurityContext() {
            @Override
            public Principal getPrincipal() {
                return () -> "user";
            }

            @Override
            public boolean isUserInRole(String role) {
                return Set.of(roles).contains(role);
            }
        };
    }

    @Test
    void adminSwitchesTheFault() {
        WebEndpointResponse<Map<String, Object>> response =
                endpoint.change(QueryFaultMode.SLOW, 15, 4000L, withRoles("ADMIN"));

        assertThat(response.getStatus()).isEqualTo(200);
        assertThat(response.getBody()).containsEntry("mode", "SLOW").containsEntry("delayMs", 4000L);
        assertThat(response.getBody().get("activeUntil")).isNotNull();
        assertThat(endpoint.current()).containsEntry("mode", "SLOW");
    }

    @Test
    void customerIsForbidden() {
        WebEndpointResponse<Map<String, Object>> response =
                endpoint.change(QueryFaultMode.ERROR, null, null, withRoles("CUSTOMER"));

        assertThat(response.getStatus()).isEqualTo(403);
        assertThat(simulator.current().mode()).isEqualTo(QueryFaultMode.NONE);
    }

    @Test
    void rejectsOutOfRangeValues() {
        assertThat(endpoint.change(QueryFaultMode.ERROR, 0, null, withRoles("ADMIN")).getStatus()).isEqualTo(400);
        assertThat(endpoint.change(QueryFaultMode.SLOW, null, 60_001L, withRoles("ADMIN")).getStatus()).isEqualTo(400);
        assertThat(simulator.current().mode()).isEqualTo(QueryFaultMode.NONE);
    }
}
