# Circuit Breaker + JMeter (M4)

Order gọi hai service khác qua Feign, mỗi lời gọi bọc một Circuit Breaker (Resilience4j):

| Circuit Breaker | Lời gọi | Fallback |
| --- | --- | --- |
| `paymentService` | `GET /orders/{id}` → Payment `GET /payments/order/{id}` | trả `200` với `"payment": { "available": false, "message": "Payment service is temporarily unavailable" }` |
| `identityService` | `POST /orders` → Identity `GET /auth/validate` | trả `503 IDENTITY_UNAVAILABLE` (không tạo đơn khi chưa xác nhận được user) |

Demo và JMeter tập trung vào `paymentService`, vì `GET /orders/{id}` vẫn trả lời được khi Payment hỏng.

## 1. Cấu hình

`order-service/src/main/resources/application.yml`, dùng chung cho hai breaker:

| Thuộc tính | Giá trị | Ý nghĩa |
| --- | --- | --- |
| `sliding-window-type` / `sliding-window-size` | `COUNT_BASED` / `10` | tính tỉ lệ lỗi trên 10 lời gọi gần nhất |
| `minimum-number-of-calls` | `5` | cần ít nhất 5 lời gọi mới xét mở mạch |
| `failure-rate-threshold` | `50` | ≥ 50 % lỗi → `OPEN` |
| `wait-duration-in-open-state` | `10s` | `OPEN` 10 s rồi tự sang `HALF_OPEN` (`automatic-transition-...: true`) |
| `permitted-number-of-calls-in-half-open-state` | `3` | 3 lời gọi thử; đủ tốt → `CLOSED`, còn lỗi → `OPEN` lại |
| Feign `connect-timeout` / `read-timeout` | `2000` / `3000` ms | dưới 5 s: Payment chậm 5 s bị cắt ở 3 s và tính là lỗi |

Lỗi được tính: timeout, không kết nối được, HTTP 5xx. **Không** tính: Payment trả 404 (đơn chưa xử lý xong, adapter coi là
câu trả lời hợp lệ), Identity trả 401/403 (`ignore-exceptions`).

Không dùng `TimeLimiter` riêng: Spring Cloud CircuitBreaker chạy TimeLimiter ở thread khác nên mất `SecurityContext`
(không chuyển tiếp được JWT). Timeout của Feign đóng vai trò đó, và lời gọi vẫn chạy trên thread của request.

## 2. Giả lập Payment hỏng

Payment có cờ lỗi cho riêng `GET /payments/order/{id}` (filter `QueryFaultFilter`, chạy sau Spring Security):

| Mode | Hành vi | Order thấy |
| --- | --- | --- |
| `NONE` | bình thường | payment thật |
| `ERROR` | trả 500 ngay | `FeignException` 5xx → lỗi |
| `SLOW` | sleep `delayMs` (5000) rồi trả bình thường | read timeout 3 s → lỗi |

Đặt lúc khởi động bằng env `PAYMENT_QUERY_FAULT`, `PAYMENT_QUERY_FAULT_DELAY_MS`, hoặc **khi đang chạy** bằng
`POST /actuator/paymentfault` (ADMIN), ví dụ `{ "mode": "SLOW", "durationSeconds": 15 }`. Hết `durationSeconds` Payment tự về
`NONE`.

Vì sao không dùng lại `PAYMENT_SIMULATE_DELAY_MS`: cờ đó làm chậm consumer Kafka (thanh toán), không phải API mà Circuit Breaker
bảo vệ; và cờ env phải khởi động lại Payment mới đổi được, nên một lần chạy JMeter không cho thấy mạch đóng lại.
Cờ có thời hạn giúp một lần chạy đi đủ `CLOSED → OPEN → HALF_OPEN → CLOSED` mà không ai phải thao tác tay.

## 3. Quan sát

- **Log Order**: mỗi lần đổi trạng thái một dòng có `[CB]` (`CircuitBreakerTransitionLogger`), ví dụ
  `[CB] paymentService CLOSED -> OPEN (failure rate 100.0% of 5 calls, ...)`. Lúc mạch `OPEN`, fallback chỉ log mức DEBUG
  để không che các dòng này. Khi chạy JMeter, đặt `FEIGN_LOG_LEVEL=INFO` để tắt log từng request của Feign.
- **Log Payment**: `Query fault set to SLOW ...` và `Query fault SLOW ended (duration over): back to NONE`.
- **Actuator Order** (không cần token, chỉ đọc):
  - `GET /actuator/circuitbreakers`: trạng thái hiện tại, tỉ lệ lỗi, số lời gọi.
  - `GET /actuator/circuitbreakerevents/paymentService/state_transition`: các lần chuyển trạng thái kèm thời điểm.
  - `GET /actuator/circuitbreakerevents/paymentService`: 100 event gần nhất (SUCCESS, ERROR, NOT_PERMITTED, ...).
  - `GET /actuator/health`: thành phần `circuitBreakers`. `OPEN` không làm health `DOWN` (`allow-health-indicator-to-fail: false`):
    Order vẫn phục vụ được, chỉ thiếu thông tin thanh toán.

## 4. Kịch bản JMeter: `jmeter/circuit-breaker.jmx`

| Thread group | Làm gì |
| --- | --- |
| 1. setUp (1 user) | login admin, đặt lỗi `NONE`; đăng ký (nếu chưa có) và login `jmeter@example.com`; tạo 1 đơn, chờ Saga 3 s; chia sẻ token + `orderId` |
| 2. Customers | **100 users, ramp-up 10 s, loop 20**, `GET /orders/{id}`, nghỉ 2 s giữa hai lần gọi |
| 3. Chaos (1 user, chạy song song) | chờ 5 s, rồi `POST /actuator/paymentfault` `SLOW` trong 15 s |
| 4. tearDown | tắt lỗi, đọc `circuitbreakerevents/.../state_transition` |

Dòng thời gian dự kiến (mode `SLOW`, t tính từ lúc Customers bắt đầu):

| t | Payment | Breaker `paymentService` |
| --- | --- | --- |
| 0–5 s | bình thường | `CLOSED`, đơn có payment thật |
| ~8 s | chậm (từ 5 s) | 5 lời gọi đầu timeout ở 3 s → **`CLOSED → OPEN`**, fallback trả ngay |
| ~18 s | còn chậm (tới 20 s) | **`OPEN → HALF_OPEN`**, 3 lời gọi thử timeout → `HALF_OPEN → OPEN` |
| ~31 s | đã bình thường | **`OPEN → HALF_OPEN`**, 3 lời gọi thử thành công → **`HALF_OPEN → CLOSED`** |
| ~50 s | | hết tải |

Mọi request của Customers đều trả 200 (lúc `OPEN` là 200 nhờ fallback); thời gian phản hồi ~3 s trong lúc chờ timeout,
vài ms khi mạch `OPEN`.

Tham số đổi được bằng `-J`: `users`, `rampUp`, `loops`, `thinkMs`, `faultMode` (`SLOW`/`ERROR`), `faultStartMs`,
`faultSeconds`, `host`, `identityPort`, `orderPort`, `paymentPort`, `adminEmail`, `adminPassword`,
`customerEmail`, `customerPassword`. Ví dụ thử nhẹ trước: `-Jusers=10 -Jloops=30`.

## 5. Cách chạy

Từ thư mục gốc repo, Docker Compose đang chạy, ba service đã build:

```powershell
# Terminal 1-3: Identity, Payment như thường; Order tắt log Feign từng request
java -jar identity-service/target/identity-service-0.0.1-SNAPSHOT.jar
java -jar payment-service/target/payment-service-0.0.1-SNAPSHOT.jar
$env:FEIGN_LOG_LEVEL="INFO"; java -jar order-service/target/order-service-0.0.1-SNAPSHOT.jar | Tee-Object -FilePath order-cb.log

# Terminal 4: JMeter không GUI, kèm báo cáo HTML
jmeter -n -t jmeter/circuit-breaker.jmx -l jmeter/results/cb.jtl -e -o jmeter/results/report

# Timeline
Select-String -Path order-cb.log -Pattern "\[CB\]"
Invoke-RestMethod http://localhost:8082/actuator/circuitbreakerevents/paymentService/state_transition |
  ConvertTo-Json -Depth 5
```

`jmeter/results/` và `*.log` không được commit (`.gitignore`). Thư mục `-o` phải chưa tồn tại hoặc rỗng.

## 6. Kết quả chạy thật (05/12/2026)

Cấu hình: JMeter 5.6.3, `jmeter/circuit-breaker.jmx` mặc định (100 users, ramp-up 10 s, loop 20, chaos `SLOW` 15 s bắt đầu sau 5 s).
Order chạy với `FEIGN_LOG_LEVEL=INFO`. Log đầy đủ: [cb-run-2026-12-05.txt](cb-run-2026-12-05.txt).

| Chỉ số | Giá trị |
| --- | --- |
| Request | 2009 (2000 `GET /orders/{id}` + 9 request setUp/tearDown) |
| Lỗi | 0 |
| Thời gian phản hồi | avg 111 ms, p95 26 ms, max 3041 ms |

Chuỗi chuyển trạng thái của `paymentService`:

| Thời điểm | Chuyển trạng thái | Ghi chú |
| --- | --- | --- |
| 21:16:22.733 | `CLOSED -> OPEN` | 5 trong 10 lời gọi lỗi (timeout 3 s) |
| 21:16:32.745 | `OPEN -> HALF_OPEN` | đúng 10 s sau |
| 21:16:35.836 | `HALF_OPEN -> OPEN` | 3 lời gọi thử đều lỗi: Payment vẫn đang chậm |
| 21:16:45.838 | `OPEN -> HALF_OPEN` | fault đã hết (15 s) |
| 21:16:45.913 | `HALF_OPEN -> CLOSED` | 3 lời gọi thử thành công |

Lưu ý khi đọc kết quả:
- Trong lúc `OPEN`, lời gọi trả về ngay (vài ms) với `payment.available=false`, và vẫn là HTTP 200. Đây là fallback hoạt động đúng.
- Chuyển `HALF_OPEN -> OPEN` không có trong dự kiến ban đầu ở mục 4; nó xảy ra vì thời gian chaos kéo qua lần thử đầu. Đây là hành vi đúng của Circuit Breaker.

### Lỗi đã phát hiện và sửa trong lần chạy này

Hai lần chạy đầu có HTTP 500 trên `GET /orders/{id}` (16 lỗi, rồi 1 lỗi). Log có `IllegalAccessException`: Resilience4j không gọi được hàm fallback khai báo `private` (lần sau là package-private, vẫn không đủ vì Resilience4j ở package khác). Đã đổi thành `public` trong `PaymentServiceAdapter` và `IdentityServiceAdapter`. Test `FallbackMethodVisibilityTest` kiểm tra yêu cầu này, nhưng test không tái hiện được lỗi khi chạy trong unit test; lỗi chỉ xuất hiện khi chạy jar. Lần chạy sau khi sửa không còn lỗi nào.
