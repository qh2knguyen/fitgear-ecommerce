# Kiến trúc hệ thống

> Sơ đồ viết bằng Mermaid: xem được trực tiếp trên GitHub, hoặc trong VS Code với extension "Markdown Preview Mermaid Support".

## 1. Sơ đồ tổng thể

```mermaid
flowchart LR
    user([Người dùng<br/>trình duyệt])

    subgraph FE[Frontend]
        spa[React SPA<br/>Nginx :3000]
    end

    gw[API Gateway<br/>Spring Cloud Gateway :8080<br/>CORS]

    subgraph SVC[Microservices]
        id[Identity Service :8081<br/>register / login / JWT]
        ord[Order Service :8082<br/>products, orders<br/>CQRS nhẹ]
        pay[Payment Service :8083<br/>xử lý thanh toán giả lập]
    end

    subgraph DATA[PostgreSQL :5432 - 1 container]
        iddb[(identity_db)]
        orddb[(order_db)]
        paydb[(payment_db)]
    end

    kafka{{Kafka KRaft :9092}}
    kui[Kafka UI :8090]

    user --> spa
    spa -- "REST + JWT" --> gw
    gw --> id
    gw --> ord
    gw --> pay

    ord -- "Feign + CB identityService<br/>GET /auth/validate" --> id
    ord -- "Feign + CB paymentService<br/>GET /payments/order/{id}" --> pay

    ord -- "order.created<br/>order.cancelled" --> kafka
    kafka -- "order.created<br/>order.cancelled" --> pay
    pay -- "payment.succeeded<br/>payment.failed" --> kafka
    kafka -- "payment.succeeded<br/>payment.failed" --> ord

    id --- iddb
    ord --- orddb
    pay --- paydb
    kui -.-> kafka
```

- Gọi **đồng bộ** (OpenFeign, bọc Resilience4j Circuit Breaker): Order → Identity, Order → Payment.
- Gọi **bất đồng bộ** (Kafka, Saga choreography): Order ⇄ Payment.
- Mỗi service một database riêng (database-per-service), dùng chung 1 container Postgres để tiết kiệm RAM.
- Mọi service xác thực JWT bằng cùng một `JWT_SECRET` (biến môi trường) qua `common-security`.

## 2. Port

| Thành phần | Port host | Ghi chú |
| --- | --- | --- |
| Frontend (Nginx) | 3000 | dev: Vite `5173` |
| API Gateway | 8080 | cổng duy nhất cho frontend |
| Identity Service | 8081 | Swagger: `/swagger-ui.html` |
| Order Service | 8082 | Swagger: `/swagger-ui.html` |
| Payment Service | 8083 | Swagger: `/swagger-ui.html` |
| PostgreSQL | 5433 → 5432 | host dùng 5433 để không đụng Postgres cài sẵn trên máy |
| Kafka | 9092 | trong mạng Docker: `kafka:29092` |
| Kafka UI | 8090 | |

## 3. Clean Architecture trong mỗi service

```mermaid
flowchart TB
    api["api<br/>controller, dto, exception handler"]
    app["application<br/>use case / command / query handler, port"]
    dom["domain<br/>entity, aggregate, repository interface, event"]
    infra["infrastructure<br/>JPA, Kafka, Feign, config"]

    api --> app
    app --> dom
    infra --> app
    infra --> dom
```

Mũi tên là hướng phụ thuộc. `domain` không phụ thuộc gì. Controller không gọi Repository.
Các quy tắc này được kiểm tra tự động bằng ArchUnit (`*/src/test/java/**/ArchitectureTest.java`), chạy trong `mvn package`.

## 4. Luồng Saga (choreography)

```mermaid
sequenceDiagram
    autonumber
    actor U as Người dùng
    participant O as Order Service
    participant I as Identity Service
    participant K as Kafka
    participant P as Payment Service

    U->>O: POST /orders (JWT)
    O->>I: GET /auth/validate (Feign, chuyển tiếp JWT)
    I-->>O: 200 { userId, roles }
    O->>O: lưu Order PENDING
    O->>K: order.created
    O-->>U: 201 { id, status: PENDING }
    K->>P: order.created
    P->>P: xử lý (delay / failure-rate cấu hình được)
    alt thành công
        P->>K: payment.succeeded
        K->>O: payment.succeeded
        O->>O: PENDING → PAID
    else thất bại
        P->>K: payment.failed
        K->>O: payment.failed
        O->>O: PENDING → FAILED
    end

    U->>O: POST /orders/{id}/cancel
    O->>O: PAID → CANCELLED
    O->>K: order.cancelled
    K->>P: order.cancelled
    P->>P: SUCCESS → REFUNDED (bước bù trừ)
```

## 5. State machine của Order

```mermaid
stateDiagram-v2
    [*] --> PENDING: CreateOrderCommand
    PENDING --> PAID: PaymentSucceededEvent
    PENDING --> FAILED: PaymentFailedEvent
    PENDING --> CANCELLED: CancelOrderCommand
    PAID --> CANCELLED: CancelOrderCommand<br/>(publish OrderCancelledEvent → hoàn tiền)
    FAILED --> [*]
    CANCELLED --> [*]
```

| Từ \ Sự kiện | PaymentSucceeded | PaymentFailed | Cancel |
| --- | --- | --- | --- |
| PENDING | → PAID | → FAILED | → CANCELLED |
| PAID | bỏ qua (idempotent) | bỏ qua | → CANCELLED + hoàn tiền |
| FAILED | bỏ qua | bỏ qua (idempotent) | lỗi 409 `INVALID_ORDER_STATE` |
| CANCELLED | bỏ qua | bỏ qua | lỗi 409 `INVALID_ORDER_STATE` |

Quy tắc này nằm trong aggregate `Order` (`markPaid()`, `markFailed(reason)`, `cancel()`), không nằm ở controller hay handler.

### Trạng thái Payment

`SUCCESS`, `FAILED`, `REFUNDED` (SUCCESS → REFUNDED khi nhận `order.cancelled`), và `CANCELLED`
(nhận `order.cancelled` trước khi kịp xử lý `order.created` → không thu tiền nữa). Xem chi tiết ở [events.md](events.md).

## 6. Circuit Breaker

| Instance | Bọc lời gọi | Fallback |
| --- | --- | --- |
| `identityService` | Order → `GET /auth/validate` | từ chối tạo đơn: 503 `IDENTITY_UNAVAILABLE` |
| `paymentService` | Order → `GET /payments/order/{orderId}` | trả chi tiết đơn với `payment.available = false` |

Cấu hình: `failureRateThreshold 50`, `minimumNumberOfCalls 5`, `slidingWindowSize 10`,
`waitDurationInOpenState 10s`, timeout < 5s. JMeter bắn `GET /orders/{id}` để thấy CLOSED → OPEN → HALF_OPEN → CLOSED.
