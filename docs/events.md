# Kafka events (chốt ở M0)

## Topic

| Topic | Event | Producer → Consumer | Consumer group |
| --- | --- | --- | --- |
| `order.created` | `OrderCreatedEvent` | Order → Payment | `payment-service` |
| `payment.succeeded` | `PaymentSucceededEvent` | Payment → Order | `order-service` |
| `payment.failed` | `PaymentFailedEvent` | Payment → Order | `order-service` |
| `order.cancelled` | `OrderCancelledEvent` | Order → Payment | `payment-service` |

- 3 partition mỗi topic, replication 1 (1 broker). Topic tạo bằng bean `NewTopic` khi service khởi động.
- **Message key = `orderId`**, nên mọi event của cùng một đơn vào cùng partition và giữ đúng thứ tự.
- Value là JSON (Spring Kafka `JsonSerializer`/`JsonDeserializer`), không gửi header kiểu Java (`spring.json.add.type.headers=false`);
  consumer tự map sang class của nó, để hai service không phải chia sẻ class event.
- Producer: `acks=all`, `enable.idempotence=true`. Consumer: commit offset sau khi xử lý xong; lỗi thì retry 3 lần, sau đó đẩy sang `<topic>.DLT`.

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
{ "eventId": "e4…", "occurredAt": "…", "orderId": "7d9e…", "previousStatus": "PAID", "reason": "Đổi ý" }
```

## Idempotency theo `orderId`

Kafka đảm bảo at-least-once, nên một event có thể đến nhiều lần.

| Consumer | Cách chống trùng |
| --- | --- |
| Payment ← `order.created` | bảng `payments` có `UNIQUE(order_id)`. Đã có payment cho `orderId` thì bỏ qua (và publish lại kết quả cũ, để Order chắc chắn nhận được). |
| Payment ← `order.cancelled` | `SUCCESS → REFUNDED`; đã `REFUNDED`/`FAILED`/`CANCELLED` thì bỏ qua. Chưa có payment thì tạo bản ghi `CANCELLED`, nên `order.created` đến sau sẽ bị bỏ qua (không thu tiền). |
| Order ← `payment.succeeded` / `payment.failed` | aggregate `Order` chỉ đổi trạng thái khi đang `PENDING`; trạng thái khác thì bỏ qua và ghi log. |

## Các tình huống Saga

| Tình huống | Kết quả |
| --- | --- |
| Thanh toán thành công | `PENDING → PAID`, payment `SUCCESS` |
| Thanh toán thất bại | `PENDING → FAILED`, payment `FAILED` |
| Hủy đơn đã thanh toán | `PAID → CANCELLED`, payment `SUCCESS → REFUNDED` (bước bù trừ) |
| Hủy khi còn `PENDING`, Payment chưa xử lý | `PENDING → CANCELLED`, payment ghi `CANCELLED`, không thu tiền |
| Hủy khi `PENDING`, nhưng Payment vừa thu xong (race) | Order đã `CANCELLED` nên bỏ qua `payment.succeeded`; `order.cancelled` đến Payment sau đó → `REFUNDED` |
