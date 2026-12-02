-- Money is VND: whole numbers, NUMERIC(15, 0).

CREATE TABLE products (
    id          UUID          PRIMARY KEY,
    name        VARCHAR(150)  NOT NULL,
    description VARCHAR(500),
    price       NUMERIC(15, 0) NOT NULL,
    image_url   VARCHAR(255),
    CONSTRAINT ck_products_price CHECK (price >= 0)
);

CREATE TABLE orders (
    id             UUID           PRIMARY KEY,
    user_id        UUID           NOT NULL,
    status         VARCHAR(20)    NOT NULL,
    payment_method VARCHAR(20)    NOT NULL,
    total_amount   NUMERIC(15, 0) NOT NULL,
    failure_reason VARCHAR(500),
    cancel_reason  VARCHAR(500),
    created_at     TIMESTAMPTZ    NOT NULL,
    updated_at     TIMESTAMPTZ    NOT NULL,
    version        BIGINT         NOT NULL DEFAULT 0,
    CONSTRAINT ck_orders_status CHECK (status IN ('PENDING', 'PAID', 'FAILED', 'CANCELLED')),
    CONSTRAINT ck_orders_payment_method CHECK (payment_method IN ('CREDIT_CARD', 'E_WALLET', 'BANK_TRANSFER')),
    CONSTRAINT ck_orders_total_amount CHECK (total_amount >= 0)
);

-- GET /orders (own orders, newest first) and GET /admin/orders.
CREATE INDEX ix_orders_user_created ON orders (user_id, created_at DESC);
CREATE INDEX ix_orders_created ON orders (created_at DESC);

CREATE TABLE order_items (
    order_id     UUID           NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    line_no      INTEGER        NOT NULL,
    product_id   UUID           NOT NULL,
    product_name VARCHAR(150)   NOT NULL,
    unit_price   NUMERIC(15, 0) NOT NULL,
    quantity     INTEGER        NOT NULL,
    PRIMARY KEY (order_id, line_no),
    CONSTRAINT ck_order_items_quantity CHECK (quantity BETWEEN 1 AND 99),
    CONSTRAINT ck_order_items_unit_price CHECK (unit_price >= 0)
);
