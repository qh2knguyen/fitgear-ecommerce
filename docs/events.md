# Kafka events (chốt ở M0)

## Topic

| Topic | Event | Producer → Consumer | Consumer group |
| --- | --- | --- | --- |
| `order.created` | `OrderCreatedEvent` | Order → Payment | `payment-service` |
| `payment.succeeded` | `PaymentSucceededEvent` | Payment → Order | `order-service` |
| `payment.failed` | `PaymentFailedEvent` | Payment → Order | `order-service` |
| `order.cancelled` | `OrderCancelledEvent` | Order → Payment | `payment-service` |

- 3 partition mỗi topic, replication 1 (1 broker). Topic (kể cả `<topic>.DLT`) tạo bằng bean `KafkaAdmin.NewTopics`
  khi service khởi động; mỗi service khai báo mọi topic nó dùng, nên thứ tự bật service không quan trọng.
- **Message key = `orderId`**, nên mọi event của cùng một đơn vào cùng partition và giữ đúng thứ tự.
- Value là chuỗi JSON (`StringSerializer`, chuyển bằng `ObjectMapper` của Spring Boot: ngày giờ ISO-8601), không có header kiểu Java.
  Consumer dùng `StringJsonMessageConverter`: kiểu của tham số `@KafkaListener` quyết định class, nên mỗi service giữ bản
  sao hợp đồng của riêng nó (`*Message` trong `infrastructure.messaging`), hai service không chia sẻ class event.
- Producer: `acks=all`, `enable.idempotence=true`, `max.block.ms=5000`.
  - Order gửi **sau khi transaction commit** (`TransactionSynchronization.afterCommit`), bất đồng bộ, lỗi thì ghi log.
  - Payment gửi và **chờ broker xác nhận** (tối đa 10 s); gửi lỗi thì record `order.created` lỗi theo, được retry và gửi lại.
- Consumer: `ack-mode: record` (commit offset sau khi xử lý xong từng record), `concurrency: 3` (1 luồng / partition).
  Lỗi thì retry 3 lần cách nhau 1 s, sau đó đẩy sang `<topic>.DLT` (cùng partition). Dữ liệu hỏng (JSON sai, thiếu field)
  vào DLT ngay, không retry.

## Trường chung

Mọi event đều có:

| Field | Kiểu | Ý nghĩa |
| --- | --- | --- |
| `eventId` | UUID | ID duy nhất của event, dùng để log và chống xử lý trùng |
| `occurredAt` | ISO-8601 UTC | thời điểm phát sinh |
| `orderId` | UUID | khoá Saga, cũng là message key |

## Payload

### `order.created`: OrderCreatedEvent

```json
{
  "eventId": "e1…",
  "occurredAt": "2026-12-09T10:00:00Z",
  "orderId": "7d9e…",
  "userId": "3f1c…",
  "amount": 2580000,
  "paymentMethod": "CREDIT_CARD"
}
```

### `payment.succeeded`: PaymentSucceededEvent

```json
{ "eventId": "e2…", "occurredAt": "…", "orderId": "7d9e…", "paymentId": "c4d5…" }
```

### `payment.failed`: PaymentFailedEvent

```json
{ "eventId": "e3…", "occurredAt": "…", "orderId": "7d9e…", "reason": "Card declined (simulated)" }
```

### `order.cancelled`: OrderCancelledEvent

```json
{
  "eventId": "e4…", "occurredAt": "…", "orderId": "7d9e…",
  "userId": "3f1c…", "amount": 2580000, "paymentMethod": "CREDIT_CARD",
  "previousStatus": "PAID", "reason": "Đổi ý"
}
```

`userId`, `amount`, `paymentMethod` (thêm ở M3) để Payment ghi được bản ghi `CANCELLED` khi đơn bị hủy trước lúc thu tiền.
`previousStatus` chỉ để log: Payment quyết định dựa trên bản ghi payment của chính nó.

## Idempotency theo `orderId`

Kafka đảm bảo at-least-once, nên một event có thể đến nhiều lần.

| Consumer | Cách chống trùng |
| --- | --- |
| Payment ← `order.created` | bảng `payments` có `UNIQUE(order_id)`. Đã có payment cho `orderId` thì không thu lại; `SUCCESS`/`FAILED` thì publish lại kết quả cũ (để Order chắc chắn nhận được), `CANCELLED`/`REFUNDED` thì không publish. Insert đụng `UNIQUE` (đua với `order.cancelled`) → `DuplicatePaymentException`, đọc lại bản ghi đã thắng. |
| Payment ← `order.cancelled` | `SUCCESS → REFUNDED`; đã `REFUNDED`/`FAILED`/`CANCELLED` thì bỏ qua. Chưa có payment thì tạo bản ghi `CANCELLED`, nên `order.created` đến sau sẽ bị bỏ qua (không thu tiền). Insert đụng `UNIQUE` (vừa thu xong) → đọc lại, `SUCCESS` thì hoàn tiền. |
| Order ← `payment.succeeded` / `payment.failed` | aggregate `Order` chỉ đổi trạng thái khi đang `PENDING` (`Order.isAwaitingPayment()`); trạng thái khác thì bỏ qua và ghi log. Đua với lệnh hủy → `@Version` từ chối, consumer retry, đọc lại thấy `CANCELLED` và bỏ qua. |

## Các tình huống Saga

| Tình huống | Kết quả |
| --- | --- |
| Thanh toán thành công | `PENDING → PAID`, payment `SUCCESS` |
| Thanh toán thất bại | `PENDING → FAILED`, payment `FAILED` |
| Hủy đơn đã thanh toán | `PAID → CANCELLED`, payment `SUCCESS → REFUNDED` (bước bù trừ) |
| Hủy khi còn `PENDING`, Payment chưa xử lý | `PENDING → CANCELLED`, payment ghi `CANCELLED`, không thu tiền |
| Hủy khi `PENDING`, nhưng Payment vừa thu xong (race) | Order đã `CANCELLED` nên bỏ qua `payment.succeeded`; `order.cancelled` đến Payment sau đó → `REFUNDED` |
