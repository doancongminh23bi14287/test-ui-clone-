# ML03: Chuẩn hóa & Data Leakage

- **Chương:** M1 · Dữ liệu & Tiền xử lý
- **Mã bài tương tác:** `#ml03` (Bài chuyên sâu tương tác tùy biến ★)
- **Bối cảnh thực tế:** Train diện tích [40,80] m². Một căn test mới không được dùng để chọn min/max.

## Chặng 1 & 2 · Bài học tương tác chuyên sâu (Thiết kế tùy biến)
- **Mục tiêu cảnh:** Train diện tích [40,80] m². Một căn test mới không được dùng để chọn min/max.
- **Kiến thức thực hành:** Giữ train nguyên vẹn; chỉ đổi dữ liệu mới để thấy vai trò fit và transform.

### Câu hỏi đoán trước
- Phương án 1: Đưa về cùng thang đo
- Phương án 2: Xóa cột có số nhỏ
- Phương án 3: Tăng số lượng mẫu
- **Chân lý đối chiếu:** Chuẩn hóa đưa các đặc trưng lệch đơn vị (như diện tích 20..100 và số phòng 1..5) về cùng thang đo [0, 1] để máy đánh giá công bằng.

## Chặng 3 · Câu kéo thả chốt quy tắc
- **Câu hoàn chỉnh:** Để tránh rò rỉ dữ liệu, ta phải: (1) **[Chia tách trước]** thành Train và Test, (2) chỉ tính min/max/mean từ **[Tập Train]**, rồi (3) dùng bộ số đó biến đổi cho **[Cả Train và Test]**.
- **Ngân hàng thẻ:** `Chia tách trước`, `Gộp chung lại`, `Tập Train`, `Tập Test`, `Cả Train và Test`

## Chặng 4 · Cặp ghép ghi nhớ & Đúc kết
- **Chuẩn hóa [0, 1]:** Đưa các cột lệch cỡ về cùng thang đo cho công bằng
- **Data Leakage:** Để thông tin của tập Test lọt vào bước chuẩn bị Train
- **Quy tắc 3 bước:** Chia trước → Fit chỉ từ Train → Transform cả hai

### Điểm cốt lõi
- **Chuẩn hóa để công bằng:** co các đặc trưng về cùng thang đo (Min–Max [0, 1] hoặc Z-score (x−μ)/σ chịu ngoại lai tốt hơn).
- **Data Leakage:** để thông tin tập Test lọt vào bước chuẩn bị dữ liệu Train (làm sai lệch thước đo và đánh giá ảo).
- **Quy tắc Vàng:** (1) Chia Train/Test trước → (2) Chỉ fit() từ Train → (3) transform() cả Train và Test.

> **Công thức & Quy tắc cốt lõi:** `x′ = (x − min_train) / (max_train − min_train) · Chỉ fit() trên Train!`
