package com.ecommerce.payment.infrastructure.config;

import com.ecommerce.payment.infrastructure.simulation.QueryFaultEndpoint;
import com.ecommerce.payment.infrastructure.simulation.QueryFaultFilter;
import com.ecommerce.payment.infrastructure.simulation.QueryFaultProperties;
import com.ecommerce.payment.infrastructure.simulation.QueryFaultSimulator;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;

import java.time.Clock;

/**
 * Fault simulation for the circuit breaker demo (M4). The filter is registered here instead of being a
 * {@code @Component}, so {@code @WebMvcTest} slices do not pick it up.
 */
@Configuration
@EnableConfigurationProperties(QueryFaultProperties.class)
public class PaymentFaultConfig {

    @Bean
    QueryFaultSimulator queryFaultSimulator(QueryFaultProperties properties, Clock clock) {
        return new QueryFaultSimulator(properties, clock);
    }

    /** Lowest precedence: runs after the Spring Security filter chain. */
    @Bean
    FilterRegistrationBean<QueryFaultFilter> queryFaultFilter(QueryFaultSimulator simulator) {
        FilterRegistrationBean<QueryFaultFilter> registration = new FilterRegistrationBean<>(new QueryFaultFilter(simulator));
        registration.addUrlPatterns("/payments/order/*");
        registration.setOrder(Ordered.LOWEST_PRECEDENCE);
        return registration;
    }

    @Bean
    QueryFaultEndpoint queryFaultEndpoint(QueryFaultSimulator simulator) {
        return new QueryFaultEndpoint(simulator);
    }
}
