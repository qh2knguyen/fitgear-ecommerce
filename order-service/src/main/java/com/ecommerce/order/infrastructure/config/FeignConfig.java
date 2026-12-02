package com.ecommerce.order.infrastructure.config;

import com.ecommerce.order.infrastructure.external.IdentityClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Configuration;

/**
 * Turns on the Feign clients of infrastructure.external. Kept off the main application class so that
 * {@code @WebMvcTest} slices do not try to create them. Timeouts: spring.cloud.openfeign.client.config.
 */
@Configuration
@EnableFeignClients(basePackageClasses = IdentityClient.class)
public class FeignConfig {
}
