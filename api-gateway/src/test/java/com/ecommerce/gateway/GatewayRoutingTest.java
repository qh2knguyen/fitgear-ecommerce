package com.ecommerce.gateway;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.gateway.route.Route;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.reactive.server.WebTestClient;

import java.net.URI;
import java.util.Map;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Gateway config without the services: the routes exist, /auth/validate is blocked and
 * CORS preflight is answered by the gateway itself.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {
        "IDENTITY_SERVICE_URL=http://identity.test:8081",
        "ORDER_SERVICE_URL=http://order.test:8082",
        "PAYMENT_SERVICE_URL=http://payment.test:8083",
        "CORS_ALLOWED_ORIGINS=http://localhost:5173"
})
class GatewayRoutingTest {

    private static final String FRONTEND = "http://localhost:5173";

    @Autowired
    private WebTestClient client;

    @Autowired
    private RouteLocator routeLocator;

    @Test
    void routesPointToTheConfiguredServices() {
        Map<String, URI> routes = routeLocator.getRoutes()
                .collect(Collectors.toMap(Route::getId, Route::getUri))
                .block();

        assertThat(routes).containsEntry("identity", URI.create("http://identity.test:8081"))
                .containsEntry("order", URI.create("http://order.test:8082"))
                .containsEntry("payment", URI.create("http://payment.test:8083"))
                .containsKey("block-auth-validate");
    }

    @Test
    void authValidateIsNotExposed() {
        client.get().uri("/auth/validate")
                .header(HttpHeaders.AUTHORIZATION, "Bearer any")
                .exchange()
                .expectStatus().isNotFound();

        client.get().uri("/auth/validate/")
                .exchange()
                .expectStatus().isNotFound();
    }

    @Test
    void preflightFromFrontendIsAllowed() {
        client.options().uri("/orders")
                .header(HttpHeaders.ORIGIN, FRONTEND)
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, HttpMethod.POST.name())
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization, content-type")
                .exchange()
                .expectStatus().isOk()
                .expectHeader().valueEquals(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, FRONTEND)
                .expectHeader().value(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS, v -> assertThat(v).contains("POST"))
                .expectHeader().value(HttpHeaders.ACCESS_CONTROL_ALLOW_HEADERS,
                        v -> assertThat(v.toLowerCase()).contains("authorization", "content-type"));
    }

    @Test
    void preflightFromOtherOriginIsRejected() {
        client.options().uri("/orders")
                .header(HttpHeaders.ORIGIN, "http://evil.test")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, HttpMethod.POST.name())
                .exchange()
                .expectStatus().isForbidden()
                .expectHeader().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN);
    }
}
