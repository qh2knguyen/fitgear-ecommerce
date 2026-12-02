package com.ecommerce.order.application.view;

import com.ecommerce.order.domain.repository.PageResult;

import java.util.List;

public record PageView<T>(List<T> content, int page, int size, long totalElements, int totalPages) {

    public static <T> PageView<T> from(PageResult<T> result) {
        return new PageView<>(result.content(), result.page(), result.size(), result.totalElements(),
                result.totalPages());
    }
}
