# ML22: Lan truyền ngược (Backprop)

- **Chương:** M5 · Mạng Nơ-ron (Neural Nets)
- **Mã bài tương tác:** `#ml22` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Ví dụ quy tắc chuỗi tuyến tính: x=2, h=w₁x, ŷ=w₂h, y=0, L=ŷ²/2. Đây là bước đệm trước sigmoid/BCE.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Đừng sợ ký hiệu `∂L/∂w₁`: nó chỉ hỏi *"Nếu nhích nhẹ `w₁` thêm 1 chút thì Lỗi `L` thay đổi mấy phần?"* Vì `w₁` phải đi qua cổng `w₂` ở phía sau, mức ảnh hưởng cứ **nhân nối tiếp nhau như 2 bánh răng xích**!
- **⚡ Nháp 10 giây:** Nhẩm hiệu ứng dây chuyền `x = 2 → h = w₁·x → ŷ = w₂·h`: đang có `x = 2, w₁ = 1, w₂ = 3`. Nếu nhích `w₁` thêm `0.1` làm `h` tăng `0.2`, thì đầu ra `ŷ = 3·h` tăng bao nhiêu? → *Đáp án:* **+0.6 (độ nhạy dây chuyền = 3×2 = 6)** (Mắt xích đầu nhân `x = 2`, mắt xích sau nhân `w₂ = 3` nên độ nhạy tổng cộng là `3 × 2 = 6` — chính là **Chain Rule**!)
- **Nhịp 1 (Linh (Quản lý)):** Khi mạng đoán sai tạo ra loss `L`, làm sao quy trách nhiệm để sửa cả trọng số ở tầng đầu **`w₁`** lẫn tầng cuối **`w₂`**? Ta không đoán mò — ta lần **ngược từ cuối `L` về đầu** bằng **Quy tắc dây chuyền (**Chain Rule**)**!
  - *Ghi chú hình ảnh:* Mỗi mắt xích nhân thêm độ nhạy cục bộ của chính nó dọc đường quay về.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Trong dây chuyền `x=2 → h=w₁x → ŷ=w₂h → L=(ŷ−0)²/2`: độ nhạy của **`w₂`** là **`ŷ · h`**, còn muốn quay tiếp về **`w₁`** thì nhân thêm mắt xích **`w₂`** qua **`ŷ · w₂ · x`**! Nhớ là **Backprop chỉ tính ra độ dốc để sửa** — còn **Gradient Descent / Optimizer** mới trực tiếp cập nhật trọng số.
  - *Ghi chú hình ảnh:* Thử kéo w₁ hoặc đặt w₂ = 0 để xem gradient chảy ngược qua từng mắt xích.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Theo quy tắc dây chuyền `∂L/∂w₁ = ŷ · w₂ · x`, điều gì xảy ra với gradient về **`w₁`** nếu trọng số tầng sau **`w₂ = 0`**?
  - [x] ∂L/∂w₁ cũng bằng 0 vì mắt xích nhân với w₂ = 0 đã chặn đường **(ĐÁP ÁN ĐÚNG)**
  - [ ] ∂L/∂w₁ tăng gấp đôi để bù cho w₂
  - [ ] ∂L/∂w₁ không bị ảnh hưởng bởi tầng sau w₂
- **Giải thích tức thì (StepSolveCard):** Vì đường về **`w₁`** phải đi qua mắt xích nhân **`w₂`**, hễ `w₂ = 0` thì cả `ŷ = 0` lẫn tích dây chuyền về `w₁` đều triệt tiêu về **`0`**!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Hiệu ứng mắt xích (Chain Rule): x=2 → h=w₁x → ŷ=w₂h → L=ŷ²/2
- **Hướng dẫn thao tác:** Thử hai cấu hình: kéo **`w₁ = 1.5, w₂ = 1`** để thấy gradient tầng sau tăng theo `h`, và đặt **`w₂ = 0`** để thấy dòng truyền ngược bị chặn.
- **Kịch bản `1. Tăng w₁ lên 1.5 (w₂ = 1)`:** Tăng w₁ lên 1.5 để quan sát gradient
  - *Phản hồi mô phỏng:* Khi `w₁ = 1.5`, `h = 3`, `ŷ = 3`: **`∂L/∂w₁ = 6`** và **`∂L/∂w₂ = 9`**. Một thay đổi ở tầng sớm kéo dây chuyền làm cả loss lẫn hai gradient tăng mạnh!
- **Kịch bản `2. Đặt w₂ = 0 (ngắt đường ngược)`:** Thử w₂ = 0 để xem tắc nghẽn
  - *Phản hồi mô phỏng:* Vì `w₂ = 0`, **`ŷ = 0`** và **`L = 0`** — cả hai gradient đều thành **`0`**, cho thấy tầng đầu phụ thuộc hoàn toàn vào các mắt xích phía sau nó.
- **Tổng kết trực quan (StepSolveCard):** **Thấy tận mắt dòng chảy Chain Rule hai chiều** — Mọi nốt tính toán lưu giá trị khi **đi xuôi (`x → L`)**, rồi dùng ngay các giá trị đó khi **đi ngược (`L → w₂ → w₁`)** bằng phép nhân dây chuyền. Nhờ tái sử dụng đạo hàm chung, chi phí tính rất rẻ!

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ định lý toán đứng sau Backprop (quy tắc dây chuyền), chiều đi của gradient, và ranh giới giữa tính gradient với cập nhật trọng số.
- **Câu hoàn chỉnh:** **Backpropagation** áp dụng **[Chain Rule]** đi ngược từ **[loss L]** về từng trọng số `w₂, w₁`. Mọi gradient ở các lớp đều dùng chung kết quả của một lượt **[Forward Pass]** duy nhất.
- **Thẻ từ nhiễu/đáp án:** `Chain Rule`, `Normal Equations`, `loss L`, `nhãn cụm`, `Forward Pass`, `Bootstrap`
- **Quy trình trực quan sau khi đúng:** Forward tính trước h, ŷ, L → Chain Rule nhân ngược từ L → Optimizer mới dùng gradient để sửa w

## Chặng 4 · Ghép thẻ & Đúc kết
- **Chain Rule:** Nhân các đạo hàm cục bộ nối tiếp từ loss về từng tham số
- **Dòng phụ thuộc w₂:** Thay đổi ở w₁ tác động lên L thông qua tầng sau w₂
- **Backprop vs Optimizer:** Backprop tính ra ∂L/∂w; SGD/Adam mới lấy số đó để cập nhật w

### Ghi nhớ cốt lõi
- **Chia sẻ kết quả xuôi:** Không cần tính lại cả mạng cho từng trọng số; dùng chung `h, ŷ` đã lưu ở Forward Pass.
- **Rủi ro Gradient triệt tiêu:** Nhân quá nhiều mắt xích nhỏ (<1) hoặc bằng 0 làm gradient teo tóp khi về tới tầng đầu.
- **Tách bạch 2 bước:** Bước 1: `backward()` tìm gradient; Bước 2: `step()` cập nhật `w ← w − η·grad`.

> **Quy tắc dây chuyền 2 tầng:** `Độ nhạy w₂ = (độ nhạy ŷ)·h · Độ nhạy w₁ = (độ nhạy ŷ)·w₂·x  (ký hiệu: ∂L/∂w)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Lệnh **`loss.backward()`** trong **Mini-LLM** chạy đúng thuật toán **Backpropagation** này để phân chia trách nhiệm lỗi cho từng ma trận trọng số trong suốt quá trình huấn luyện!
