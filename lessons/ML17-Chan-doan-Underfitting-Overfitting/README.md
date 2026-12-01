# ML17: Chẩn đoán Underfitting & Overfitting

- **Chương:** M4 · Đánh giá & Chính quy hóa
- **Mã bài tương tác:** `#ml17` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Bảng loss minh họa đã có: bậc [1,2,5], train [8,3,1], validation [9,4,12]. Không huấn luyện trong mẫu này.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Nhìn 2 đường **Train vs Validation** như so điểm làm bài ở nhà và thi thử: ở nhà `1` lỗi mà thi thử `12` lỗi là **học vẹt (**Overfit**)**; cả hai cùng cao là **chưa hiểu bài (Underfit)**!
- **Nhịp 1 (Linh (Quản lý)):** Mình thử 3 mô hình **Bậc 1, Bậc 2, Bậc 5**. Mô hình Bậc 5 có **Train Loss chỉ còn `1`** — thấp nhất luôn! Vậy mình chọn ngay Bậc 5 đúng không?
  - *Ghi chú hình ảnh:* Cẩn thận: Train Loss thấp chưa chắc là mô hình tốt nhất trên dữ liệu chưa thấy.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Khoan đã! Nhìn thêm **Validation Loss** kìa:
• **Bậc 1**: Train `8`, Val `9` → cả hai cùng cao (**Underfitting** — mô hình quá ngây thơ).
• **Bậc 5**: Train `1`, Val vọt lên `12` → hố ngăn cách cực lớn (**Overfitting** — học vẹt nhiễu).
• **Bậc 2**: Train `3`, Val `4` (thấp nhất) → **Khớp vừa đẹp**!
  - *Ghi chú hình ảnh:* Luôn chọn ứng viên dựa vào điểm thấp nhất của đường Validation Loss.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Một mô hình có **Train Loss = `1` (rất thấp)** nhưng **Validation Loss = `12` (rất cao)**. Mô hình này đang bị bệnh gì?
  - [x] Overfitting (quá khớp) **(ĐÁP ÁN ĐÚNG)**
  - [ ] Underfitting (thiếu khớp)
  - [ ] Đạt trạng thái lý tưởng
- **Giải thích tức thì (StepSolveCard):** Lỗi trên sách ôn rất thấp (`1`) nhưng làm bài thi thử sai nặng (`12`) là dấu hiệu kinh điển của **Overfitting**!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** So sánh đường cong Train Loss vs Validation Loss theo độ phức tạp
- **Hướng dẫn thao tác:** Chuyển lần lượt qua **3 ứng viên (Bậc 1, Bậc 2, Bậc 5)** để quan sát khoảng cách giữa đường Train và đường Validation!
- **Kịch bản `1. Thử Bậc 5 (Overfitting)`:** Xem ứng viên 3 (Bậc 5): Train=1 nhưng Val=12
  - *Phản hồi mô phỏng:* Hố ngăn cách `Val − Train = 11`! Mô hình học vẹt tập Train nên sang Validation sai thê thảm.
- **Kịch bản `2. Chọn Bậc 2 (Tối ưu)`:** Xem ứng viên 2 (Bậc 2): Validation Loss thấp nhất (4)
  - *Phản hồi mô phỏng:* **Bậc 2** đạt `Validation Loss = 4` (thấp nhất trong 3 ứng viên) — điểm cân bằng ngọt ngào!
- **Tổng kết trực quan (StepSolveCard):** **Chẩn đoán được 3 trạng thái: Underfit, Vừa đẹp, Overfit** — Đừng chọn cấu hình chỉ vì Train Loss đẹp nhất — điểm ngọt tối ưu nằm tại đáy của đường Validation Loss.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Phân biệt hai thái cực: cả Train & Val đều cao vs Train rất thấp nhưng Val lại tăng vọt.
- **Câu hoàn chỉnh:** Khi cả Train và Validation loss đều cao, mô hình bị **[underfitting]**; khi Train rất thấp nhưng Validation vọt cao là **[overfitting]**. Ta chọn cấu hình có điểm thấp nhất trên **[tập validation]**.
- **Thẻ từ nhiễu/đáp án:** `underfitting`, `overfitting`, `data leakage`, `tập validation`, `tập train`, `tập test`
- **Quy trình trực quan sau khi đúng:** Train & Val cao → Underfit → Train thấp, Val cao → Overfit → Chốt đáy Validation

## Chặng 4 · Ghép thẻ & Đúc kết
- **Underfitting:** Mô hình quá đơn giản nên lỗi cao trên cả Train lẫn Validation
- **Overfitting:** Học vẹt nhiễu Train khiến khoảng cách Val − Train phình to
- **Đáy Validation Loss:** Điểm chọn cấu hình mô hình cân bằng tổng quát tốt nhất

### Ghi nhớ cốt lõi
- **Không nhìn Train đơn độc:** Tăng độ phức tạp luôn làm Train Loss giảm nhưng có thể phá hỏng khả năng tổng quát.
- **Chữa Underfit vs Overfit:** Underfit cần tăng độ phức tạp/thêm đặc trưng; Overfit cần thêm dữ liệu, giảm bậc hoặc thêm chính quy hóa.
- **Giữ nguyên Test cuối:** Dùng Validation để chọn bậc/siêu tham số, không nhìn Test nhiều lần để điều chỉnh.

> **Nguyên tắc chọn cấu hình mô hình:** `Chọn cấu hình* = (điểm có Validation Loss thấp nhất)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Đây chính là la bàn khi bạn fine-tune **Mini-LLM**: luôn vẽ 2 đường `Train Loss` và `Val Loss` song song; thấy `Val Loss` bắt đầu nhích lên thì dừng lưu bản tốt nhất (`Early Stopping`)!
