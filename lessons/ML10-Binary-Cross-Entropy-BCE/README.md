# ML10: Binary Cross-Entropy (BCE)

- **Chương:** M3 · Phân loại & Tối ưu bậc 2
- **Mã bài tương tác:** `#ml10` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Một hồ sơ có nhãn thật y=1: căn nhà đã bán được. Bạn điều chỉnh xác suất dự đoán.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Chỉ cần nhớ quy tắc chấm điểm phạt khi nhãn thật là `1`: đoán gần `100%` bị phạt gần `0`; đoán tự tin sai gần `0%` thì điểm phạt `−ln(p)` vọt lên cực lớn!
- **⚡ Nháp 10 giây:** Biết `−ln(0.5) ≈ 0.69` và `−ln(0.1) ≈ 2.30`. Với ca có nhãn thật `y = 1`, khi xác suất máy đoán tụt từ `0.5` xuống `0.1`, điểm phạt **BCE** đổi thế nào? → *Đáp án:* **Tăng vọt hơn gấp 3 lần (0.69 → 2.30)** (Càng đoán sai một cách chắc nịch (`p` nhỏ sát 0), hàm `−ln(p)` phạt càng gắt để buộc máy phải sửa sai ngay!)
- **Nhịp 1 (Linh (Quản lý)):** Với dự đoán xác suất `0..1`, tại sao không dùng bình phương sai số `(p − y)²` như hồi quy mà lại phải dùng **Cross-Entropy (`−ln(p)`)**?
  - *Ghi chú hình ảnh:* Khi xác suất dự đoán gần 0 cho một ca có nhãn thật y = 1, mức phạt phải tăng cực gắt.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Vì đường cong **`−ln(p)`** tạo hàm lồi đẹp cho xác suất và **phạt cực nặng khi mô hình tự tin sai** (ví dụ nhà thực tế ĐÃ BÁN `y=1` nhưng mô hình lại đoán chắc nịch xác suất `p = 0.01`)!
  - *Ghi chú hình ảnh:* Nhìn đường cong dốc đứng sát p = 0 bên trái: càng sát 0, loss vọt lên rất cao.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Một căn nhà thực tế **đã bán (`y = 1`)**. Trường hợp nào khiến hàm mất mát BCE phạt **nặng nhất**?
  - [ ] Đoán chắc bán với p = 0.99
  - [ ] Đoán lấp lửng với p = 0.50
  - [x] Đoán chắc không bán p = 0.01 **(ĐÁP ÁN ĐÚNG)**
- **Giải thích tức thì (StepSolveCard):** Khi `y = 1`, BCE là `−ln(p)`. Với `p = 0.01`, `−ln(0.01) ≈ 4.61` — phạt cực nặng lỗi **tự tin nhưng đoán ngược**!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Hàm phạt logarit cho bài toán phân loại: −ln(p)
- **Hướng dẫn thao tác:** Kéo thanh **Xác suất `p`** tiến gần về `0.01` và `0.99` để xem tốc độ tăng vọt của hàm phạt logarit `−ln(p)`.
- **Kịch bản `1. Tự tin sai (p = 0.02)`:** Kéo p ≤ 0.05 để thấy BCE vọt lên trên 3.0
  - *Phản hồi mô phỏng:* Với `p = 0.02` khi nhãn thật là `1`, `BCE = −ln(0.02) = 3.91` — cảnh báo cực mạnh!
- **Kịch bản `2. Tự tin đúng (p = 0.95)`:** Kéo p ≥ 0.95 để đưa BCE tiến sát 0
  - *Phản hồi mô phỏng:* Khi đoán đúng `p = 0.95`, `BCE = −ln(0.95) = 0.051` — gần như không bị phạt!
- **Tổng kết trực quan (StepSolveCard):** **Thấy rõ sức mạnh phạt lỗi "tự tin sai" của Log Loss** — Hàm `−ln(p)` tạo độ dốc cực lớn khi `p → 0` (với `y=1`), giúp Gradient Descent nhanh chóng sửa những dự đoán tự tin sai lầm.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ đầu vào của hàm BCE phải là xác suất (không phải nhãn 0/1 đã cắt ngưỡng) và tránh lấy log của 0.
- **Câu hoàn chỉnh:** Hàm BCE nhận đầu vào là **[xác suất p]** chứ không phải nhãn cứng 0/1. Khi `y = 1` mà mô hình đoán `p` gần `0`, loss sẽ **[vọt lên rất lớn]**; trong code cần kẹp `p` tránh đúng bằng `0` vì **[ln(0)]** không xác định.
- **Thẻ từ nhiễu/đáp án:** `xác suất p`, `nhãn cứng 0/1`, `vọt lên rất lớn`, `bằng 0`, `ln(0)`, `căn bậc hai`
- **Quy trình trực quan sau khi đúng:** Nhận xác suất p → Phạt nặng khi tự tin sai → Kẹp p tránh ln(0)

## Chặng 4 · Ghép thẻ & Đúc kết
- **BCE (khi y=1) = −ln(p):** Phạt nhẹ khi p gần 1 và phạt cực nặng khi p gần 0
- **Đầu vào của BCE:** Xác suất p từ Sigmoid, không phải nhãn 0/1 sau threshold
- **Ổn định số học (clip):** Giữ p trong [ε, 1−ε] để tránh lỗi tính log(0)

### Ghi nhớ cốt lõi
- **Phạt bất đối xứng thông minh:** Sai lầm tự tin bị phạt theo đường log tăng vọt, giúp tối ưu phân loại hiệu quả.
- **Hai nhánh y=1 và y=0:** −[y·ln(p) + (1−y)·ln(1−p)] tự động chọn nhánh đúng với nhãn thật.
- **Không dùng nhãn sau ngưỡng:** Nếu truyền 0/1 sau threshold vào BCE, ta mất hoàn toàn thông tin độ tự tin và đạo hàm.

> **Binary Cross-Entropy Loss:** `BCE = −mean[y·ln(p) + (1−y)·ln(1−p)]`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** **Cross-Entropy (`−ln p`)** chính là hàm phạt mặc định để **huấn luyện mọi Mini-LLM**: mỗi khi mô hình gán xác suất thấp cho từ đúng tiếp theo, điểm phạt `−ln(p)` lập tức kéo trọng số sửa lại!
