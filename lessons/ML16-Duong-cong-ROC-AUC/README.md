# ML16: Đường cong ROC & AUC

- **Chương:** M4 · Đánh giá & Chính quy hóa
- **Mã bài tương tác:** `#ml16` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Nhãn thật [1,0,1,0], score [0,9;0,7;0,6;0,2]. Hai lớp có hai mẫu mỗi lớp.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Hãy tưởng tượng hạ thanh chắn kiểm tra từ trên xuống: **TPR** là % ca thật bắt được, **FPR** là % ca vô tội bị giữ nhầm — đường **ROC** nối tất cả mọi nấc ngưỡng lại!
- **⚡ Nháp 10 giây:** Nếu ta đặt ngưỡng bằng `0.0` (máy báo Dương cho TẤT CẢ mọi người), tọa độ `(FPR, TPR)` trên biểu đồ ROC nằm ở góc nào? → *Đáp án:* **(1, 1) — bắt đủ 100% ca thật nhưng báo nhầm 100% ca âm** (Gán nhãn 1 hết đồng nghĩa bắt hết ca dương (`TPR = 1`), nhưng cũng báo nhầm sạch ca âm (`FPR = 1`) → góc `(1, 1)`!)
- **Nhịp 1 (Linh (Quản lý)):** Ở bài trước, mỗi ngưỡng `threshold` cho một cặp tỷ lệ đúng/nhầm khác nhau. Làm sao đánh giá **bản thân bộ chấm điểm của mô hình có giỏi phân biệt hai lớp không** trên MỌI ngưỡng cùng lúc?
  - *Ghi chú hình ảnh:* Ta cần vẽ đồ thị nối các cặp (FPR, TPR) khi quét threshold từ 1 xuống 0.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Đó là **đường cong ROC**! Trục dọc là **TPR** (tỷ lệ bắt đúng dương thật = Recall), trục ngang là **FPR** (tỷ lệ báo nhầm âm thật). Đường càng ôm sát **góc trên-trái `(0, 1)`** (diện tích **AUC** gần `1.0`), mô hình càng tách bạch hai lớp xuất sắc!
  - *Ghi chú hình ảnh:* Đường chéo (0,0)→(1,1) có AUC = 0.5 tương đương tung đồng xu ngẫu nhiên.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Điểm lý tưởng tuyệt đối trên đồ thị ROC (`100%` bắt đúng ca dương và `0%` báo nhầm ca âm) nằm ở tọa độ góc nào?
  - [x] Góc trên-trái (FPR=0, TPR=1) **(ĐÁP ÁN ĐÚNG)**
  - [ ] Góc dưới-phải (1, 0)
  - [ ] Chính giữa (0.5, 0.5)
- **Giải thích tức thì (StepSolveCard):** Ta muốn **TPR cao nhất (`1`)** và **FPR thấp nhất (`0`)**, tức là góc **trên-trái `(0, 1)`**!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Toàn cảnh mọi ngưỡng: TPR (bắt đúng) vs FPR (báo nhầm)
- **Hướng dẫn thao tác:** Kéo **Threshold `t`** từ `0.95` hạ dần xuống `0.15` để thấy chấm tím trượt dọc theo đường ROC từ gốc `(0,0)` tới `(1,1)`!
- **Kịch bản `1. Ngưỡng cao (t = 0.80)`:** Thử ngưỡng cao t ≥ 0.75 (nằm ở vùng FPR = 0)
  - *Phản hồi mô phỏng:* Ở `t = 0.80`, chưa có ca âm nào bị báo nhầm (`FPR = 0`) nhưng mới bắt được nửa số ca dương (`TPR = 0.5`).
- **Kịch bản `2. Ngưỡng quét hết (t = 0.25)`:** Hạ ngưỡng t ≤ 0.30 (đạt TPR = 1.0)
  - *Phản hồi mô phỏng:* Ở `t = 0.25`, bắt trọn `TPR = 1.0` nhưng kéo theo báo nhầm `FPR = 0.5` — chấm trượt lên nửa trên của ROC!
- **Tổng kết trực quan (StepSolveCard):** **Hiểu bản chất đường cong ROC và diện tích AUC** — Mỗi ngưỡng là một chấm trên đường ROC. `AUC` đo xác suất mô hình xếp điểm 1 ca dương ngẫu nhiên cao hơn 1 ca âm ngẫu nhiên.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ trục hoành là tỷ lệ báo nhầm trên lớp âm (FPR) và đường ROC không tự chọn giúp bạn con số threshold nào.
- **Câu hoàn chỉnh:** Trên đồ thị ROC, trục đứng là `TPR` còn trục ngang là **[FPR]**. Diện tích dưới đường cong gọi là **[AUC]** (mô hình ngẫu nhiên đạt `0.5`); tuy nhiên ROC không tự thay ta chọn **[ngưỡng threshold]** triển khai thực tế.
- **Thẻ từ nhiễu/đáp án:** `FPR`, `RMSE`, `AUC`, `SSE`, `ngưỡng threshold`, `learning rate`
- **Quy trình trực quan sau khi đúng:** Quét threshold → Đường ROC → Tính diện tích AUC → Chọn điểm cắt theo nghiệp vụ

## Chặng 4 · Ghép thẻ & Đúc kết
- **TPR vs FPR:** Tỷ lệ bắt đúng lớp dương vs tỷ lệ báo nhầm trên lớp âm
- **AUC ∈ [0, 1]:** 0.5 là đoán mò; càng gần 1.0 phân tách hai lớp càng tốt
- **Giới hạn của ROC:** Chỉ đánh giá năng lực xếp hạng, chưa tự chốt ngưỡng cắt cuối cùng

### Ghi nhớ cốt lõi
- **Bất biến theo ngưỡng:** ROC vẽ bức tranh toàn cảnh cho mọi threshold từ 1 xuống 0.
- **Cần cả hai lớp:** Không tính được FPR/TPR nếu tập kiểm định chỉ có 1 nhãn duy nhất.
- **So sánh đa mô hình:** Đường ROC nào nằm hẳn phía trên-trái hơn sẽ cho AUC lớn hơn.

> **Tọa độ điểm trên ROC:** `TPR = TP/(TP+FN) · FPR = FP/(FP+TN)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Khi bạn luyện một bộ phân loại câu hỏi (vd: hỏi bài vs tán gẫu) chạy trước **Mini-LLM**, dùng `AUC` để chọn mô hình xếp hạng giỏi nhất rồi mới chọn ngưỡng cắt cụ thể!
