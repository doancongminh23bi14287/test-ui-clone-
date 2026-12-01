# ML08: Đặc trưng đa thức & Overfitting

- **Chương:** M2 · Hồi quy & Tối ưu hóa
- **Mã bài tương tác:** `#ml08` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Đầu vào x là diện tích đã quy đổi theo đơn vị minh họa. Model ŷ=1+x+c×x².

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Giống parabol `y = ax² + bx + c` học ở Toán lớp 10: ta giữ nguyên bộ máy tính đường thẳng, chỉ tạo thêm **1 cột mới `x²`** từ `x` là máy vẽ được đường cong ngay!
- **Nhịp 1 (Linh (Quản lý)):** Đôi khi giá trị thực tế **uốn cong** chứ không đi thẳng! Nếu chỉ dùng `x`, mô hình tuyến tính đành chịu bó tay trước đường cong.
  - *Ghi chú hình ảnh:* Khi mối quan hệ có dạng cong, một đường thẳng sẽ bị thiếu độ khớp (underfit).
- **Nhịp 2 (Bạn (Trợ lý ML)):** Mẹo rất hay: ta tạo thêm cột **`x²`** từ chính `x` (`φ(x) = [1, x, x²]`). Mô hình vẫn tuyến tính theo **trọng số**, nhưng đồ thị theo `x` uốn cong mượt mà! Dù vậy, nâng bậc quá cao (`x⁵, x¹⁰`) dễ học vẹt nhiễu (**overfitting**).
  - *Ghi chú hình ảnh:* Thử kéo hệ số c của x² bên cạnh để thấy đường thẳng biến thành parabol.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Nếu ta nâng bậc đa thức lên quá cao (như bậc `15` cho vài điểm dữ liệu), rủi ro lớn nhất là gì?
  - [x] Học vẹt nhiễu dữ liệu **(ĐÁP ÁN ĐÚNG)**
  - [ ] Đường luôn nằm ngang
  - [ ] Mất sạch dữ liệu train
- **Giải thích tức thì (StepSolveCard):** Đa thức bậc quá cao uốn lượn gắt qua từng điểm nhiễu trong tập Train (**overfitting**), dẫn đến dự đoán tệ trên dữ liệu mới.

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Mở rộng đặc trưng phi tuyến: φ(x) = [1, x, x²]
- **Hướng dẫn thao tác:** Kéo hệ số `c` của cột `x²` từ âm sang dương để xem độ cong đổi chiều, và so sánh bậc thẳng (`c = 0`) với bậc cong.
- **Kịch bản `1. Đường thẳng (c = 0)`:** Đưa c về 0 (trở lại đường thẳng bậc 1)
  - *Phản hồi mô phỏng:* Khi `c = 0`, cột `x²` không đóng góp — đồ thị phẳng băng thành đường thẳng!
- **Kịch bản `2. Uốn cong mạnh (c = 1.8)`:** Tăng c ≥ 1.5 để thấy đường parabol bẻ cong rõ rệt
  - *Phản hồi mô phỏng:* Cột `x²` khuếch đại các giá trị ở hai đầu `x = ±2`, tạo đường cong chữ U rõ rệt!
- **Tổng kết trực quan (StepSolveCard):** **Hiểu cách cột đa thức tạo đường cong từ mô hình tuyến tính** — Mở rộng đặc trưng (`basis expansion`) biến bài toán cong thành tuyến tính trên không gian đặc trưng mới `[1, x, x²]`, nhưng cần kiểm tra trên tập validation để tránh bậc quá cao.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Phân biệt giữa việc dùng thêm cột lũy thừa để bẻ cong đường dự đoán với nguy cơ uốn quá mức trên tập huấn luyện.
- **Câu hoàn chỉnh:** Tạo thêm các cột `x², x³` từ `x` gọi là **[mở rộng đặc trưng]**. Thêm cột bậc cao giúp giảm lỗi trên Train nhưng nếu quá tay sẽ gây **[overfitting]**; ta chọn bậc hợp lý nhờ **[tập validation]**.
- **Thẻ từ nhiễu/đáp án:** `mở rộng đặc trưng`, `xóa đặc trưng`, `overfitting`, `data leakage`, `tập validation`, `tập train`
- **Quy trình trực quan sau khi đúng:** Tạo cột x²..xᵈ → Cẩn thận Overfitting → Chọn bậc bằng Validation

## Chặng 4 · Ghép thẻ & Đúc kết
- **φ(x) = [1, x, x²]:** Biểu diễn đầu vào bằng các lũy thừa để mô hình biểu diễn đường cong
- **Overfitting bậc cao:** Đường lượn bám sát nhiễu Train nhưng đoán sai dữ liệu mới
- **Chọn bậc bằng Validation:** Không chỉ chọn bậc có sai số Train nhỏ nhất

### Ghi nhớ cốt lõi
- **Tuyến tính theo tham số:** Mô hình w₀ + w₁x + w₂x² vẫn dùng được hồi quy tuyến tính nhờ coi x² như một cột mới.
- **Con dao hai lưỡi:** Bậc thấp dễ underfit (thiếu khớp); bậc quá cao dễ overfit (khớp cả nhiễu).
- **Kiểm chứng ngoài mẫu:** Luôn kiểm tra độ cong tối ưu bằng tập Validation độc lập.

> **Mở rộng đặc trưng đa thức bậc d:** `φ(x) = [1, x, x², …, xᵈ]`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Tương tự, **Mini-LLM** dùng tầng `MLP` mở rộng đặc trưng để hiểu ngữ cảnh phi tuyến phức tạp, nhưng phải kìm bằng **Weight Decay** kẻo **học vẹt (overfitting)** câu mẫu!
