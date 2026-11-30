# ML06: Batch, SGD & Mini-batch

- **Chương:** M2 · Hồi quy & Tối ưu hóa
- **Mã bài tương tác:** `#ml06` (Bài chuyên sâu tương tác tùy biến ★)
- **Bối cảnh thực tế:** Năm hồ sơ được xếp theo order [4,1,0,2,3]. Một lô chứa tối đa size hồ sơ.

## Chặng 1 & 2 · Bài học tương tác chuyên sâu (Thiết kế tùy biến)
- **Mục tiêu cảnh:** Năm hồ sơ được xếp theo order [4,1,0,2,3]. Một lô chứa tối đa size hồ sơ.
- **Kiến thức thực hành:** Không bỏ dữ liệu chỉ vì lô cuối không đủ size.

### Câu hỏi đoán trước
- Phương án 1: SGD từng mẫu lẻ
- Phương án 2: Batch toàn bộ mẫu
- Phương án 3: Mini-batch cỡ vừa
- **Chân lý đối chiếu:** Vì chỉ ước lượng hướng đi từ một mẫu lẻ duy nhất, SGD chạy rất nhanh nhưng đường đi dao động zíc-zắc mạnh nhất.

## Chặng 3 · Câu kéo thả chốt quy tắc
- **Câu hoàn chỉnh:** Trước khi chia mini-batch, ta cần **[xáo trộn ngẫu nhiên]** dữ liệu để tránh lặp thứ tự; đọc toàn bộ mẫu mỗi bước là **[Batch GD]**, còn đọc 1 mẫu mỗi bước là **[SGD]**.
- **Ngân hàng thẻ:** `xáo trộn ngẫu nhiên`, `giữ nguyên thứ tự`, `Batch GD`, `SGD`, `K-Means`

## Chặng 4 · Cặp ghép ghi nhớ & Đúc kết
- **Batch GD:** Tính gradient trên toàn bộ tập train cho mỗi bước đi
- **SGD:** Cập nhật ngay sau từng mẫu, nhanh nhưng đường đi nhiễu
- **Mini-batch + Permutation:** Xáo trộn rồi chia lô nhỏ để cân bằng tốc độ và độ mượt

### Điểm cốt lõi
- **Batch GD:** đường đi mượt nhất nhưng chậm vì mỗi bước phải đọc toàn bộ dữ liệu.
- **SGD:** cập nhật theo 1 mẫu, cực nhanh nhưng nhiễu mạnh quanh đáy.
- **Mini-batch + Permutation:** xáo trộn trước rồi chia lô nhỏ giúp cân bằng tốc độ và độ ổn định.

> **Số bước trong 1 lượt (epoch):** `Số bước = làm tròn lên (N / kích thước batch)`
