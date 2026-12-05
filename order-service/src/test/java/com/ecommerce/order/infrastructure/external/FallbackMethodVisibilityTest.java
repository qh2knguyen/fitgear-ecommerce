package com.ecommerce.order.infrastructure.external;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Guard for a production failure (M4 JMeter run): Resilience4j could not invoke a {@code private} fallback
 * method and the call ended in HTTP 500 with {@code IllegalAccessException}. Every fallback named in a
 * {@code @CircuitBreaker} must therefore be public. The unit tests of the adapters do not reproduce that
 * failure, so this test checks the requirement itself.
 */
class FallbackMethodVisibilityTest {

    @Test
    void everyFallbackOfACircuitBreakerIsPublic() {
        List<Class<?>> adapters = List.of(PaymentServiceAdapter.class, IdentityServiceAdapter.class);

        for (Class<?> adapter : adapters) {
            Method[] annotated = Arrays.stream(adapter.getDeclaredMethods())
                    .filter(m -> m.isAnnotationPresent(CircuitBreaker.class))
                    .toArray(Method[]::new);
            assertThat(annotated).as("@CircuitBreaker methods of %s", adapter.getSimpleName()).isNotEmpty();

            for (Method guarded : annotated) {
                String fallbackName = guarded.getAnnotation(CircuitBreaker.class).fallbackMethod();
                List<Method> fallbacks = Arrays.stream(adapter.getDeclaredMethods())
                        .filter(m -> m.getName().equals(fallbackName))
                        .toList();
                assertThat(fallbacks).as("fallback %s of %s", fallbackName, adapter.getSimpleName()).isNotEmpty();
                for (Method fallback : fallbacks) {
                    assertThat(Modifier.isPublic(fallback.getModifiers()))
                            .as("fallback %s.%s must be public", adapter.getSimpleName(), fallbackName)
                            .isTrue();
                }
            }
        }
    }
}
