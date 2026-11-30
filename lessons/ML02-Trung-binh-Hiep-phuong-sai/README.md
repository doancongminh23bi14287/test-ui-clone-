# ML02: Trung bình & Hiệp phương sai

- **Chương:** M1 · Dữ liệu & Tiền xử lý
- **Mã bài tương tác:** `#ml02` (Bài chuyên sâu tương tác tùy biến ★)
- **Bối cảnh thực tế:** Ba hồ sơ có thuộc tính thứ nhất x = [1,2,3]. Bạn thay chiều quan hệ của thuộc tính thứ hai. Hai trục dùng đơn vị chuẩn hóa giả lập.

## Chặng 1 & 2 · Bài học tương tác chuyên sâu (Thiết kế tùy biến)
- **Mục tiêu cảnh:** Ba hồ sơ có thuộc tính thứ nhất x = [1,2,3]. Bạn thay chiều quan hệ của thuộc tính thứ hai. Hai trục dùng đơn vị chuẩn hóa giả lập.
- **Kiến thức thực hành:** Một ô covariance nối đúng hai cột của bảng. Đổi dấu khác với chỉ đổi vị trí trung bình.

### Câu hỏi đoán trước
- Phương án 1: Mang dấu dương (+)
- Phương án 2: Luôn bằng số không
- Phương án 3: Mang dấu âm (−)
- **Chân lý đối chiếu:** Khi nhà càng rộng càng nhiều phòng, phần lớn điểm nằm ở góc (+)(+) và (−)(−) quanh trung bình, nên Cov mang dấu dương (+).

## Chặng 3 · Câu kéo thả chốt quy tắc
- **Câu hoàn chỉnh:** Đường chéo `C[j, j]` chính là **[phương sai mẫu]** của cột đó; công thức mẫu chia cho **[n − 1]** và giá trị hiệp phương sai **[không bị giới hạn]** trong `[-1, 1]`.
- **Ngân hàng thẻ:** `phương sai mẫu`, `trung bình cột`, `n − 1`, `n + 1`, `không bị giới hạn`, `luôn bị giới hạn`

## Chặng 4 · Cặp ghép ghi nhớ & Đúc kết
- **Trừ tâm (X − μ):** Đưa gốc tọa độ về đúng điểm trung bình dữ liệu
- **Đường chéo C[j, j]:** Đo độ phân tán (phương sai) của riêng một cột
- **Cov(x, y) > 0:** Hai đặc trưng có xu hướng tăng giảm cùng chiều

### Điểm cốt lõi
- **Trừ tâm (X − μ):** đưa mốc so sánh về giá trị trung bình của từng cột.
- **Đường chéo C[j, j]:** là phương sai mẫu của cột j (độ phân tán của riêng biến đó).
- **Ngoài đường chéo:** C là ma trận đối xứng; Cov đo chiều đồng biến và không bị bó trong [-1, 1].

> **Công thức hiệp phương sai mẫu:** `Cov(x, y) = Σ(xᵢ − μₓ)(yᵢ − μᵧ) / (n − 1)`
