# ML19: Perceptron & Cổng logic

- **Chương:** M5 · Mạng Nơ-ron (Neural Nets)
- **Mã bài tương tác:** `#ml19` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Bốn đầu vào nhị phân [0,0],[0,1],[1,0],[1,1]. Điểm z=x₁+x₂+b, nhãn 1 nếu z≥0.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Hãy tưởng tượng một máy chấm điểm `z = x₁ + x₂ + b`: nếu đủ điểm (`z ≥ 0`) thì bật đèn `1`. Kéo **ngưỡng dịch b** giống hệt việc nhấc hoặc hạ thanh xà ngang chia mặt phẳng bằng **1 đường thẳng**!
- **Nhịp 1 (Linh (Quản lý)):** Một nơron nhân tạo (**Perceptron**) đầu tiên chỉ làm đúng hai việc: nhân từng đầu vào `x₁, x₂` với trọng số `w₁, w₂` cộng ngưỡng dịch **Bias** (`b`) thành **`z = x₁ + x₂ + b`**, rồi kiểm tra xem **`z ≥ 0`** hay không để bật nhãn `1`!
  - *Ghi chú hình ảnh:* z ≥ 0 tạo thành một đường thẳng phân chia trên mặt phẳng (x₁, x₂).
- **Nhịp 2 (Bạn (Trợ lý ML)):** Thay vì thay đổi độ nghiêng, chỉ cần dịch **`b`** là ta đổi được luôn phép toán logic! Nếu `b = −1.5`, chỉ điểm `(1, 1)` mới vượt `z ≥ 0` (**cổng AND**); nếu `b = −0.5`, mọi điểm có ít nhất một số `1` đều vượt (**cổng OR**). Tuy vậy một đường thẳng không bao giờ tách nổi **XOR** (`(0,1),(1,0)` riêng với `(0,0),(1,1)`).
  - *Ghi chú hình ảnh:* Kéo Bias b bên cạnh để xem đường phân cách dịch chuyển cắt qua 4 góc của bảng chân trị.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Với **`z = x₁ + x₂ + b`** trên 4 điểm `{0,1}×{0,1}`, muốn biến nơron từ cổng **AND** (`b = −1.5`) thành cổng **OR** (`1` nếu có ít nhất một `1`), ta cần chỉnh `b` như thế nào?
  - [x] Tăng b lên −0.5 để hạ rào chắn xuống **(ĐÁP ÁN ĐÚNG)**
  - [ ] Giảm b xuống −2.5 để siết chặt hơn
  - [ ] Phải đổi thành đường cong vì OR không tách tuyến tính được
- **Giải thích tức thì (StepSolveCard):** Khi `b = −0.5`, chỉ cần `x₁ + x₂ ≥ 0.5` là `z ≥ 0`: cả `(0,1)`, `(1,0)`, `(1,1)` đều bật nhãn `1`, tạo đúng bảng chân trị cổng **OR**!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Một nơron tính z = w₁x₁ + w₂x₂ + b rồi cắt ngưỡng z ≥ 0
- **Hướng dẫn thao tác:** Bấm thử 2 kịch bản **AND** (`b = −1.5`) và **OR** (`b = −0.5`) hoặc kéo thanh trượt `Bias b` để thấy đường phân cách cắt ngang các cặp điểm.
- **Kịch bản `1. Cổng AND (b = −1.5)`:** Thử cổng AND ở b = −1.5
  - *Phản hồi mô phỏng:* Đường phân cách nằm cao: chỉ góc **`(1, 1)`** cho `z = +0.5 ≥ 0` và bật **nhãn `1`**, 3 điểm còn lại đều là `0`.
- **Kịch bản `2. Cổng OR (b = −0.5)`:** Dịch b lên −0.5 thành cổng OR
  - *Phản hồi mô phỏng:* Đường phân cách lùi xuống góc dưới trái: **`(0, 1), (1, 0), (1, 1)`** đều bật **`1`**, chỉ `(0, 0)` giữ `0`!
- **Tổng kết trực quan (StepSolveCard):** **Một đường thẳng tách được AND/OR, nhưng bó tay trước XOR** — Thay đổi `b` chỉ tịnh tiến đường ranh giới song song; vì Perceptron một tầng chỉ vẽ được **1 đường thẳng**, nó học tốt AND/OR nhưng không thể tách chéo **XOR** nếu thiếu tầng ẩn phi tuyến.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ ngưỡng kích hoạt `z ≥ 0` cho AND (`−1.5`), OR (`−0.5`), và cổng nào buộc phải ghép nhiều tầng mới giải nổi.
- **Câu hoàn chỉnh:** Một Perceptron vẽ đúng một **[đường thẳng]** phân tách theo dấu của `z = wᵀx + b`. Nâng `b` từ `−1.5` lên `−0.5` biến quy tắc AND thành **[OR]**; nhưng cổng chéo **[XOR]** đòi hỏi nhiều hơn một tầng tuyến tính.
- **Thẻ từ nhiễu/đáp án:** `đường thẳng`, `cụm tròn`, `OR`, `Softmax`, `XOR`, `MAE`
- **Quy trình trực quan sau khi đúng:** z = wᵀx + b >= 0 → Dịch b đổi AND thành OR → XOR cần mạng nhiều tầng

## Chặng 4 · Ghép thẻ & Đúc kết
- **Perceptron đơn lẻ:** Tính tổng có trọng số z rồi cắt ngưỡng tạo một siêu phẳng phân tách
- **Vai trò Bias b:** Dịch song song đường ranh giới để dễ hay khó bật nhãn 1 hơn
- **Bài toán XOR:** Ví dụ kinh điển không tách tuyến tính nổi chỉ với một nơron

### Ghi nhớ cốt lõi
- **Hình học siêu phẳng:** Phân loại bằng Perceptron thực chất là chọn một đường thẳng `wᵀx + b = 0`.
- **AND & OR cùng họ:** Cùng một cặp trọng số `w₁ = w₂ = 1`, chỉ cần dịch `b` là chuyển từ AND sang OR.
- **Lý do cần Deep Learning:** Xếp nhiều tầng tuyến tính liên tiếp vẫn chỉ là tuyến tính; phải kẹp thêm hàm kích hoạt phi tuyến giữa các tầng.

> **Quy tắc Perceptron:** `ŷ = 1[w₁x₁ + w₂x₂ + b ≥ 0]`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Mỗi **tế bào nơ-ron** bên trong tầng ẩn của **Mini-LLM** mở đầu bằng đúng phép tổng trọng số `wᵀx + b` này — ghép hàng nghìn nơ-ron + kích hoạt phi tuyến mới xử lý nổi ngôn ngữ!
