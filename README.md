# Demo giao diện Machine Learning

Bản thử nghiệm độc lập để xem 28 bài ML; không kết nối backend hay database. Một số bài còn là bản nháp, chưa có chạy Python, chấm điểm hoặc lưu tiến độ.

## Chạy bản có sẵn

Cần Python 3. Clone hoặc tải ZIP của repository, sau đó trong terminal:

```bash
cd ban_chay_san
python3 -m http.server 5178 --bind 127.0.0.1
```

Trên Windows thay `python3` bằng `py`. Mở http://127.0.0.1:5178 và bấm **Xem 28 bài ML**. Nhấn Ctrl+C để dừng.

## Chạy mã nguồn

Cần Node.js 20.19+ hoặc 22.12+:

```bash
cd ma_nguon
npm ci
npm run dev -- --host 127.0.0.1 --port 5178
```

Lần đầu cài gói cần Internet. Hình mô phỏng theo chủ đề; một số câu trắc nghiệm có hình riêng theo dữ kiện.
