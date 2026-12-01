# ML13: Train / Validation / Test & K-Fold

- **Chương:** M4 · Đánh giá & Chính quy hóa
- **Mã bài tương tác:** `#ml13` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Sáu mẫu đánh số 0–5; K=3. Mỗi fold giữ hai mẫu làm validation, bốn mẫu còn lại train.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Hãy tách 3 giỏ như lúc ôn thi: **Train** là sách bài tập hàng ngày, **Validation** là đề thi thử để chỉnh cách học, còn **Test 🔒** là đề thi thật khóa tủ tới phút cuối!
- **Nhịp 1 (Linh (Quản lý)):** Hồi bài ML03 ta đã cất kín **Tập Test 🔒** làm đề thi cuối. Nhưng khi muốn thử nhiều mô hình khác nhau (ví dụ chọn `k = 1, 3, 5` trong k-NN hay bậc `1, 2, 5` của đa thức), mình lấy đâu ra điểm để so sánh mà **không chạm vào Test**?
  - *Ghi chú hình ảnh:* Nếu thử đi thử lại nhiều cấu hình rồi chọn theo điểm Test, ta lại vô tình làm lộ thông tin Test.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Ta trích một phần từ dữ liệu học gọi là **Tập Validation (thi thử)**! Còn khi dữ liệu ít, ta dùng **K-Fold Cross-Validation**: chia Train thành `K` phần bằng nhau, xoay vòng mỗi lượt lấy 1 phần làm Validation và `K−1` phần còn lại để học.
  - *Ghi chú hình ảnh:* Mỗi fold phải fit lại bộ chuẩn hóa và mô hình hoàn toàn mới trên phần Train của fold đó.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Khi chạy **3-Fold Cross-Validation** trên 6 mẫu Train, mỗi mẫu sẽ được chọn làm **Validation** đúng mấy lần?
  - [x] Đúng 1 lần duy nhất **(ĐÁP ÁN ĐÚNG)**
  - [ ] Cả 3 lần liên tiếp
  - [ ] Không lần nào cả
- **Giải thích tức thì (StepSolveCard):** K-Fold chia 6 mẫu thành `3` phần rời nhau; xoay vòng 3 lượt nên **mỗi mẫu làm Validation đúng 1 lần** và tham gia Train `2` lần!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Luân phiên kiểm định K-Fold (không đụng tập Test)
- **Hướng dẫn thao tác:** Chuyển lần lượt qua **Fold 1, Fold 2, Fold 3** để theo dõi cách 6 mẫu `0..5` luân phiên đổi vai trò giữa **Train** và **Validation**.
- **Kịch bản `1. Xem Fold 1`:** Kiểm tra Fold 1 (mẫu 0, 1 làm Validation)
  - *Phản hồi mô phỏng:* Ở Fold 1, mẫu `[0, 1]` tách sang Validation; mô hình chỉ được học và fit scaler trên `[2, 3, 4, 5]`.
- **Kịch bản `2. Xoay sang Fold 3`:** Xoay sang Fold 3 (mẫu 4, 5 làm Validation)
  - *Phản hồi mô phỏng:* Ở Fold 3, `[4, 5]` chuyển sang Validation còn `[0, 1, 2, 3]` làm Train — đủ 3 fold thì cả 6 mẫu đều đã được kiểm định!
- **Tổng kết trực quan (StepSolveCard):** **Tách bạch 3 vai trò: Train, Validation & Test** — K-Fold tận dụng tối đa dữ liệu để đánh giá ổn định mọi cấu hình mà vẫn giữ tập Test hoàn toàn nguyên vẹn cho đến bước chốt cuối.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ sự không giao nhau giữa Train và Validation trong mỗi fold, và quy tắc fit scaler ở từng lượt.
- **Câu hoàn chỉnh:** Tập dùng để so sánh và chọn siêu tham số là **[Validation]**, tuyệt đối không dùng **[Test cuối cùng]** để tinh chỉnh mô hình. Trong từng fold của K-Fold, bộ chuẩn hóa phải được **[fit]** lại riêng trên phần Train của fold đó.
- **Thẻ từ nhiễu/đáp án:** `Validation`, `Test cuối cùng`, `fit`, `copy từ Test`, `học thuộc`, `xóa bỏ`
- **Quy trình trực quan sau khi đúng:** Giữ kín Test 🔒 → Chia K-Fold trên Train → Fit riêng mỗi Fold

## Chặng 4 · Ghép thẻ & Đúc kết
- **Tập Validation:** Dùng để chọn bậc đa thức, k hoặc learning rate
- **K-Fold (K lượt):** Mỗi mẫu làm Validation đúng 1 lần; lấy trung bình điểm K lượt
- **Fit trong từng Fold:** Không fit scaler trên cả cục trước khi chia fold kẻo bị leakage

### Ghi nhớ cốt lõi
- **Ba tập ba nhiệm vụ:** Train để học tham số; Validation để chọn cấu hình; Test để báo cáo kết quả cuối 1 lần.
- **Không trùng lặp trong fold:** Train_fold ∩ Val_fold = ∅ luôn được đảm bảo ở mọi lượt.
- **LOOCV là trường hợp K = N:** Mỗi lượt chừa đúng 1 mẫu làm Validation, rất chính xác khi dữ liệu siêu nhỏ.

> **Nguyên tắc K-Fold Cross-Validation:** `Mỗi fold: Train_k ∩ Val_k = ∅ · Fit tiền xử lý riêng trên Train_k`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Khi train **Mini-LLM** trên tập truyện hoặc tài liệu của riêng bạn, hãy tách 10% làm `Validation` để canh chừng lúc mô hình học thuộc lòng (`Val Loss` tăng lại là **tránh rò rỉ/dừng đúng lúc**).
