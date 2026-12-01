# ML28: Pipeline ML hoàn chỉnh

- **Chương:** M6 · Không giám sát, Cây & Pipeline
- **Mã bài tương tác:** `#ml28` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Train diện tích [40,60,80], giá [820,1180,1620]. Model dùng least squares có bias sau Z-score train. Căn test rộng 50, giá 1.050 triệu.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Hãy nhớ quy tắc sống còn của cả khóa học: chia **Train / Test** ngay bước 1, chỉ bấm `học (fit)` trên tập Train, còn tập Test giữ nguyên để chấm điểm **đúng 1 lần cuối cùng**!
- **Nhịp 1 (Linh (Quản lý)):** Đi suốt 27 bài, đây là lúc lắp **toàn bộ các mảnh ghép thành một Pipeline công nghiệp hoàn chỉnh**: từ chia dữ liệu, **chuẩn hóa thước đo** tránh **Data Leakage**, huấn luyện mô hình, tới kiểm chứng trên dữ liệu chưa từng biết.
  - *Ghi chú hình ảnh:* Sai thứ tự ở một bước đầu có thể làm hỏng cả kết quả đánh giá phía sau.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Quy tắc vàng của cả khóa học gói gọn trong một dòng code chuẩn (`sklearn.pipeline.Pipeline`): **`split` xong mới `fit(X_train, y_train)`** — tức **Mean/SD chuẩn hóa và trọng số hồi quy chỉ học từ Train (`A, B, C`)**; tuyệt đối không nhìn dữ liệu Test (`D`) để chỉnh mô hình hay chọn cấu hình!
  - *Ghi chú hình ảnh:* Thử kéo giá căn Train C bên cạnh: mọi thứ tính từ Train, sau đó Test D mới dùng nguyên thước cũ để chấm.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Trong một Pipeline ML đúng chuẩn, tham số **Mean/SD của Scaler** và **trọng số Model** được phép `fit` trên tập dữ liệu nào?
  - [x] Chỉ trên tập Train (hoặc từng Train fold trong CV) **(ĐÁP ÁN ĐÚNG)**
  - [ ] Gộp cả Train + Test cho Mean/SD chính xác hơn
  - [ ] Fit Scaler trên Test rồi fit Model trên Train
- **Giải thích tức thì (StepSolveCard):** Tập Test là đề thi kín tương lai! Mọi thống kê tiền xử lý (`Mean, SD`, PCA, Imputer) lẫn tham số Model đều **chỉ được `fit` trên Train** rồi mới `transform/predict` lên Test.

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Khép kín quy trình: Split → Fit Scaler & Model trên Train → Đánh giá Test đúng 1 lần
- **Hướng dẫn thao tác:** Quan sát hai trạng thái khi giá căn Train **`C`** thay đổi (`1420` vs `1780`): lưu ý `Mean train = 60` và `SD train = 16.33` bất biến theo Test `D`, nhưng đường fit trên Train đổi hướng làm dự đoán cho `D` đổi theo.
- **Kịch bản `1. Giá căn C = 1420 triệu`:** Thử hạ giá Train C xuống 1420
  - *Phản hồi mô phỏng:* Đường hồi quy fit trên `A, B, C` hạ dốc xuống: dự đoán cho mẫu Test `D (50 m²)` là **`990 triệu`**, **`MAE test = 60 triệu`** — và toàn bộ quá trình không hề liếc Test `D`!
- **Kịch bản `2. Giá căn C = 1780 triệu`:** Thử nâng giá Train C lên 1780
  - *Phản hồi mô phỏng:* Kéo căn Train `C` lên `1780` làm đường hồi quy nhích cao hơn: dự đoán Test `D` lên **`1020 triệu`** (`MAE test = 30`), trong khi thước `Mean train = 60, SD train = 16.33` giữ nguyên tuyệt đối.
- **Tổng kết trực quan (StepSolveCard):** **Chốt quy trình ML chuyên nghiệp không rò rỉ** — Dù dùng mô hình đơn giản hay phức tạp, đóng gói tiền xử lý + mô hình vào **`Pipeline`** đảm bảo mọi thống kê chỉ học trên **Train** (`fit_transform`), còn **Test** chỉ đi qua phép biến đổi (`transform` + `predict`) **đúng 1 lần cuối cùng**.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ 3 trụ cột chốt khóa: tách dữ liệu trước, fit tiền xử lý ở đâu, và quy tắc sử dụng tập Test.
- **Câu hoàn chỉnh:** Một Pipeline sạch luôn **[tách riêng]** tập Test ngay từ đầu, chỉ `fit` cả Scaler lẫn Model trên tập **[Train]**, và tuyệt đối không tinh chỉnh hyperparameter dựa theo **[điểm Test nhiều lần]** kẻo gây rò rỉ đánh giá.
- **Thẻ từ nhiễu/đáp án:** `tách riêng`, `trộn chung`, `Train`, `Test`, `điểm Test nhiều lần`, `Mean train`
- **Quy trình trực quan sau khi đúng:** Split trước mọi xử lý → Pipeline.fit chỉ trên Train → Chấm Test duy nhất 1 lần cuối

## Chặng 4 · Ghép thẻ & Đúc kết
- **fit_transform(X_train):** Vừa học Mean/SD trên Train vừa biến đổi tập Train
- **transform(X_test):** Áp lại đúng thước đo đã học ở Train lên tập Test
- **Kỷ luật với Test:** Không nhìn điểm Test nhiều lần để chọn model; dùng CV trên Train

### Ghi nhớ cốt lõi
- **Chống Leakage tuyệt đối:** Đặt Scaler, Imputer, PCA và Model vào chung `Pipeline` để ngay cả trong K-Fold (`ML13`) cũng không bị lộ dữ liệu validation.
- **Validation vs Test:** Dùng Train/Validation (hoặc K-Fold) để chọn thuật toán và tuning; giữ Test nguyên vẹn tới báo cáo cuối cùng.
- **Chặng tiếp theo:** Bạn đã sẵn sàng áp dụng toàn bộ 28 khái niệm nền tảng này vào dự án thực tế với scikit-learn hoặc PyTorch!

> **Chuẩn thực thi Pipeline:** `pipe.fit(X_train, y_train) → ŷ_test = pipe.predict(X_test)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Xin chúc mừng! Bạn đã có đủ cả bộ khung xây **Mini-LLM** thực tế: tách Train/Test sạch sẽ (`ML03/13/28`), **vector token** (`ML01/25`), tầng nơ-ron + `ReLU` (`ML19–21`), **Softmax** + **Cross-Entropy** (`ML09–11`), và vòng lặp `Backprop` + `Gradient Descent / AdamW` (`ML05/06/18/22`). Bấm **"🚀 Mở Xưởng Mini-LLM"** ở cột phải để lắp ghép trực tiếp!
