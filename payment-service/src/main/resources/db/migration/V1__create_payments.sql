-- One payment per order: UNIQUE(order_id) is what makes processing idempotent by orderId.
CREATE TABLE payments (
    id             UUID           PRIMARY KEY,
    order_id       UUID           NOT NULL,
    user_id        UUID           NOT NULL,
    amount         NUMERIC(15, 0) NOT NULL,
    method         VARCHAR(20)    NOT NULL,
    status         VARCHAR(20)    NOT NULL,
    failure_reason VARCHAR(500),
    created_at     TIMESTAMPTZ    NOT NULL,
    updated_at     TIMESTAMPTZ    NOT NULL,
    version        BIGINT         NOT NULL DEFAULT 0,
    CONSTRAINT uk_payments_order_id UNIQUE (order_id),
    CONSTRAINT ck_payments_amount CHECK (amount >= 0),
    CONSTRAINT ck_payments_method CHECK (method IN ('CREDIT_CARD', 'E_WALLET', 'BANK_TRANSFER')),
    CONSTRAINT ck_payments_status CHECK (status IN ('SUCCESS', 'FAILED', 'REFUNDED', 'CANCELLED'))
);
