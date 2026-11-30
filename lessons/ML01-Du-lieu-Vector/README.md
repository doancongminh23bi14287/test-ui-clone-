# ML01: Dữ liệu & Vector

- **Chương:** M1 · Dữ liệu & Tiền xử lý
- **Mã bài tương tác:** `#ml01` (Bài chuyên sâu tương tác tùy biến ★)
- **Bối cảnh thực tế:** Ba căn đã bán: A 40 m²/820 triệu, B 60 m²/1.180 triệu, C 80 m²/1.620 triệu. Mỗi hàng là một quan sát.

## Chặng 1 & 2 · Bài học tương tác chuyên sâu (Thiết kế tùy biến)
- **Mục tiêu cảnh:** Ba căn đã bán: A 40 m²/820 triệu, B 60 m²/1.180 triệu, C 80 m²/1.620 triệu. Mỗi hàng là một quan sát.
- **Kiến thức thực hành:** Phân biệt dữ liệu quan sát với kết quả model. Thử 15 rồi 20; nhìn cả ba căn.

### Câu hỏi đoán trước
- Phương án 1: Mỗi phòng một số riêng
- Phương án 2: A và C trùng số
- Phương án 3: Máy biết từng món đồ
- **Chân lý đối chiếu:** Đếm tổng đồ vật làm Phòng A (Giường+Tủ) và Phòng C (Giường+Bàn) cùng ra 2, nên máy không phân biệt được.

## Chặng 3 · Câu kéo thả chốt quy tắc
- **Câu hoàn chỉnh:** Phòng E chỉ có **Tủ**. Để ghép vào bảng `X`, ta phải giữ đúng thứ tự cột **[[Giường, Bàn, Tủ]]**, ghi vector là **[[0, 0, 1]]** và bảng mới có shape **[(5, 3)]**.
- **Ngân hàng thẻ:** `[Giường, Bàn, Tủ]`, `[Tủ, Bàn, Giường]`, `[0, 0, 1]`, `[1, 0, 0]`, `(5, 3)`, `(3, 5)`

## Chặng 4 · Cặp ghép ghi nhớ & Đúc kết
- **Vector đặc trưng x:** Dãy số cố định thứ tự mô tả một căn phòng
- **Ma trận X shape (n, d):** Xếp n mẫu theo hàng và d đặc trưng theo cột
- **Cắt cột X[:, 1]:** Xem đặc trưng thứ 2 của tất cả các phòng

### Điểm cốt lõi
- **Vector đặc trưng:** mỗi mẫu là một dãy số theo thứ tự cột cố định.
- **Ma trận X shape (n, d):** n hàng là số mẫu, d cột là số đặc trưng; không đảo thành (d, n).
- **Chỉ số hàng và cột:** X[i] lấy 1 mẫu; X[:, j] lấy 1 đặc trưng trên toàn bộ mẫu.

> **Quy tắc cốt lõi:** `Shape X = (n mẫu, d đặc trưng)`
