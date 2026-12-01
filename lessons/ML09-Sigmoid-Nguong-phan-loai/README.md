# ML09: Sigmoid & Ngưỡng phân loại

- **Chương:** M3 · Phân loại & Tối ưu bậc 2
- **Mã bài tương tác:** `#ml09` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Bốn hồ sơ có logit [-2,0,1,2]. Sigmoid đổi logit thành xác suất bán trong tháng.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Hàm **Sigmoid** giống một chiếc phễu: dù điểm thô `z` âm `-100` hay dương `+100`, qua hàm đều biến thành **xác suất `0% → 100%`** (ngay mốc `z = 0` ứng với `50%`).
- **Nhịp 1 (Linh (Quản lý)):** Từ dự đoán **giá nhà**, giờ mình muốn dự đoán **Có / Không** (ví dụ: nhà này **Có bán được trong tháng không?**). Điểm số tuyến tính `z = Xw + b` có thể chạy từ `-∞` tới `+∞` nên chưa phải xác suất!
  - *Ghi chú hình ảnh:* Xác suất luôn phải nằm gọn trong khoảng từ 0 đến 1 (0% đến 100%).
- **Nhịp 2 (Bạn (Trợ lý ML)):** Hàm **Sigmoid `σ(z) = 1 / (1 + e⁻ᶻ)`** ép mọi điểm `z` thành xác suất mượt nằm giữa `0` và `1`. Sau đó ta đặt một **ngưỡng (threshold `t`)**: hễ `p ≥ t` thì chốt nhãn `1`!
  - *Ghi chú hình ảnh:* Nhìn 4 cột xác suất bên trái: chỉnh threshold sẽ đổi nhãn quyết định mà không làm đổi xác suất của mô hình.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Khi mô hình đã tính ra xác suất `p = 0.65`, nếu bạn **tăng ngưỡng `threshold` từ `0.5` lên `0.8`**, điều gì xảy ra?
  - [x] Xác suất giữ nguyên, nhãn thành 0 **(ĐÁP ÁN ĐÚNG)**
  - [ ] Xác suất tự tăng theo
  - [ ] Cả p và nhãn đều về 0
- **Giải thích tức thì (StepSolveCard):** Ngưỡng `t` chỉ là mốc ra quyết định: `p = 0.65` không hề thay đổi, nhưng vì `0.65 < 0.8` nên nhãn quyết định đổi từ `1` thành `0`.

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Biến điểm z thành xác suất σ(z) ∈ (0, 1)
- **Hướng dẫn thao tác:** Kéo thanh **Threshold `t`** qua lại (từ thấp `0.20` lên cao `0.80`) để quan sát các cột đổi màu nhãn `0/1` trong khi chiều cao cột xác suất giữ nguyên!
- **Kịch bản `1. Ngưỡng thoáng (t = 0.25)`:** Hạ ngưỡng t ≤ 0.30 (dễ gán nhãn 1)
  - *Phản hồi mô phỏng:* Hạ ngưỡng thấp làm **cả B, C, D đều vượt ngưỡng** (nhãn `1`) — tăng độ nhạy nhưng dễ báo nhầm!
- **Kịch bản `2. Ngưỡng khắt khe (t = 0.80)`:** Nâng ngưỡng t ≥ 0.80 (chỉ chọn ca rất chắc)
  - *Phản hồi mô phỏng:* Nâng lên `0.80` chỉ còn **mỗi hồ sơ D (`0.88`)** đạt nhãn `1` — cực chắc chắn nhưng bỏ sót C (`0.73`)!
- **Tổng kết trực quan (StepSolveCard):** **Tách bạch rõ Xác suất mô hình vs Ngưỡng quyết định** — Hàm Sigmoid ánh xạ điểm số `z` ra xác suất `(0, 1)`; còn Threshold chỉ quyết định ranh giới cắt để biến xác suất thành nhãn `0` hay `1`.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ đường Sigmoid tại z = 0 cho xác suất bao nhiêu, và chỉnh threshold tác động lên bước tính xác suất hay bước chốt nhãn.
- **Câu hoàn chỉnh:** Hàm Sigmoid biến điểm `z` thành **[xác suất]** nằm trong `(0, 1)`; tại `z = 0` ta có `σ(0) = ` **[0.5]**. Thay đổi ngưỡng chỉ làm đổi **[nhãn quyết định]** chứ không đổi xác suất gốc.
- **Thẻ từ nhiễu/đáp án:** `xác suất`, `sai số bình phương`, `0.5`, `1.0`, `nhãn quyết định`, `trọng số w`
- **Quy trình trực quan sau khi đúng:** z = Xw + b → σ(z) ∈ (0, 1) → So p ≥ threshold → Nhãn 0/1

## Chặng 4 · Ghép thẻ & Đúc kết
- **σ(z) = 1/(1+e⁻ᶻ):** Ép mọi điểm số z về xác suất nằm trong khoảng (0, 1)
- **σ(0) = 0.5:** Điểm ranh giới cân bằng 50/50 giữa hai lớp
- **Threshold t:** Mốc cắt để đổi xác suất thành nhãn 0/1 mà không sửa xác suất

### Ghi nhớ cốt lõi
- **Đầu ra có ý nghĩa xác suất:** Sigmoid nén giá trị âm rất lớn về gần 0 và dương rất lớn về gần 1.
- **Ngưỡng mặc định 0.5:** Tương ứng với z = 0; nhưng thực tế ta có thể nâng/hạ tùy chi phí sai lầm.
- **Tách biệt rõ hai bước:** Đổi threshold không làm mô hình dự đoán lại, chỉ đổi cách ta ra quyết định.

> **Hàm Sigmoid & Quy tắc gán nhãn:** `σ(z) = 1 / (1 + e⁻ᶻ) · Nhãn = 1 nếu σ(z) ≥ t`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Trong **Mini-LLM**, người anh em nhiều lựa chọn của Sigmoid chính là **Softmax**: biến điểm thô của hàng vạn từ trong từ điển thành % xác suất để chọn ra từ tiếp theo.
