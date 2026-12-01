# ML07: Hồi quy đa biến & Normal Equations

- **Chương:** M2 · Hồi quy & Tối ưu hóa
- **Mã bài tương tác:** `#ml07` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Căn A [40 m²,2 phòng], B [60,3], C [80,3]. Model giả lập: 20×diện tích + trọng_số_phòng×phòng + bias.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Giống hàm bậc nhất lớp 9–10 `y = ax + b`, nay ta ghép thêm cột mới: `Giá = w₁·Diện tích + w₂·Số phòng + b`. Hệ số `w` nhân riêng vào từng cột, còn **bias b** nâng giá nền chung cho mọi căn.
- **⚡ Nháp 10 giây:** Cho công thức `ŷ = 20·(Diện tích) + 100·(Phòng) + 500`. Nếu tăng **thêm 1 phòng** (giữ nguyên diện tích), giá dự đoán cộng thêm bao nhiêu? → *Đáp án:* **+100 triệu** (Cột Số phòng nhân với trọng số `100`, nên thêm 1 phòng giúp giá cộng thêm đúng **`100 triệu`**!)
- **Nhịp 1 (Linh (Quản lý)):** Định giá nhà chỉ nhìn mỗi **Diện tích** thì chưa đủ — cùng `60 m²`, nhà **3 phòng** đắt hơn nhà **1 phòng**! Ta cần ghép nhiều cột đặc trưng vào **`ŷ = Xw + b`**.
  - *Ghi chú hình ảnh:* Mỗi cột đặc trưng có một trọng số w riêng; cộng thêm bias b làm giá nền chung.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Thay vì dò từng bước như Gradient Descent, với bảng nhỏ ta dùng **công thức giải thẳng trên bảng số** (Normal Equations) qua `solve` hoặc `lstsq` để tìm một phát ra ngay bộ `(w, b)` tốt nhất!
  - *Ghi chú hình ảnh:* Thay đổi trọng số phòng và bias bên cạnh để quan sát sự khác nhau giữa nhân cột và dịch đều.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Nếu giữ nguyên diện tích và trọng số phòng, tăng **bias `b`** thêm `200 triệu` làm giá dự đoán các căn thay đổi ra sao?
  - [x] Tăng đều thêm 200 triệu **(ĐÁP ÁN ĐÚNG)**
  - [ ] Chỉ tăng nhà nhiều phòng
  - [ ] Không đổi giá căn nào
- **Giải thích tức thì (StepSolveCard):** `bias b` cộng thẳng vào mọi mẫu như một mức nền chung, nên toàn bộ giá dự đoán đều tịnh tiến lên `200 triệu`.

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Mô hình nhiều đặc trưng: ŷ = Xw + b
- **Hướng dẫn thao tác:** Thử đổi cả **Trọng số phòng** và **Bias `b`**, hoặc bấm 2 kịch bản mẫu để phân biệt tác động lên từng căn nhà.
- **Kịch bản `1. Tăng trọng số phòng lên 250`:** Thử tăng trọng số phòng (nhà nhiều phòng tăng mạnh hơn)
  - *Phản hồi mô phỏng:* Căn **B và C (3 phòng)** tăng thêm `450 triệu`, nhiều hơn căn **A (2 phòng)** chỉ tăng `300 triệu`!
- **Kịch bản `2. Tăng Bias b lên 850`:** Thử đổi Bias b (mọi nhà dịch cùng một lượng)
  - *Phản hồi mô phỏng:* Tăng `b` làm **mọi căn nhà đều cộng thêm đúng một lượng bằng nhau**, không phân biệt số phòng!
- **Tổng kết trực quan (StepSolveCard):** **Phân biệt rõ vai trò Trọng số cột w và Bias b** — Trọng số `wⱼ` nhân với đặc trưng tương ứng nên tác động mạnh hơn lên mẫu có giá trị cột đó lớn; còn `b` dịch chuyển toàn bộ đường dự đoán.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ cách ghép cột số 1 vào ma trận để biểu diễn mức nền `b`, và khi ma trận suy biến không nghịch đảo được thì dùng hàm giải bình phương tối thiểu nào.
- **Câu hoàn chỉnh:** Để gộp hệ số chặn `b` vào `X̃θ`, ta thêm một cột **[toàn số 1]**. Công thức Normal Equations tìm nghiệm tối ưu theo **[bình phương tối thiểu]**; nếu ma trận gần suy biến nên dùng **[lstsq]** thay vì nghịch đảo trực tiếp.
- **Thẻ từ nhiễu/đáp án:** `toàn số 1`, `toàn số 0`, `bình phương tối thiểu`, `phân cụm cứng`, `lstsq`, `argmax`
- **Quy trình trực quan sau khi đúng:** Thêm cột 1 vào X̃ → Tối ưu bình phương sai số → Dùng lstsq khi cần

## Chặng 4 · Ghép thẻ & Đúc kết
- **ŷ = Xw + b:** Nhân từng đặc trưng với trọng số riêng rồi cộng mức nền b
- **Cột bias toàn 1:** Gộp b vào vector tham số θ để giải bằng đại số ma trận
- **lstsq vs inv:** Giải nghiệm ổn định số học khi ma trận XᵀX kém điều kiện

### Ghi nhớ cốt lõi
- **Thứ tự cột cố định:** Thứ tự các cột trong X phải khớp tuyệt đối với thứ tự phần tử trong vector w.
- **Bias vs Weight:** w quyết định độ nhạy theo từng đặc trưng; b nâng hoặc hạ mặt bằng dự đoán chung.
- **Giải nghiệm giải tích:** Normal Equations giải trực tiếp không cần learning rate, nhưng tốn kém khi số đặc trưng d rất lớn.

> **Mô hình tuyến tính đa biến:** `ŷ = w₁x₁ + w₂x₂ + … + b · (giải 1 phát bằng lstsq)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Mỗi tầng tuyến tính (`Linear Layer: Xw + b`) bên trong **Mini-LLM** thực chất làm đúng phép nhân nhiều cột đầu vào với ma trận trọng số rồi cộng thêm **bias b** như vậy!
