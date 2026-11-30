# ML04: Hồi quy & MSE

- **Chương:** M2 · Hồi quy & Tối ưu hóa
- **Mã bài tương tác:** `#ml04` (Bài chuyên sâu tương tác tùy biến ★)
- **Bối cảnh thực tế:** Ba căn có diện tích [40,60,80] và giá thật [820,1180,1620] triệu.

## Chặng 1 & 2 · Bài học tương tác chuyên sâu (Thiết kế tùy biến)
- **Mục tiêu cảnh:** Ba căn có diện tích [40,60,80] và giá thật [820,1180,1620] triệu.
- **Kiến thức thực hành:** Sai số có dấu có thể triệt tiêu; bình phương giúp không bỏ qua các lệch lớn.

### Câu hỏi đoán trước
- Phương án 1: Đổi sang đơn vị mới
- Phương án 2: Rút gọn khi đạo hàm
- Phương án 3: Giữ sai số luôn âm
- **Chân lý đối chiếu:** Khi lấy đạo hàm của e², số mũ 2 rơi xuống triệt tiêu vừa khít với 1/2, làm công thức đạo hàm rất gọn.

## Chặng 3 · Câu kéo thả chốt quy tắc
- **Câu hoàn chỉnh:** Độ lệch `ŷ − y` tại mỗi nhà gọi là **[residual]**. Vì bình phương luôn tạo **[hình parabol lồi]**, nên hàm mất mát MSE chỉ có **[một]** đáy duy nhất.
- **Ngân hàng thẻ:** `residual`, `hệ số góc`, `hình parabol lồi`, `đường gãy khúc`, `một`, `nhiều`

## Chặng 4 · Cặp ghép ghi nhớ & Đúc kết
- **Residual e = ŷ − y:** Độ lệch giữa giá dự đoán và giá thật
- **MSE = mean(e²) / 2:** Trung bình bình phương sai số để phạt lỗi lớn
- **Hàm lồi (Convex):** Đồ thị dạng chữ U nên chỉ có một cực tiểu toàn cục

### Điểm cốt lõi
- **Residual e = ŷ − y:** sai số dương hoặc âm tại mỗi điểm; bình phương e² phạt nặng các điểm lệch xa.
- **Hệ số 1/2:** triệt tiêu số 2 khi lấy đạo hàm của bình phương.
- **Tính lồi (Convex):** đồ thị MSE có dạng parabol chữ U nên chỉ có một đáy toàn cục.

> **Hàm mất mát bình phương:** `E = (1 / 2m) Σ (ŷᵢ − yᵢ)²`
