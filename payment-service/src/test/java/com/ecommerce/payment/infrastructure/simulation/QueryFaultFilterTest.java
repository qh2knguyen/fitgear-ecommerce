package com.ecommerce.payment.infrastructure.simulation;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.time.Clock;

import static org.assertj.core.api.Assertions.assertThat;

class QueryFaultFilterTest {

    private static final String PAYMENT_OF_ORDER = "/payments/order/7d9e0000-0000-4000-8000-000000000001";

    private static MockHttpServletResponse run(QueryFaultMode mode, long delayMs, String method, String uri,
                                               MockFilterChain chain) throws Exception {
        QueryFaultSimulator simulator =
                new QueryFaultSimulator(new QueryFaultProperties(mode, delayMs), Clock.systemUTC());
        MockHttpServletRequest request = new MockHttpServletRequest(method, uri);
        MockHttpServletResponse response = new MockHttpServletResponse();
        new QueryFaultFilter(simulator).doFilter(request, response, chain);
        return response;
    }

    @Test
    void noneLetsTheRequestThrough() throws Exception {
        MockFilterChain chain = new MockFilterChain();
        MockHttpServletResponse response = run(QueryFaultMode.NONE, 0, "GET", PAYMENT_OF_ORDER, chain);

        assertThat(chain.getRequest()).isNotNull();
        assertThat(response.getStatus()).isEqualTo(200);
    }

    @Test
    void errorAnswers500WithoutCallingTheController() throws Exception {
        MockFilterChain chain = new MockFilterChain();
        MockHttpServletResponse response = run(QueryFaultMode.ERROR, 0, "GET", PAYMENT_OF_ORDER, chain);

        assertThat(chain.getRequest()).isNull();
        assertThat(response.getStatus()).isEqualTo(500);
        assertThat(response.getContentAsString()).contains("\"code\":\"SIMULATED_FAULT\"");
    }

    @Test
    void slowWaitsThenAnswersNormally() throws Exception {
        MockFilterChain chain = new MockFilterChain();
        long start = System.nanoTime();
        run(QueryFaultMode.SLOW, 200, "GET", PAYMENT_OF_ORDER, chain);

        assertThat((System.nanoTime() - start) / 1_000_000).isGreaterThanOrEqualTo(200);
        assertThat(chain.getRequest()).isNotNull();
    }

    @Test
    void otherRequestsAreNotAffected() throws Exception {
        MockFilterChain post = new MockFilterChain();
        assertThat(run(QueryFaultMode.ERROR, 0, "POST", PAYMENT_OF_ORDER, post).getStatus()).isEqualTo(200);
        assertThat(post.getRequest()).isNotNull();

        MockFilterChain health = new MockFilterChain();
        assertThat(run(QueryFaultMode.ERROR, 0, "GET", "/actuator/health", health).getStatus()).isEqualTo(200);
        assertThat(health.getRequest()).isNotNull();
    }
}
