package com.ecommerce.order.api.dto;

import com.ecommerce.order.application.view.PageView;

import java.util.List;
import java.util.function.Function;

public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {

    public static <V, T> PageResponse<T> from(PageView<V> view, Function<V, T> mapper) {
        return new PageResponse<>(view.content().stream().map(mapper).toList(), view.page(), view.size(),
                view.totalElements(), view.totalPages());
    }
}
