# ML26: Cây quyết định & Gini Impurity

- **Chương:** M6 · Không giám sát, Cây & Pipeline
- **Mã bài tương tác:** `#ml26` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Bốn mẫu x=[1,2,3,4], nhãn [0,0,1,1]. Bên trái nhận x≤ngưỡng.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Cây quyết định giống trò chơi **đoán 20 câu hỏi Có/Không** (`x ≤ mốc?`): ở mỗi nút, nó chọn vết cắt nào tách hai giỏ con **sạch sẽ / thuần 1 nhãn nhất** (**độ hỗn tạp Gini** thấp nhất)!
- **Nhịp 1 (Linh (Quản lý)):** Khác với hồi quy vẽ đường chéo hay K-Means tính khoảng cách, **Cây quyết định (Decision Tree)** hỏi từng câu **cắt trục vuông góc** dạng *"x ≤ t đúng hay sai?"* để chia rổ dữ liệu làm nhánh Trái và nhánh Phải.
  - *Ghi chú hình ảnh:* Mỗi nút trong cây chọn 1 đặc trưng và 1 ngưỡng chia tốt nhất.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Làm sao cây biết ngưỡng `t` nào chia đẹp nhất? Nó đo **độ hỗn tạp Gini**: một giỏ pha trộn 50% nhãn `0` và 50% nhãn `1` có **`Gini = 0.5`** (rất lẫn lộn); còn giỏ chỉ chứa toàn một nhãn duy nhất có **`Gini = 0`** (thuần khiết tuyệt đối)! Cây chọn ngưỡng làm **mức giảm Gini** lớn nhất.
  - *Ghi chú hình ảnh:* Kéo ngưỡng t giữa 1.5, 2.5 và 3.5 để nhìn hai rổ Trái/Phải gom nhãn.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Với 4 điểm `x = 1, 2` (nhãn `0`) và `x = 3, 4` (nhãn `1`), đặt ngưỡng cắt tại **`t = 2.5`** sẽ tạo ra kết quả thế nào?
  - [x] Gini sau chia = 0 (hai nhánh hoàn toàn thuần khiết) **(ĐÁP ÁN ĐÚNG)**
  - [ ] Gini sau chia = 0.5 (vẫn lẫn lộn như cũ)
  - [ ] Cây báo lỗi vì thiếu nhãn ở giữa
- **Giải thích tức thì (StepSolveCard):** Vì `1, 2 ≤ 2.5` vào nhánh Trái (toàn nhãn `0`) và `3, 4 > 2.5` vào nhánh Phải (toàn nhãn `1`), cả hai nhánh đều sạch bóng tạp chất nên **`Gini sau chia = 0`**!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Chọn ngưỡng chia t sao cho hai nhánh "thuần khiết" nhất
- **Hướng dẫn thao tác:** So sánh ngưỡng chia lệch (`t = 1.5`) với ngưỡng chia hoàn hảo (`t = 2.5`) để thấy hai thống kê `Gini sau chia` và `Giảm Gini`.
- **Kịch bản `1. Chia lệch tại t = 1.5`:** Thử chia lệch t = 1.5
  - *Phản hồi mô phỏng:* Nhánh Trái có 1 mẫu `0`, nhưng nhánh Phải dính lẫn `[0, 1, 1]` nên **`Gini sau chia = 0.33`**, chỉ giảm được `0.17` độ hỗn tạp.
- **Kịch bản `2. Chia chuẩn tại t = 2.5`:** Kéo về ngưỡng thuần khiết t = 2.5
  - *Phản hồi mô phỏng:* Tách đôi hoàn hảo: Trái toàn `0`, Phải toàn `1`! **`Gini sau chia = 0`** và **`Giảm Gini = 0.5`** tối đa!
- **Tổng kết trực quan (StepSolveCard):** **Cây quyết định chia nhánh bằng tối ưu Gini** — Thay vì tính khoảng cách hay chuẩn hóa thước đo, Cây quyết định chỉ cần so sánh **thứ tự `x ≤ t`** rồi chọn ngưỡng cho hai nhánh con **thuần nhãn nhất (Gini thấp nhất)**.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ giá trị Gini khi một giỏ hoàn toàn thuần 1 nhãn, khi pha 50-50, và mục tiêu chọn ngưỡng `t`.
- **Câu hoàn chỉnh:** Cây quyết định đặt điều kiện dạng `x ≤ t` để tách mẫu vào hai nhánh. Một nhánh chứa **100% cùng một nhãn** có độ hỗn tạp **[Gini]** bằng `0`; thuật toán luôn chọn ngưỡng giúp **[giảm]** Gini nhiều nhất, và đặc biệt không đòi hỏi bước **[chuẩn hóa]** thước đo đơn biến.
- **Thẻ từ nhiễu/đáp án:** `Gini`, `MAE`, `giảm`, `làm tăng`, `chuẩn hóa`, `dự đoán`
- **Quy trình trực quan sau khi đúng:** Giỏ thuần 1 nhãn -> Gini = 0 → Tính tổng Gini có trọng số 2 nhánh → Chọn t tối đa hóa mức giảm Gini

## Chặng 4 · Ghép thẻ & Đúc kết
- **Gini = 0:** Nhánh thuần khiết 100%, không cần chia tiếp nữa
- **Giảm Gini (Gain):** Gini cha trừ tổng có trọng số Gini hai nhánh con
- **Bất biến co giãn đơn điệu:** Đổi từ mét sang cm không làm thay đổi thứ tự so ngưỡng x ≤ t

### Ghi nhớ cốt lõi
- **Thuật toán tham lam (Greedy):** Tại mỗi nút, cây chọn vết cắt tốt nhất ngay lúc đó chứ không nhìn trước 10 tầng sau.
- **Kiểm soát độ sâu:** Không giới hạn `max_depth` hoặc `min_samples_leaf`, cây sẽ chẻ tới tận từng điểm nhiễu và overfit.
- **Gộp nhiều cây -> Forest:** Một cây yếu và dễ rung lắc khi đổi dữ liệu, nên bài sau ta ghép cả rừng cây!

> **Độ hỗn tạp Gini:** `Gini(S) = 1 − Σ pₖ² · ΔGini = Gini(cha) − Σ (nᵢ/n)·Gini(conᵢ)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Trong hệ thống **Mini-LLM thực tế**, Decision Tree thường đứng ở bước định tuyến (`Router`): hỏi nhanh các điều kiện `if/else` xem nên gọi công cụ tính toán hay gọi LLM trả lời.
