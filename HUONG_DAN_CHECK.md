# Hướng Dẫn Mở & Kiểm Tra Khóa Học ML01 – ML28 Tương Tác

## Cách 1: Mở thẳng 1 file HTML duy nhất (Không cần cài đặt)
- Mở file `MO_XEM_NGAY_ML_Tuong_Tac.html` trong thư mục này bằng trình duyệt (Chrome / Edge / Firefox).
- Hoặc mở trực tiếp một bài bất kỳ qua hash trên URL:
  - `MO_XEM_NGAY_ML_Tuong_Tac.html#ml03` (bài Chuẩn hóa & Data Leakage mới thiết kế lại)
  - `MO_XEM_NGAY_ML_Tuong_Tac.html#ml01` đến `#ml28`

## Cách 2: Chạy môi trường React + Vite để chỉnh sửa code
- Mã nguồn hoàn chỉnh nằm trong `source/src/` (và đã đồng bộ sang `../app/src/`):
  ```bash
  cd "../app"
  npm run dev -- --port 5175
  ```
- Truy cập: `http://127.0.0.1:5175/?demo=ml03` (hoặc `?demo=ml01` .. `ml28`).

## Kho bài giảng theo từng thư mục
- Toàn bộ 28 bài học đã được tách thành **28 thư mục riêng biệt** trong `lessons/` (`ML01-...`, `ML02-...`, ..., `ML28-...`) kèm file mục lục tổng hợp [NOI_DUNG_28_BAI_ML.md](./NOI_DUNG_28_BAI_ML.md).
- Các bài **ML01–ML06** và **ML23** là các bài tương tác chuyên sâu thiết kế riêng; **ML03** đã được thiết kế lại hoàn toàn theo chuẩn **dạy Train/Test & ngoại lai trước khi kiểm tra Data Leakage**; các bài **ML07–ML22** và **ML24–ML28** đi kèm mô phỏng trực tiếp 4 chặng với đồ thị SVG/bảng số liệu và thẻ tóm tắt sau mỗi câu hỏi.
