package com.ecommerce.order.domain.model;

import com.ecommerce.order.domain.exception.InvalidOrderException;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ProductTest {

    private final Product shirt = new Product(UUID.randomUUID(), "Áo thun tập gym", null, new BigDecimal("250000"),
            null, ProductCategory.APPAREL, List.of("S", "M", "L", "XL"));
    private final Product mat = new Product(UUID.randomUUID(), "Thảm tập yoga", null, new BigDecimal("390000"),
            null, ProductCategory.EQUIPMENT, null);

    @Test
    void sizedProductAcceptsKnownSizeIgnoringCaseAndSpaces() {
        assertThat(shirt.hasSizes()).isTrue();
        assertThat(shirt.resolveSize("M")).isEqualTo("M");
        assertThat(shirt.resolveSize(" xl ")).isEqualTo("XL");
    }

    @Test
    void sizedProductNeedsASize() {
        assertThatThrownBy(() -> shirt.resolveSize(null))
                .isInstanceOf(InvalidOrderException.class).hasMessageContaining("needs a size");
        assertThatThrownBy(() -> shirt.resolveSize("  "))
                .isInstanceOf(InvalidOrderException.class).hasMessageContaining("needs a size");
    }

    @Test
    void sizedProductRejectsUnknownSize() {
        assertThatThrownBy(() -> shirt.resolveSize("XXL"))
                .isInstanceOf(InvalidOrderException.class).hasMessageContaining("not available");
    }

    @Test
    void oneSizeProductTakesNoSize() {
        assertThat(mat.hasSizes()).isFalse();
        assertThat(mat.sizes()).isEmpty();
        assertThat(mat.resolveSize(null)).isNull();
        assertThat(mat.resolveSize("")).isNull();
        assertThatThrownBy(() -> mat.resolveSize("M"))
                .isInstanceOf(InvalidOrderException.class).hasMessageContaining("has no sizes");
    }

    @Test
    void sizesCannotBeChangedFromOutside() {
        assertThatThrownBy(() -> shirt.sizes().add("XXL")).isInstanceOf(UnsupportedOperationException.class);
    }
}
