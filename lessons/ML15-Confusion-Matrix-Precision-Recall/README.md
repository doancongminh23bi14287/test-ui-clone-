# ML15: Confusion Matrix, Precision & Recall

- **Chương:** M4 · Đánh giá & Chính quy hóa
- **Mã bài tương tác:** `#ml15` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Bốn xác suất [0,2;0,4;0,6;0,8], nhãn thật [0,1,0,1]. Dương nghĩa là bán trong tháng.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Mẹo nhớ siêu nhanh: **Precision** hỏi *"Trong số máy BÁO ĐỘNG, trúng thật bao nhiêu?"*; còn **Recall** hỏi *"Trong toàn bộ CA THẬT, máy bắt được bao nhiêu?"*
- **Nhịp 1 (Linh (Quản lý)):** Trong bài toán phân loại (như phát hiện email rác hay chẩn đoán bệnh), chỉ đếm tỷ lệ đoán đúng chung chung (**Accuracy**) có thể đánh lừa! Ví dụ 99% dân khỏe mạnh: cứ đoán "ai cũng khỏe" đã đúng 99% mà lại bỏ sót hết người bệnh!
  - *Ghi chú hình ảnh:* Ta cần mổ xẻ 4 ô của Ma trận nhầm lẫn (TP, FP, FN, TN).
- **Nhịp 2 (Bạn (Trợ lý ML)):** Hai chỉ số quan trọng nhất trả lời 2 câu hỏi khác nhau:
• **Precision (`TP / (TP + FP)`)**: Trong các ca ta bấm còi báo động, có bao nhiêu ca **đúng thật** (tránh báo nhầm)?
• **Recall (`TP / (TP + FN)`)**: Trong toàn bộ ca dương thật ngoài đời, ta **bắt được** bao nhiêu ca (tránh bỏ sót)?
  - *Ghi chú hình ảnh:* Hãy nhìn bảng 2×2 bên trái khi hạ hoặc nâng ngưỡng threshold.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Khi sàng lọc **ung thư (bỏ sót người bệnh cực kỳ nguy hiểm)**, ta ưu tiên giữ chỉ số nào thật cao để tránh `False Negative`?
  - [x] Ưu tiên Recall cao **(ĐÁP ÁN ĐÚNG)**
  - [ ] Chỉ cần Accuracy cao
  - [ ] Luôn ép Recall bằng 0
- **Giải thích tức thì (StepSolveCard):** **Recall = TP / (TP + FN)** đo khả năng không bỏ sót ca bệnh thật; giảm `FN` đồng nghĩa giữ `Recall` thật cao!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Ma trận nhầm lẫn 2×2: Báo nhầm (FP) vs Bỏ sót (FN)
- **Hướng dẫn thao tác:** Kéo **Threshold `t`** từ thấp (`0.15`) lên cao (`0.75`) để xem 4 ô `TP, FP, FN, TN` nhảy số và sự đánh đổi giữa **Precision** và **Recall**.
- **Kịch bản `1. Hạ ngưỡng bắt hết (t = 0.25)`:** Hạ ngưỡng t ≤ 0.30 để đạt Recall = 1.0 (không bỏ sót)
  - *Phản hồi mô phỏng:* Recall đạt `1.0` (bắt sạch cả 2 ca thật), nhưng xuất hiện `1` ca báo nhầm (`FP = 1`) làm Precision giảm còn `0.67`!
- **Kịch bản `2. Nâng ngưỡng cho chắc (t = 0.70)`:** Nâng ngưỡng t ≥ 0.70 để đạt Precision = 1.0
  - *Phản hồi mô phỏng:* Precision đạt `1.0` (không báo nhầm ai), nhưng bị **bỏ sót `1` ca thật (`FN = 1`)** làm Recall tụt còn `0.50`!
- **Tổng kết trực quan (StepSolveCard):** **Thấy rõ sự đánh đổi (Trade-off) Precision ↔ Recall** — Hạ ngưỡng giúp kéo Recall lên nhưng tăng báo nhầm (FP); nâng ngưỡng giúp kéo Precision lên nhưng tăng bỏ sót (FN).

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Đối chiếu mẫu số của Precision (tất cả ca đoán dương) và mẫu số của Recall (tất cả ca thực tế dương).
- **Câu hoàn chỉnh:** Chỉ số đo tỷ lệ đoán đúng trong số các ca mô hình báo dương (`TP/(TP+FP)`) là **[Precision]**; chỉ số đo tỷ lệ bắt trúng trên toàn bộ ca dương thật (`TP/(TP+FN)`) là **[Recall]**. Trung bình điều hòa kết hợp cả hai là **[F1-score]**.
- **Thẻ từ nhiễu/đáp án:** `Precision`, `Recall`, `F1-score`, `MSE`, `Specificity`, `Accuracy`
- **Quy trình trực quan sau khi đúng:** Giảm FP → tăng Precision → Giảm FN → tăng Recall → Cân bằng → F1-score

## Chặng 4 · Ghép thẻ & Đúc kết
- **Precision = TP / (TP+FP):** Độ tinh khiết của báo động: báo 10 lần trúng mấy lần
- **Recall = TP / (TP+FN):** Độ phủ: có 10 ca thật thì bắt được mấy ca
- **F1 = 2PR / (P+R):** Trung bình điều hòa cân bằng giữa Precision và Recall

### Ghi nhớ cốt lõi
- **Không lệ thuộc Accuracy:** Khi dữ liệu mất cân bằng lớp (99% vs 1%), Accuracy cao chưa chắc mô hình hữu ích.
- **Nhìn 4 ô ma trận:** Phân biệt rõ FP (báo động giả) và FN (bỏ sót mục tiêu thật).
- **Ngưỡng điều chỉnh cân bằng:** Đổi threshold giúp xoay trục ưu tiên Precision hay Recall theo bài toán.

> **Precision, Recall & F1-score:** `P = TP/(TP+FP) · R = TP/(TP+FN) · F1 = 2PR/(P+R)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Khi gắn bộ lọc an toàn (`Guardrail`) cho **Mini-LLM** phát hiện câu hỏi độc hại, bạn cũng chỉnh ngưỡng để cân bằng **Precision** (tránh chặn nhầm người dùng thường) và **Recall** (không bỏ sót nội dung xấu)!
