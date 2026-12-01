# ML24: Đánh giá cụm: Rand & Jaccard

- **Chương:** M6 · Không giám sát, Cây & Pipeline
- **Mã bài tương tác:** `#ml24` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Phân hoạch A=[0,0,1]. Bạn chọn phân hoạch B để so từng cặp mẫu.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Đừng so tên số `"Cụm 0"` hay `"Cụm 1"` vì tên chỉ là nhãn dán đổi được! Hãy bốc từng **cặp 2 điểm `(i, j)`** rồi hỏi: *"Cả hai cách chia có đồng ý hai điểm này chung nhà hay khác nhà không?"*
- **Nhịp 1 (Linh (Quản lý)):** Trong bài toán **không nhãn** như K-Means (`ML23`), máy có thể gọi nhóm A là **Cụm 0** còn một thuật toán khác gọi đúng nhóm đó là **Cụm 1**. Nếu dùng Accuracy so thẳng nhãn số `[0,0,1]` với `[1,1,0]`, điểm sẽ thành `0%` oan ức!
  - *Ghi chú hình ảnh:* Tên số cụm (0, 1, 2) hoàn toàn tùy ý — chỉ cấu trúc gom nhóm mới quan trọng.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Giải pháp rất khéo: ta xét mọi **cặp điểm `(i, j)`** xem cả hai phân hoạch có đồng thuận *"cùng cụm hay khác cụm"* không! **Chỉ số Rand** đếm tỉ lệ cặp đồng thuận trên tổng số cặp; còn **Jaccard** chặt hơn khi chỉ chia trên các cặp cùng cụm ít nhất ở một phía (bỏ qua cặp khác-cụm hiển nhiên).
  - *Ghi chú hình ảnh:* Thử chuyển chế độ giữa Đổi tên cụm (0) và Khác nhóm thật sự (1) bên cạnh.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Nếu phân hoạch A gán `[0, 0, 1]` và phân hoạch B gán `[1, 1, 0]` cho 3 điểm, chỉ số **Rand** giữa A và B bằng bao nhiêu?
  - [x] 1.0 (cấu trúc gom nhóm giống hệt nhau) **(ĐÁP ÁN ĐÚNG)**
  - [ ] 0.0 (vì không có số cụm nào trùng nhau)
  - [ ] 0.5 (vì đổi một nửa nhãn)
- **Giải thích tức thì (StepSolveCard):** Cặp `(0,1)` đều **Cùng cụm**, còn `(0,2)` và `(1,2)` đều **Khác cụm** ở cả A lẫn B! Đồng thuận `3/3` cặp nên **`Rand = 1.0`**.

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** So cặp điểm "cùng cụm / khác cụm" thay vì so tên số cụm
- **Hướng dẫn thao tác:** Bấm 2 chế độ **0 = chỉ đổi tên cụm** và **1 = phá vỡ cấu trúc nhóm** để xem bảng cặp và Rand/Jaccard thay đổi ra sao.
- **Kịch bản `0. Chỉ đổi tên (0↔1)`:** Kiểm tra khi chỉ tráo tên nhãn 0 và 1
  - *Phản hồi mô phỏng:* Dù nhãn đảo thành `[1, 1, 0]`, cả **3/3 cặp** đều đồng ý (*Cùng / Khác / Khác*): **`Rand = 1`**, **`Jaccard = 1`**!
- **Kịch bản `1. Chia nhóm khác hẳn`:** Kiểm tra khi ghép khác cấu trúc
  - *Phản hồi mô phỏng:* Khi điểm `0` tách khỏi `1` để nhập với `2` (`[0, 1, 1]`), chỉ còn cặp `(0,1)`... à không, 2 cặp đổi vai nhau khiến **`Rand = 0.33`** và **`Jaccard = 0`**!
- **Tổng kết trực quan (StepSolveCard):** **Đánh giá phân cụm bằng cấu trúc cặp thay vì tên số** — Mọi phép hoán vị tên cụm (`0 ↔ 1 ↔ 2`) phải cho điểm tương đồng tuyệt đối `1.0`. So sánh **cặp điểm cùng/khác cụm** giải quyết triệt để vấn đề đổi nhãn tùy ý.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ yếu tố ta so sánh trong Rand/Jaccard (cặp điểm hay nhãn thô) và trường hợp đổi tên nhãn.
- **Câu hoàn chỉnh:** Vì số thứ tự cụm chỉ là tên gọi tùy ý, đánh giá phân cụm không so thẳng nhãn số như Accuracy mà so theo **[từng cặp điểm]** (cùng nhóm hay khác nhóm). Nếu chỉ **[đổi tên cụm]** giữa `0` và `1`, cả Rand và **[Jaccard]** đều giữ nguyên `1.0`.
- **Thẻ từ nhiễu/đáp án:** `từng cặp điểm`, `giá trị tuyệt đối`, `đổi tên cụm`, `chuẩn hóa Z-score`, `Jaccard`, `RMSE`
- **Quy trình trực quan sau khi đúng:** Số cụm 0/1 chỉ là nhãn giả → Xét mọi cặp điểm (i, j) → Hoán vị tên giữ nguyên điểm 1.0

## Chặng 4 · Ghép thẻ & Đúc kết
- **Hoán vị tên cụm:** Đổi 0↔1 không thay đổi cấu trúc nhóm thực chất
- **Rand Index:** Tỉ lệ cặp điểm đồng thuận (cùng-cùng hoặc khác-khác)
- **Jaccard cặp cụm:** Chỉ xét các cặp có mặt chung cụm để tránh phồng điểm nhờ cặp tách rời

### Ghi nhớ cốt lõi
- **Cấm dùng Accuracy trực tiếp:** Accuracy đòi hỏi tên lớp cố định; cụm 0 và cụm 1 của K-Means không có ý nghĩa thứ tự.
- **Tư duy theo cặp (Pairwise):** N*(N−1)/2 cặp giúp biến mọi phân hoạch thành bài toán đồng thuận cùng/khác nhóm.
- **Bước tiếp theo:** Trong thực tế dùng thêm Adjusted Rand Index (ARI) để trừ đi mức trùng hợp ngẫu nhiên.

> **Rand Index theo cặp:** `Rand = (TP_cặp + TN_cặp) / C(N, 2)`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Khi bạn gom nhóm hàng nghìn đoạn tài liệu theo chủ đề để nạp vào bộ nhớ **Mini-LLM (`RAG`)**, `Rand / Jaccard` giúp kiểm chứng độ ổn định của các chủ đề bất chấp tên số thứ tự cụm.
