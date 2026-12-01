# ML20: Hàm kích hoạt ReLU & Phi tuyến

- **Chương:** M5 · Mạng Nơ-ron (Neural Nets)
- **Mã bài tương tác:** `#ml20` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Một tín hiệu z đi qua activation h=max(0,z). Ở đây chưa phải một mạng hoàn chỉnh.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Hàm **ReLU** hoạt động như **chiếc van một chiều**: số âm bị khóa về `0`, số dương cho đi qua giữ nguyên (`z`) — chính cú gập khúc tại `0` giúp mạng nơ-ron uốn cong được đường dự đoán!
- **Nhịp 1 (Linh (Quản lý)):** Nếu xếp 10 tầng toàn phép nhân ma trận `Wx + b` mà không có bước bẻ cong ở giữa, cả 10 tầng gộp lại cũng chỉ thu về đúng **1 phép tuyến tính duy nhất**! Ta cần một **hàm kích hoạt phi tuyến** đứng chốt giữa các tầng.
  - *Ghi chú hình ảnh:* Thiếu phi tuyến thì mạng 100 tầng cũng chỉ mạnh ngang 1 tầng.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Hàm phổ biến nhất hiện nay là **ReLU (`max(0, z)`)**: nếu `z ≤ 0`, nơron trả thẳng **`0`** (độ dốc cũng bằng `0`); nếu `z > 0`, nó cho tín hiệu đi qua nguyên vẹn **`h = z`** với độ dốc đều đặn bằng **`1`** — cực nhanh và không bị tắt dần độ dốc ở vùng dương như Sigmoid!
  - *Ghi chú hình ảnh:* Kéo thanh Tín hiệu z qua mốc 0 để quan sát cú gấp khúc của đồ thị ReLU.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Khi tín hiệu đầu vào **`z = −2`** đi vào hàm **ReLU**, đầu ra `h` và đạo hàm (độ dốc) lần lượt bằng bao nhiêu?
  - [x] h = 0 và độ dốc = 0 **(ĐÁP ÁN ĐÚNG)**
  - [ ] h = −2 và độ dốc = 1
  - [ ] h = 0.12 và độ dốc = 0.5
- **Giải thích tức thì (StepSolveCard):** Vì `z = −2 ≤ 0`, `ReLU(−2) = max(0, −2) = 0`. Toàn bộ nhánh âm nằm ngang tại `0` nên độ dốc cũng bằng **`0`**!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Phi tuyến đơn giản nhất: ReLU(z) = max(0, z)
- **Hướng dẫn thao tác:** So sánh điểm `z` nằm bên nhánh âm (`z = −2`) với bên nhánh dương (`z = 2.5`) ngay trên đồ thị gấp khúc.
- **Kịch bản `1. Nhánh âm z = −2 (tắt nơron)`:** Kiểm tra ReLU ở nhánh âm z = −2
  - *Phản hồi mô phỏng:* Điểm nằm trên đường ngang trục hoành: **`h = 0`**, **độ dốc = `0`** — nơron tạm ngắt, không truyền tín hiệu dương hay gradient ngược qua vùng này.
- **Kịch bản `2. Nhánh dương z = 2.5 (mở thông)`:** Kéo sang nhánh dương z = 2.5
  - *Phản hồi mô phỏng:* Lập tức **`h = 2.5`** và **độ dốc = `1`**! Tính chất tuyến tính từng đoạn giúp mạng ghép hàng triệu nơron ReLU bẻ thành bất kỳ đường cong nào.
- **Tổng kết trực quan (StepSolveCard):** **Hiểu sâu cú gấp khúc tại 0 của ReLU** — Chỉ với phép cắt số âm cực nhẹ **`max(0, z)`**, ReLU tạo điểm gập phi tuyến giúp mạng nơron xấp xỉ đường cong, lại giữ nguyên **độ dốc = `1`** trên toàn miền dương.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ công thức `max(0, z)`, hành vi ở miền âm (bị kẹp 0) và miền dương (độ dốc 1).
- **Câu hoàn chỉnh:** Hàm **[ReLU]** cho đầu ra `0` khi `z < 0` và giữ nguyên `z` khi `z > 0`. Nhờ điểm gấp tại `0`, nó tạo tính **[phi tuyến]** giữa các tầng, còn ở miền dương độ dốc luôn bằng **[1]**.
- **Thẻ từ nhiễu/đáp án:** `ReLU`, `K-Means`, `phi tuyến`, `bão hòa`, `1`, `−1`
- **Quy trình trực quan sau khi đúng:** z ≤ 0 -> h = 0, slope = 0 → z > 0 -> h = z, slope = 1 → Gấp khúc tạo hàm phi tuyến

## Chặng 4 · Ghép thẻ & Đúc kết
- **ReLU(z) = max(0, z):** Chặn mọi giá trị âm về 0, giữ nguyên phần dương
- **Độ dốc vùng dương:** Bằng 1 giúp gradient đi qua mượt khi nơron đang bật
- **Tác dụng xen kẽ:** Biến chuỗi nhiều tầng tuyến tính thành hàm uốn cong linh hoạt

### Ghi nhớ cốt lõi
- **Không có ReLU = 1 tầng:** Hai phép tuyến tính nối tiếp nhau vẫn chỉ là một phép tuyến tính.
- **Thưa tự nhiên:** Các nơron nhận z ≤ 0 cho đầu ra 0 thực sự, giúp biểu diễn gọn nhẹ.
- **Chú ý vùng chết:** Nếu nơron luôn nhận z < 0 cho mọi dữ liệu (dying ReLU), độ dốc = 0 khiến trọng số ngừng cập nhật.

> **Hàm kích hoạt ReLU:** `ReLU(z) = max(0, z) · độ dốc = 1 (z > 0), 0 (z < 0)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Giữa hai lớp nhân ma trận trong mỗi khối Transformer của **Mini-LLM**, tầng `MLP` luôn kẹp một hàm bẻ cong như **ReLU** hoặc `GELU` để mô hình hiểu được ngữ nghĩa phi tuyến phức tạp.
