# ML11: Phương pháp Newton & Hessian

- **Chương:** M3 · Phân loại & Tối ưu bậc 2
- **Mã bài tương tác:** `#ml11` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Minh họa J(w)=h×w²/2, gradient g=h×w và Hessian=h>0. Điểm bắt đầu w=2.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Nếu **Gradient Descent** sải bước đều đặn theo độ dốc `g`, thì **phương pháp Newton** nhìn thêm **độ rộng của đáy bát (`H`)**: bát càng hẹp và cong gắt, bước nhảy `g / H` tự thu gọn lại cho vừa!
- **⚡ Nháp 10 giây:** Tính nhẩm bước Newton `bước = g / H`: nếu độ dốc đang là `g = 6` và độ cong của thung lũng là `H = 3`, bước nhảy bằng bao nhiêu? → *Đáp án:* **bước = 2** (Lấy độ dốc chia độ cong: `6 / 3 = 2`. Nơi nào bát hẹp hơn (`H` to hơn), bước nhảy tự thu nhỏ lại!)
- **Nhịp 1 (Linh (Quản lý)):** Với Gradient Descent (bài ML05), ta phải mò thủ công hệ số `α`: chọn nhỏ quá thì bò chậm, lớn quá lại vọt lố. Có cách nào tự điều chỉnh kích thước bước theo **độ cong** của thung lũng không?
  - *Ghi chú hình ảnh:* Cùng một độ dốc, thung lũng hẹp (cong gắt) cần bước nhỏ hơn thung lũng thoai thoải.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Có! **Phương pháp Newton** đo thêm **độ cong bậc hai (Hessian `H`)** rồi chia độ dốc cho độ cong: **`w_mới = w − g / H`**. Thung lũng càng hẹp (`H` càng lớn), bước nhảy tự động thu ngắn lại!
  - *Ghi chú hình ảnh:* Trên hàm parabol chuẩn, Newton nhảy đúng 1 bước về ngay đáy.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Trong công thức Newton `w_mới = w − g / H`, khi độ cong **`H` tăng lớn (thung lũng rất hẹp và dốc)** mà giữ nguyên `g`, kích thước bước nhảy `|g/H|` sẽ ra sao?
  - [x] Tự thu nhỏ bước nhảy lại **(ĐÁP ÁN ĐÚNG)**
  - [ ] Phóng to bước nhảy ra
  - [ ] Không phụ thuộc vào H
- **Giải thích tức thì (StepSolveCard):** Vì chia cho độ cong `H` ở mẫu số, nơi nào thung lũng càng uốn cong gắt (`H` lớn), bước nhảy Newton tự thu ngắn lại để không vọt lố!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Dùng độ cong Hessian để tự chỉnh bước: w_mới = w − g/H
- **Hướng dẫn thao tác:** Kéo **Độ cong `h`** từ thoai thoải (`0.5`) lên gắt (`5.0`) để xem hình dáng thung lũng thay đổi, và xem Newton chia `g / H` nhảy về ngay `w = 0` trong 1 bước!
- **Kịch bản `1. Thung lũng thoai thoải (h = 0.5)`:** Thử độ cong thấp h ≤ 1.0
  - *Phản hồi mô phỏng:* Khi `h = 0.5`, cả `g = 1.0` và `H = 0.5` đều nhỏ; `g/H = 2` đưa thẳng `w = 2` về `0`!
- **Kịch bản `2. Thung lũng rất hẹp (h = 4.5)`:** Tăng độ cong cao h ≥ 4.0
  - *Phản hồi mô phỏng:* Khi `h = 4.5`, parabol dựng đứng (`J = 9`), gradient `g = 9`, chia cho `H = 4.5` vẫn triệt tiêu chính xác về `w = 0`!
- **Tổng kết trực quan (StepSolveCard):** **Nắm được trực giác bước tối ưu bậc 2 (Newton)** — Thay vì dùng bước `α` cố định, Newton dùng độ cong Hessian `H` để tự cân chỉnh bước đi theo hình học của hàm mất mát.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ bậc đạo hàm của Gradient vs Hessian, và lý do người ta đôi khi cộng thêm `λI` vào Hessian khi giải hệ phương trình.
- **Câu hoàn chỉnh:** Gradient là đạo hàm bậc nhất, còn Hessian `H` là **[ma trận đạo hàm bậc hai]** mô tả độ cong. Bước Newton đa biến giải hệ **[Hs = g]**; khi `H` khó nghịch đảo ta thêm hệ số **[damping λI]** để ổn định.
- **Thẻ từ nhiễu/đáp án:** `ma trận đạo hàm bậc hai`, `độ dốc bậc một`, `Hs = g`, `y = ax + b`, `damping λI`, `dropout`
- **Quy trình trực quan sau khi đúng:** Đo g (bậc 1) & H (bậc 2) → Giải (H + λI)s = g → Cập nhật w − s

## Chặng 4 · Ghép thẻ & Đúc kết
- **Hessian H:** Ma trận đạo hàm bậc hai đo độ cong bề mặt hàm mất mát
- **Bước Newton s = H⁻¹g:** Tự điều chỉnh bước nhảy theo độ cong, không cần dò α thủ công
- **Damping λI:** Cộng thêm vào đường chéo H giúp giải hệ ổn định khi H suy biến

### Ghi nhớ cốt lõi
- **Nhanh vượt trội ở bài toán vừa:** Logistic regression thường dùng biến thể Newton/Quasi-Newton vì số chiều vừa phải và hàm lồi.
- **Giới hạn ở Deep Learning:** Với mạng hàng triệu tham số, lưu ma trận Hessian d×d là bất khả thi nên ta quay lại SGD/Adam.
- **Damping an toàn:** Thêm λI giúp hướng bước đi luôn giảm loss ngay cả khi độ cong không lý tưởng.

> **Bước cập nhật Newton (có damping ổn định):** `(H + λI) s = g · w_mới = w − s  (1 biến: g / H)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Trong **Mini-LLM** có hàng triệu trọng số, lập bảng độ cong `H` rất tốn bộ nhớ; vì thế bộ tối ưu **AdamW** dùng cho LLM học theo ý tưởng "tự điều chỉnh bước theo độ gập ghềnh" nhưng nhẹ hơn rất nhiều!
