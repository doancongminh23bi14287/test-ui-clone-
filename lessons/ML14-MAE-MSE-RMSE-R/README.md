# ML14: MAE, MSE, RMSE & R²

- **Chương:** M4 · Đánh giá & Chính quy hóa
- **Mã bài tương tác:** `#ml14` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Hai giá thật [100,140] triệu; dự đoán căn A giữ 110, bạn chỉnh dự đoán căn B.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** **MAE** tính trung bình các độ lệch dương `|đoán − thật|`; còn **RMSE** bình phương sai số rồi mới lấy căn nên **1 lỗi đoán trượt rất xa** sẽ làm `RMSE` vọt cao hơn hẳn `MAE`!
- **⚡ Nháp 10 giây:** Có 2 căn nhà bị đoán lệch lần lượt `0` và `10 triệu`. Nhẩm nhanh `MAE = (0+10)/2` và `RMSE = √((0² + 10²)/2) = √50`: số nào lớn hơn? → *Đáp án:* **RMSE ≈ 7.07 > MAE = 5** (Hễ sai số giữa các mẫu không đều (có ca lệch hẳn `10`), `RMSE` luôn lớn hơn `MAE` vì bình phương phóng to lỗi lớn!)
- **Nhịp 1 (Linh (Quản lý)):** Mình có 2 căn nhà thật giá `100` và `140 triệu`. Mô hình đoán căn A `110` (lệch `10`). Giờ nếu căn B cũng lệch ít hay bị lệch cực nặng (`40 triệu`), các thước đo **MAE, MSE, RMSE** phản ứng có giống nhau không?
  - *Ghi chú hình ảnh:* MAE lấy trung bình trị tuyệt đối; MSE bình phương sai số lên trước khi lấy trung bình.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Khác biệt rất lớn! **MAE** coi mỗi `1 triệu` lệch giá trị như nhau; còn **MSE / RMSE** bình phương sai số trước nên **phạt cực nặng những ca sai số lớn** (outlier), đồng thời **`RMSE = √MSE`** đưa đơn vị trở về lại `triệu` giống `MAE`!
  - *Ghi chú hình ảnh:* Nhìn thêm chỉ số R²: R² = 1 là khớp hoàn hảo, nhưng đoán tệ hơn đường trung bình thì R² có thể âm.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Khi mô hình có **1 căn nhà bị đoán lệch cực lớn** (những căn khác lệch rất nhỏ), thước đo nào **tăng vọt mạnh hơn** so với `MAE`?
  - [x] RMSE (căn của MSE) **(ĐÁP ÁN ĐÚNG)**
  - [ ] Cả hai luôn bằng nhau
  - [ ] MAE luôn lớn hơn nhiều
- **Giải thích tức thì (StepSolveCard):** Vì `RMSE` bình phương từng sai số trước khi cộng trung bình rồi mới lấy căn, một sai số lớn sẽ kéo `RMSE` vọt lên cao hơn hẳn `MAE`!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Đo độ lệch dự đoán giá nhà bằng các thước sai số khác nhau
- **Hướng dẫn thao tác:** Kéo **Dự đoán căn B** ra xa giá thật `140 triệu` (về `80` hoặc `180`) để so sánh trực tiếp `MAE` vs `RMSE` và xem `R²` tụt xuống âm!
- **Kịch bản `1. Căn B khớp đẹp (140 triệu)`:** Đưa dự đoán B về đúng 140 (R² rất cao)
  - *Phản hồi mô phỏng:* Khi B khớp đúng `140`, chỉ còn căn A lệch `10`: `MAE = 5.0`, `RMSE = 7.07`, `R² = 0.875`!
- **Kịch bản `2. Căn B lệch nặng (80 triệu)`:** Kéo dự đoán B lệch xa xuống 80 (thấy RMSE > MAE & R² âm)
  - *Phản hồi mô phỏng:* Căn B lệch tới `60`! `MAE = 35` nhưng **`RMSE` vọt lên `43.0`**, còn **`R² = −3.625` (tệ hơn đoán trung bình)**!
- **Tổng kết trực quan (StepSolveCard):** **Hiểu ý nghĩa đơn vị và độ nhạy của MAE, RMSE, R²** — Dùng `MAE` nếu muốn ổn định trước ngoại lai; dùng `RMSE` khi cần trừng phạt mạnh sai số lớn; `R²` cho biết mô hình tốt hơn mức đoán trung bình bao nhiêu.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ sự khác nhau về đơn vị giữa MSE và RMSE, và điều kiện khiến R² mang dấu âm.
- **Câu hoàn chỉnh:** Thước đo giữ nguyên đơn vị gốc và ít nhạy ngoại lai là **[MAE]**; thước đo lấy căn của MSE để đưa về đơn vị gốc nhưng vẫn phạt nặng lỗi lớn là **[RMSE]**. Nếu mô hình đoán tệ hơn mức trung bình thì `R²` sẽ **[âm (< 0)]**.
- **Thẻ từ nhiễu/đáp án:** `MAE`, `MSE`, `RMSE`, `âm (< 0)`, `luôn bằng 1`, `vô cực`
- **Quy trình trực quan sau khi đúng:** MAE: đều mọi lỗi → RMSE: phạt mạnh lỗi to → R² < 0: tệ hơn trung bình

## Chặng 4 · Ghép thẻ & Đúc kết
- **MAE (Mean Absolute Error):** Trung bình |y − ŷ|; giữ đơn vị gốc, ít bị ngoại lai kéo lệch
- **RMSE = √MSE:** Đưa đơn vị về gốc như MAE nhưng phạt nặng các lỗi lớn
- **R² = 1 − SSE/SST:** Bằng 1 nếu khớp hoàn hảo; âm nếu tệ hơn đoán bằng giá trị trung bình

### Ghi nhớ cốt lõi
- **Chú ý đơn vị:** MSE có đơn vị bình phương (triệu²); MAE và RMSE có cùng đơn vị với y (triệu).
- **RMSE ≥ MAE luôn đúng:** Khoảng cách giữa RMSE và MAE càng rộng chứng tỏ dữ liệu càng có sai số lệch lớn bất thường.
- **R² không bị chặn dưới ở 0:** Trên tập test lạ hoặc mô hình kém, R² hoàn toàn có thể mang giá trị âm.

> **Ba thước đo sai số hồi quy:** `MAE = mean(|y−ŷ|) · RMSE = √mean((y−ŷ)²) · R² = 1 − SSE/SST`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Nếu hồi quy dùng `RMSE` để đọc lỗi dễ hiểu, thì với **Mini-LLM** người ta đổi `Cross-Entropy Loss` sang **`Perplexity = e^Loss`** để biết trung bình máy đang phân vân giữa bao nhiêu từ!
