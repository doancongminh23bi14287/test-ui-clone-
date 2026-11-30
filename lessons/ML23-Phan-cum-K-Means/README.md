# ML23: Phân cụm K-Means

- **Chương:** M6 · Không giám sát, Cây & Pipeline
- **Mã bài tương tác:** `#ml23` (Bài chuyên sâu tương tác tùy biến ★)
- **Bối cảnh thực tế:** Điểm trên một trục là [1,2,8,9]. Hai tâm ban đầu do bạn chọn.

## Chặng 1 & 2 · Bài học tương tác chuyên sâu (Thiết kế tùy biến)
- **Mục tiêu cảnh:** Điểm trên một trục là [1,2,8,9]. Hai tâm ban đầu do bạn chọn.
- **Kiến thức thực hành:** Một lượt chưa nhất thiết hội tụ. Màu nhóm là kết quả thuật toán, không phải nhãn thật.

### Câu hỏi đoán trước
- Phương án 1: Tăng gấp đôi SSE
- Phương án 2: Không đổi giá trị SSE
- Phương án 3: Chỉ đổi khi cân bằng
- **Chân lý đối chiếu:** Hoán vị tên nhãn Cụm 0 và Cụm 1 không làm thay đổi nhóm điểm hay khoảng cách tới tâm tương ứng, nên SSE giữ nguyên.

## Chặng 3 · Câu kéo thả chốt quy tắc
- **Câu hoàn chỉnh:** Mỗi vòng Lloyd lặp hai bước: gán từng điểm vào **[tâm gần nhất]**, rồi dời tâm về **[trung bình các điểm]**. Nếu một cụm bị rỗng thì giữ nguyên **[tâm cũ của cụm]**.
- **Ngân hàng thẻ:** `tâm gần nhất`, `tâm xa nhất`, `trung bình các điểm`, `điểm biên ngoài`, `tâm cũ của cụm`

## Chặng 4 · Cặp ghép ghi nhớ & Đúc kết
- **Assignment:** Gán mỗi điểm dữ liệu về tâm cụm có khoảng cách nhỏ nhất
- **Centroid update:** Dời tâm cụm về tọa độ trung bình của các điểm trong cụm
- **SSE:** Tổng bình phương khoảng cách từ các điểm tới tâm cụm của nó

### Điểm cốt lõi
- **Bước 1 (Gán cụm):** mỗi điểm chọn tâm gần nhất theo khoảng cách Euclid.
- **Bước 2 (Cập nhật tâm):** tâm mới là trung bình tọa độ các điểm thuộc cụm; cụm rỗng giữ nguyên tâm cũ.
- **Cực tiểu địa phương:** kết quả phụ thuộc vào vị trí tâm khởi tạo ban đầu.

> **Chỉ số đánh giá nội cụm:** `SSE = Σ || xᵢ − tâm của cụm(xᵢ) ||²`
