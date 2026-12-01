# Demo Khóa Học Machine Learning Tương Tác (ML01 – ML28)

Bản web tương tác 28 bài học Machine Learning theo phong cách trực quan 4 chặng (**1. Chuyện & Câu đoán → 2. Mô phỏng tương tác → 3. Chốt quy tắc kéo thả → 4. Ghép thẻ ghi nhớ**). Không cần backend hay database.

## Xem bản Deploy Online (GitHub Pages)
- Link demo trực tuyến: **https://doancongminh23bi14287.github.io/test-ui-clone-/**
- Mở thẳng một bài cụ thể bằng query hoặc hash, ví dụ:
  - Xưởng Mini-LLM (dự án đầu ra): `?demo=mini_llm` hoặc `#mini_llm`
  - Bài ML03 mới (Chuẩn hóa & Data Leakage): `?demo=ml03` hoặc `#ml03`
  - Ôn tập cuối chương: `?demo=rev_m1` .. `?demo=rev_m6`
  - Bài ML01 – ML28: `?demo=ml01` .. `?demo=ml28`

## Điểm nổi bật trong bản cập nhật mới
- **Chuẩn hóa dễ hiểu cho học sinh THPT (Lớp 10–12):** Mỗi bài mở đầu đều có **💡 Gợi ý mở đầu** theo trực giác toán phổ thông, 8 bài toán nặng có thêm **⚡ Nháp 10 giây** tính nhẩm nhanh, kèm thuật ngữ bấm-mở giải thích ngay trong câu (`Glossary`).
- **Định hướng đầu ra xây dựng Mini-LLM:** Cuối mỗi bài đều có hộp **🤖 Ứng dụng vào Mini-LLM của bạn**, kết nối trực tiếp tới **🚀 Xưởng Mini-LLM tương tác** (`Token & Embedding → Softmax(z/T) → Cross-Entropy Loss & Backprop 1 bước → Lộ trình tự dựng`).
- **Đủ lộ trình 28 bài (`ML01`–`ML28`) + 6 bài Ôn tập chương (`rev_m1`–`rev_m6`)**, giữ nguyên nguyên lý dạy trực quan trước khi kiểm tra (`Train vs Test`, `Data Leakage`, `Decision Box XOR`, `PCA` kéo thả, `K-Means Elbow`).
- **Phản hồi & Tóm tắt tức thì (`StepSolveCard`):** Sau khi kiểm tra câu đoán, hoàn thành mô phỏng hoặc chốt quy tắc đều có khung tóm tắt trực quan vấn đề vừa giải quyết.
- **Kho bài giảng 28 thư mục:** Xem nội dung chi tiết từng bài tại [`lessons/`](./lessons) và [`NOI_DUNG_28_BAI_ML.md`](./NOI_DUNG_28_BAI_ML.md), hoặc tải file chạy offline 1 chạm [`MO_XEM_NGAY_ML_Tuong_Tac.html`](./MO_XEM_NGAY_ML_Tuong_Tac.html).

## Chạy bản có sẵn (`ban_chay_san`)
```bash
cd ban_chay_san
python3 -m http.server 5178 --bind 127.0.0.1
```
Mở `http://127.0.0.1:5178`.

## Chạy mã nguồn (`ma_nguon`)
Cần Node.js 20.19+ hoặc 22.12+:
```bash
cd ma_nguon
npm ci
npm run dev -- --host 127.0.0.1 --port 5178
```
Mở `http://127.0.0.1:5178` (hoặc `http://127.0.0.1:5178/?demo=ml03`).
