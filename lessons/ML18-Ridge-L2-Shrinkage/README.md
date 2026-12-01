# ML18: Ridge (L2) & Shrinkage

- **Chương:** M4 · Đánh giá & Chính quy hóa
- **Mã bài tương tác:** `#ml18` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Train x=[−1,0,1], y=[1,3,5]. Objective=SSE+λw²; bias không bị phạt.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Coi `λ` như **thuế đánh vào độ to của trọng số**: thuế càng cao, máy càng ngại giữ trọng số `w` quá lớn nên **co gọn trọng số (Ridge L2)** lại cho đường dự đoán mượt mà (riêng `bias b` được miễn thuế!).
- **⚡ Nháp 10 giây:** Nếu tổng phạt là `Sai số + λ·w²` và ta vặn thuế `λ` lên cực lớn (`λ = 100`), trọng số `w` buộc phải chạy về gần con số nào? → *Đáp án:* **Co nhỏ dần về gần 0** (Vì `100·w²` quá đắt đỏ, máy buộc phải hạ **`w` về gần `0`** (hiệu ứng Shrinkage) để tổng phạt nhỏ xuống!)
- **Nhịp 1 (Linh (Quản lý)):** Ở bài trước ta thấy **Overfitting** xảy ra khi mô hình uốn lượn quá gắt — nghĩa là các trọng số `w` bị đẩy lên rất lớn để bám từng điểm nhiễu. Có cách nào "phanh" trọng số lại không?
  - *Ghi chú hình ảnh:* Nếu trọng số lớn bị phạt nặng, mô hình sẽ ưu tiên các đường mượt mà hơn.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Chính là **Ridge Regression (Phạt L2)**! Ta cộng thêm khoản phạt **`λ Σ wⱼ²`** vào hàm mục tiêu (`Objective = SSE + λ Σ wⱼ²`). Hệ số **`λ`** càng lớn, trọng số `w` càng bị **co nhỏ về gần `0` (shrinkage)** làm đường dự đoán phẳng dần — lưu ý ta **không phạt bias `b`**!
  - *Ghi chú hình ảnh:* Không phạt bias b để đường dự đoán vẫn dịch tự do theo mặt bằng giá chung.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Trong hàm mục tiêu Ridge `SSE + λ Σ wⱼ²`, khi bạn **tăng hệ số phạt `λ`** từ `0` lên rất lớn, trọng số `w` thay đổi thế nào?
  - [x] Co nhỏ dần về gần 0 **(ĐÁP ÁN ĐÚNG)**
  - [ ] Tăng vọt ra vô cực
  - [ ] Giữ nguyên không đổi
- **Giải thích tức thì (StepSolveCard):** Để giảm tổng `SSE + λw²` khi `λ` lớn, thuật toán buộc phải **co nhỏ `w` về gần `0`** (hiệu ứng **shrinkage**) làm đường thẳng phẳng dần!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Thêm phạt λw² để co nhỏ trọng số chống Overfitting
- **Hướng dẫn thao tác:** Kéo **Lambda `λ`** từ `0` lên `10` để nhìn đường hồi quy phẳng dần lại, trọng số `w` co nhỏ và `SSE` trên tập Train tăng nhẹ.
- **Kịch bản `1. Không phạt (λ = 0)`:** Đặt λ = 0 (hồi quy thường, w = 2.0)
  - *Phản hồi mô phỏng:* Khi `λ = 0`, `w = 2.0` khớp khít `SSE = 0.0` qua 3 điểm Train.
- **Kịch bản `2. Phạt mạnh (λ = 8)`:** Tăng λ ≥ 6.0 để thấy hiệu ứng shrinkage co w xuống
  - *Phản hồi mô phỏng:* Khi `λ = 8`, `w = 4 / (2 + 8) = 0.4` — đường thẳng nằm ngang dần, còn `bias b = 3` vẫn giữ nguyên!
- **Tổng kết trực quan (StepSolveCard):** **Thấy rõ cơ chế Shrinkage (co trọng số) của Ridge L2** — Ridge đánh đổi một chút sai số trên tập Train (`SSE` tăng nhẹ) để đổi lấy mô hình mượt hơn, trọng số nhỏ hơn và chống overfitting tốt hơn.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ thành phần nào bị bình phương để phạt, thành phần nào được miễn phạt, và chọn giá trị λ qua tập dữ liệu nào.
- **Câu hoàn chỉnh:** Ridge cộng thêm `λΣw²` để **[co nhỏ (shrinkage)]** các trọng số lớn, giúp chống overfitting. Ta **[không phạt]** hệ số tự do `bias`, và chọn giá trị `λ` tốt nhất thông qua **[tập validation]**.
- **Thẻ từ nhiễu/đáp án:** `co nhỏ (shrinkage)`, `phóng đại`, `không phạt`, `phạt gấp đôi`, `tập validation`, `tập test`
- **Quy trình trực quan sau khi đúng:** Cộng phạt λΣw² → Miễn phạt bias b → Chọn λ bằng Validation

## Chặng 4 · Ghép thẻ & Đúc kết
- **Shrinkage (L2):** Co nhỏ độ lớn trọng số về gần 0 để đường dự đoán bớt gắt
- **Không phạt bias b:** Để mô hình tự do dịch theo mức trung bình dữ liệu
- **Chọn λ quá lớn:** Ép w ≈ 0 gây underfitting nghiêm trọng

### Ghi nhớ cốt lõi
- **Cần chuẩn hóa trước Ridge:** Vì L2 phạt bình phương w², các cột phải cùng thang đo để mức phạt công bằng.
- **Đánh đổi Bias–Variance:** Tăng λ làm tăng nhẹ bias (lệch Train) nhưng giảm mạnh variance (độ nhạy nhiễu).
- **Khác với L1 (Lasso):** L2 co trọng số về gần 0 (ít khi triệt tiêu đúng bằng 0), rất mượt và dễ giải nghiệm.

> **Hàm mục tiêu Ridge Regression:** `Objective = SSE + λ Σ wⱼ²  (không phạt bias b)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Chữ **`W`** trong trình tối ưu **`AdamW`** nổi tiếng của mọi LLM (bao gồm **Mini-LLM**) chính là **Weight Decay / phạt L2**: luôn âm thầm kéo nhẹ các trọng số lớn về vừa phải!
