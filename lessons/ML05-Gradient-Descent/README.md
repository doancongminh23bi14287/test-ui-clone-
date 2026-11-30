# ML05: Gradient Descent

- **Chương:** M2 · Hồi quy & Tối ưu hóa
- **Mã bài tương tác:** `#ml05` (Bài chuyên sâu tương tác tùy biến ★)
- **Bối cảnh thực tế:** Hàm minh họa J(w)=(w−3)²/2 có đáy tại w=3. Độ dốc tại w là w−3.

## Chặng 1 & 2 · Bài học tương tác chuyên sâu (Thiết kế tùy biến)
- **Mục tiêu cảnh:** Hàm minh họa J(w)=(w−3)²/2 có đáy tại w=3. Độ dốc tại w là w−3.
- **Kiến thức thực hành:** Play tăng số bước, không thay dữ liệu hoặc ép loss giảm. Đây là gradient thực của hàm một biến.

### Câu hỏi đoán trước
- Phương án 1: Dừng ngay tại chỗ
- Phương án 2: Bò chậm tới đáy
- Phương án 3: Vọt lố qua đáy
- **Chân lý đối chiếu:** Khi α quá lớn, mỗi bước nhảy vọt qua đáy sang sườn đối diện cao hơn, khiến mất mát tăng vọt (phân kỳ).

## Chặng 3 · Câu kéo thả chốt quy tắc
- **Câu hoàn chỉnh:** Công thức cập nhật mỗi bước là `θ mới = θ cũ − ` **[α (learning rate)]** `×` **[độ dốc gradient]**. Khi viên bi dừng ngay đáy thì độ dốc bằng **[0]**.
- **Ngân hàng thẻ:** `α (learning rate)`, `độ dốc gradient`, `nhãn y thật`, `0`, `vô cực`

## Chặng 4 · Cặp ghép ghi nhớ & Đúc kết
- **Gradient g:** Chỉ hướng dốc lên của hàm mất mát tại điểm hiện tại
- **Trừ đi α·g:** Đi ngược hướng dốc lên để trượt xuống đáy thung lũng
- **Learning rate α:** Độ dài bước nhảy: quá nhỏ thì chậm, quá lớn dễ vọt lố

### Điểm cốt lõi
- **Hướng đi:** luôn trừ đi gradient (đi ngược chiều dốc lên) để giảm hàm mất mát.
- **Learning rate α:** quá nhỏ thì hội tụ rất chậm; quá lớn thì vọt lố và phân kỳ.
- **Điểm dừng lý tưởng:** khi độ dốc tiến về 0 ở đáy thung lũng lồi.

> **Quy tắc cập nhật Gradient Descent:** `θ mới = θ cũ − α · gradient`
