# ML21: Lan truyền tiến (Forward Pass)

- **Chương:** M5 · Mạng Nơ-ron (Neural Nets)
- **Mã bài tương tác:** `#ml21` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Mạng nhỏ: h=ReLU(x−1), ŷ=3h+2. Một mẫu đi lần lượt qua hai tầng.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Làm **Forward Pass** chẳng khác nào bài **thay số từng bước**: có `x`, thế vào tính `z`, đưa qua van `ReLU(z)` thành `h`, rồi thay `h` vào tầng cuối là ra đáp số `ŷ`!
- **Nhịp 1 (Linh (Quản lý)):** Một mạng nhiều tầng thực chất là **dây chuyền lắp ráp các hàm số lồng nhau**: đầu vào **`x`** đi qua tầng ẩn thành **`z = x − 1`**, qua cổng **`h = ReLU(z)`**, rồi tầng cuối nhân trọng số cộng bias ra **`ŷ = 3h + 2`**.
  - *Ghi chú hình ảnh:* Forward pass là quá trình đẩy dữ liệu đi một chiều từ trái (đầu vào) sang phải (dự đoán).
- **Nhịp 2 (Bạn (Trợ lý ML)):** Thử theo dõi xem chuyện gì xảy ra khi cánh cửa **`ReLU`** đóng (`x < 1`) so với khi cánh cửa mở (`x > 1`): lúc `h = 0`, tầng sau vẫn không về 0 vì còn **bias `+ 2`** đỡ ở đầu ra!
  - *Ghi chú hình ảnh:* Bấm các giá trị x trên thanh trượt bên cạnh để xem từng hộp trên sơ đồ luồng tự cập nhật.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Với dây chuyền `z = x − 1`, `h = ReLU(z)`, `ŷ = 3h + 2`, nếu đưa vào **`x = −1`**, đầu ra **`ŷ`** bằng bao nhiêu?
  - [x] ŷ = 2 (vì h = 0 nên chỉ còn bias +2) **(ĐÁP ÁN ĐÚNG)**
  - [ ] ŷ = −4 (vì 3×(−2) + 2 = −4)
  - [ ] ŷ = 0 (vì ReLU ép cả đầu ra bằng 0)
- **Giải thích tức thì (StepSolveCard):** Ở `x = −1`, `z = −2` nên **`h = ReLU(−2) = 0`**. Nhưng tầng cuối tính `ŷ = 3×0 + 2 = 2`, nên kết quả là **`2`** nhờ bias!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Dòng tín hiệu: x → z = x−1 → h = ReLU(z) → ŷ = 3h + 2
- **Hướng dẫn thao tác:** So sánh luồng số liệu khi `x = −1` (tầng ẩn đóng) và khi `x = 3` (tầng ẩn mở).
- **Kịch bản `1. Đầu vào x = −1 (ReLU đóng)`:** Chạy Forward với x = −1
  - *Phản hồi mô phỏng:* `x = −1` → `z = −2` → **`h = 0`** → `ŷ = 3(0) + 2 = 2`. Đường ống từ `x` bị ngắt ở tầng ẩn, nhưng **bias `+2`** giữ đầu ra không sụp về 0!
- **Kịch bản `2. Đầu vào x = 3 (ReLU mở)`:** Chạy Forward với x = 3
  - *Phản hồi mô phỏng:* `x = 3` → `z = 2` → **`h = 2`** → `ŷ = 3(2) + 2 = 8`! Tín hiệu chạy xuyên suốt qua cả 4 nút từ trái sang phải.
- **Tổng kết trực quan (StepSolveCard):** **Đọc thông thạo đồ thị Forward Pass từng tầng** — Forward pass đơn giản là thay tuần tự đầu ra tầng trước làm đầu vào tầng sau. Càng qua nhiều lớp ReLU, mạng càng chia không gian thành nhiều mảnh gấp khúc phức tạp.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ chiều đi của Forward Pass (từ đầu vào tới dự đoán), ReLU cắt ở tầng ẩn nhưng tầng ra vẫn còn gì.
- **Câu hoàn chỉnh:** Trong **Forward Pass**, dữ liệu đi tuần tự từ **[đầu vào x]** qua từng phép biến đổi tuyến tính kèm kích hoạt **[ReLU]** tới đầu ra `ŷ`. Kể cả khi tầng ẩn bị kẹt ở `h = 0`, tầng ra vẫn trả được giá trị khác `0` nhờ **[bias]**.
- **Thẻ từ nhiễu/đáp án:** `đầu vào x`, `loss cuối`, `ReLU`, `confusion matrix`, `bias`, `batch`
- **Quy trình trực quan sau khi đúng:** Đi xuôi từ x -> z -> h -> ŷ → ReLU bẻ gập luồng tín hiệu → Bias giữ nền ở tầng ra

## Chặng 4 · Ghép thẻ & Đúc kết
- **Forward Pass:** Tính lần lượt từng tầng từ đầu vào x tới dự đoán ŷ
- **Giá trị ẩn h:** Đầu ra trung gian sau hàm kích hoạt, làm đầu vào cho tầng kế
- **Vai trò Bias tầng ra:** Tạo mức nền cố định kể cả khi các đơn vị ẩn h đều tắt về 0

### Ghi nhớ cốt lõi
- **Hàm hợp từng lớp:** Mạng nơron chỉ là hàm hợp nhiều bước `f(g(x))`, hoàn toàn tính được từng hộp một.
- **Lưu cache trung gian:** Khi triển khai thực tế, ta phải lưu lại `x, z, h` ở bước xuôi để lát nữa tính gradient ngược.
- **Forward chưa học gì:** Forward Pass mới chỉ đưa ra dự đoán `ŷ`, chưa hề cập nhật trọng số `w`.

> **Lan truyền thẳng 2 tầng:** `z = W₁x + b₁ · h = ReLU(z) · ŷ = W₂h + b₂`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Mỗi khi bạn gõ prompt cho **Mini-LLM** trả lời: máy thực hiện đúng **1 lượt Forward Pass** từ **token đầu vào** đi xuyên qua các tầng mạng để tính ra điểm số chọn từ tiếp theo!
