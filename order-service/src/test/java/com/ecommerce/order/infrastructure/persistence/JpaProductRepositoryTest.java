package com.ecommerce.order.infrastructure.persistence;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class JpaProductRepositoryTest {

    @Test
    void parsesCommaSeparatedSizes() {
        assertThat(JpaProductRepository.parseSizes("S,M,L,XL")).containsExactly("S", "M", "L", "XL");
        assertThat(JpaProductRepository.parseSizes(" 40, 41 ,,42 ")).containsExactly("40", "41", "42");
    }

    @Test
    void missingSizesMeanOneSize() {
        assertThat(JpaProductRepository.parseSizes(null)).isEmpty();
        assertThat(JpaProductRepository.parseSizes("  ")).isEmpty();
    }
}
