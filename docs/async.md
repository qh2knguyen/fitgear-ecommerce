# Xử lý bất đồng bộ: vì sao dùng Kafka consumer

Đề bài yêu cầu ít nhất một service xử lý bất đồng bộ. Dự án chọn: **Payment xử lý thanh toán trong Kafka consumer**
(topic `order.created`), và Order nhận kết quả cũng bằng Kafka consumer (`payment.succeeded`, `payment.failed`).
Đây đồng thời là Saga choreography của dự án. Chi tiết topic và payload: [events.md](events.md).

## 1. Vì sao phần thanh toán nên bất đồng bộ

| Lý do | Nếu gọi đồng bộ (Order gọi Payment qua Feign trong `POST /orders`) |
| --- | --- |
| Thanh toán có thể chậm (cổng thanh toán; ở đây là `PAYMENT_SIMULATE_DELAY_MS`) | Người dùng chờ theo, request giữ luồng và kết nối DB của Order |
| Payment có thể đang tắt hoặc lỗi | Không tạo được đơn. Với Kafka, đơn vẫn tạo được (`PENDING`), Payment bật lại sẽ đọc tiếp từ offset cũ |
| Saga cần bước bù trừ (hủy đơn đã thanh toán → hoàn tiền) | Phải tự lo retry, ghi nhớ bước nào đã chạy |
| Cần chứng minh luồng sự kiện khi demo | Kafka UI cho thấy từng event, partition, offset |

Kết quả: `POST /orders` trả `201 PENDING` ngay; vài trăm ms sau (hoặc sau `PAYMENT_SIMULATE_DELAY_MS`) đơn thành `PAID`/`FAILED`.
Frontend (M5) tự làm mới trạng thái vài giây một lần.

Ngược lại, `GET /orders/{id}` vẫn gọi Payment **đồng bộ** qua Feign (bọc Circuit Breaker), vì người dùng cần câu trả lời ngay
trong cùng request. Hai kiểu giao tiếp được dùng đúng chỗ của nó.

## 2. Vì sao Kafka, không phải phương án khác

| Phương án | Đánh giá |
| --- | --- |
| `@Async` / `CompletableFuture` trong Order | Chỉ là luồng khác trong **cùng một tiến trình**: service tắt là mất việc, không giao tiếp được giữa hai service, không retry bền vững. Chỉ là phương án lùi trong plan. |
| RabbitMQ | Dùng được. Nhưng message bị xoá sau khi nhận, khó xem lại; Kafka giữ log, đọc lại được, có Kafka UI để demo. |
| **Kafka** (đã chọn) | Log bền (lưu trên đĩa), at-least-once, consumer group, key = `orderId` giữ thứ tự event của cùng một đơn, Spring Kafka có sẵn retry + Dead Letter Topic. Docker Compose có 1 broker KRaft, không cần ZooKeeper. |

## 3. Cách làm để bất đồng bộ mà vẫn đúng

Kafka đảm bảo **at-least-once**: một event có thể đến hai lần, và hai topic khác nhau không có thứ tự với nhau.
Các biện pháp:

| Vấn đề | Cách xử lý | Code |
| --- | --- | --- |
| Event đến hai lần | Consumer idempotent theo `orderId`: Payment có `UNIQUE(order_id)` và không thu lại; Order chỉ nhận kết quả khi đơn đang `PENDING` | `ProcessPaymentUseCase`, `CancelPaymentUseCase`, `PaymentResultCommandHandler` |
| Gửi event cho thay đổi bị rollback | Order gửi event **sau khi commit** | `KafkaOrderEventPublisher` |
| `order.cancelled` đến trước `order.created` | Payment ghi bản ghi `CANCELLED`, chiếm chỗ của đơn, `order.created` đến sau không thu tiền | `Payment.cancelledBeforeCharge` |
| Hai event của cùng đơn xử lý cùng lúc | `UNIQUE(order_id)` → `DuplicatePaymentException`, đọc lại bản ghi đã thắng; Order dùng `@Version` (optimistic lock) | `JpaPaymentRepository`, `OrderJpaEntity` |
| Xử lý lỗi tạm thời (DB, Kafka) | Retry 3 lần cách 1 s, offset chỉ commit sau khi xử lý xong | `KafkaMessagingConfig` |
| Event hỏng hoặc lỗi mãi | Đẩy sang `<topic>.DLT` để không chặn partition; dữ liệu hỏng vào DLT ngay | `KafkaMessagingConfig` |
| Payment thu xong nhưng gửi kết quả thất bại | Payment chờ broker xác nhận; gửi lỗi thì record `order.created` được retry, tìm thấy payment đã lưu và gửi lại kết quả | `KafkaPaymentEventPublisher` |

Clean Architecture vẫn giữ: use case chỉ thấy port (`OrderEventPublisher`, `PaymentEventPublisher`); listener ở
`infrastructure.messaging` chỉ đổi message thành command. ArchUnit (`messagingOnlyInInfrastructure`) cấm Kafka ở ngoài
`infrastructure`.

## 4. Giới hạn đã biết

**Dual write ở Order.** Order lưu đơn vào Postgres rồi mới gửi Kafka. Nếu Kafka sập đúng sau khi commit, event bị mất
(chỉ có log `send FAILED`) và đơn nằm `PENDING`. Cách sửa chuẩn là **Transactional Outbox**: ghi event vào bảng `outbox`
trong cùng transaction với đơn, một tiến trình khác đọc bảng và gửi Kafka. Chưa làm vì ngoài phạm vi bài và thời gian;
trong demo Kafka chạy ổn định nên không gặp.

## 5. Xem tận mắt

1. Kafka UI `http://localhost:8090` → Topics: `order.created`, `payment.succeeded`, `payment.failed`, `order.cancelled`
   (Messages: key là `orderId`, value là JSON). Consumers: group `order-service`, `payment-service`, lag về 0.
2. Log: Order `[order.created] sent order … (partition …, offset …)` → Payment `[order.created] received …` →
   `Simulated charge APPROVED/DECLINED` → Order `Order … PENDING -> PAID/FAILED`.
3. Postman folder **Saga (M3)**. Đổi `PAYMENT_FAILURE_RATE` (0 hoặc 1) rồi khởi động lại Payment để thấy chắc chắn
   nhánh thành công hoặc thất bại.
