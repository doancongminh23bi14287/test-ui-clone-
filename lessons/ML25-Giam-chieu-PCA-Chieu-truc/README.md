# ML25: Giảm chiều PCA & Chiếu trục

- **Chương:** M6 · Không giám sát, Cây & Pipeline
- **Mã bài tương tác:** `#ml25` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Ba điểm [−1,−1],[0,0],[1,1] đã trừ tâm. Trục chính có góc 45°. Bạn thử một trục khác.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Hãy tưởng tượng chiếu bóng cả đám điểm lên **1 cây thước thẳng** xoay góc bất kỳ: **PCA** tìm góc xoay sao cho các điểm trải rộng nhất (ít bị chiếu đè lên nhau nhất) và đoạn chiếu nét đứt ngắn nhất!
- **⚡ Nháp 10 giây:** Nếu 3 điểm `(-1,-1), (0,0), (1,1)` nằm đúng trên đường chéo `x₂ = x₁`, khi xoay cây thước chiếu trùng góc **`45°`**, tổng độ dài đoạn nét đứt bị rơi rớt là bao nhiêu? → *Đáp án:* **Bằng 0 (giữ nguyên 100% thông tin)** (Các điểm nằm ngay trên thước `45°` nên bóng chiếu trùng khít điểm gốc (`SSE = 0`) — nén 2 cột còn 1 cột mà không mất gì!)
- **Nhịp 1 (Linh (Quản lý)):** Giả sử bạn có 2 cột (`x₁, x₂`) luôn đi sát nhau thành một vệt chéo. Giữ cả 2 cột thì thừa thông tin; **PCA (Principal Component Analysis)** hỏi: *liệu có thể chiếu mọi điểm lên **1 trục xoay tối ưu** sao cho giữ lại nhiều thông tin nhất không?*
  - *Ghi chú hình ảnh:* Trước khi xoay trục, dữ liệu luôn được trừ tâm (mean = 0).
- **Nhịp 2 (Bạn (Trợ lý ML)):** Trên hình, các đoạn nét đứt nối từ điểm gốc đến bóng chiếu trên trục chính là **phần thông tin bị mất (SSE dựng lại)**. Khi ta xoay trục trùng khít hướng phân tán mạnh nhất (`45°` cho đường chéo), bóng chiếu trùng điểm gốc và **lỗi mất mát `SSE` rơi thẳng xuống `0`**!
  - *Ghi chú hình ảnh:* Thử kéo Góc trục từ 15° tới 45° để nhìn các đoạn lỗi chiếu co lại.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Với 3 điểm thẳng hàng `(-1,-1), (0,0), (1,1)`, góc xoay trục nào cho **lỗi dựng lại `SSE = 0`**?
  - [x] 45° (trùng đúng đường chéo phân tán chính) **(ĐÁP ÁN ĐÚNG)**
  - [ ] 0° (giữ nguyên trục ngang x₁)
  - [ ] 90° (giữ nguyên trục dọc x₂)
- **Giải thích tức thì (StepSolveCard):** Cả 3 điểm đều nằm trên đường `x₁ = x₂` hợp với trục hoành góc **`45°`**. Chiếu lên đúng trục này không đánh rơi chút thông tin nào nên **`SSE = 0`**!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Xoay trục mới đi qua hướng trải dài nhất của đám điểm
- **Hướng dẫn thao tác:** Kéo Góc trục hoặc thử hai mốc **`15°`** vs **`45°`** để đối chiếu độ dài đoạn chiếu vuông góc (nét đứt) với chỉ số **Lỗi dựng lại SSE**.
- **Kịch bản `1. Trục lệch ở 15°`:** Thử góc trục lệch 15°
  - *Phản hồi mô phỏng:* Trục nghiêng lệch khỏi đám điểm nên các đường chiếu vuông góc kéo dài, làm **lỗi dựng lại `SSE` tăng cao** — giảm chiều kiểu này làm mất thông tin!
- **Kịch bản `2. Trùng trục PCA 45°`:** Xoay đúng góc PCA 45°
  - *Phản hồi mô phỏng:* Đúng **`45°`**: các điểm nằm gọn luôn trên trục chiếu, **`SSE = 0`**! Từ 2 cột giảm xuống còn **1 tọa độ** mà giữ trọn `100%` thông tin.
- **Tổng kết trực quan (StepSolveCard):** **Hiểu trực giác hình học đằng sau PCA** — Chiếu dữ liệu xuống không gian ít chiều hơn tạo ra hai góc nhìn tương đương nhau: **tối đa hóa phương sai giữ lại** cũng chính là **tối thiểu hóa tổng bình phương khoảng cách chiếu vuông góc (SSE)**.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ bước chuẩn bị bắt buộc trước khi tìm trục PCA (trừ tâm) và mục tiêu hình học của trục PCA thứ nhất.
- **Câu hoàn chỉnh:** Trước khi tìm trục chính, PCA luôn **[trừ tâm]** dữ liệu về gốc `0`. Trục PCA đầu tiên đi theo hướng giữ nhiều **[phương sai]** nhất, đồng thời làm tối thiểu tổng bình phương sai số **[dựng lại]** vuông góc.
- **Thẻ từ nhiễu/đáp án:** `trừ tâm`, `nhân 100`, `phương sai`, `bias`, `dựng lại`, `precision`
- **Quy trình trực quan sau khi đúng:** Trừ tâm (và scale nếu khác đơn vị) → Chọn trục có phương sai lớn nhất → Lỗi dựng lại SSE đạt cực tiểu

## Chặng 4 · Ghép thẻ & Đúc kết
- **Tiền xử lý cho PCA:** Bắt buộc trừ trung bình về 0 (và scale nếu khác thước đo)
- **Góc nhìn phương sai:** Trục PCA 1 giữ được sự phân tán rộng nhất của đám điểm
- **Góc nhìn dựng lại:** Khoảng cách vuông góc từ điểm gốc tới bóng chiếu là nhỏ nhất

### Ghi nhớ cốt lõi
- **Nén thông minh:** Khi các cột tương quan mạnh, vài trục PCA đầu giữ gần hết lượng biến thiên gốc.
- **Fit PCA chỉ trên Train:** Tâm trung bình và ma trận xoay PCA cũng phải học ở Train rồi mới chiếu Test (`ML03/ML28`).
- **Không dùng nhãn y:** PCA là học không giám sát — trục trải dài nhất chưa chắc là trục phân lớp tốt nhất.

> **Mục tiêu PCA (Trực giác nén chiều):** `Giữ phương sai dọc trục lớn nhất ⇔ Đoạn chiếu vuông góc mất ít nhất (min SSE)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Mỗi từ trong **Mini-LLM** có tới `64..768` tọa độ số không thể vẽ lên giấy — người ta dùng **PCA** để chiếu gọn các vector `Embedding` về 2 chiều và quan sát bản đồ các từ đồng nghĩa!
