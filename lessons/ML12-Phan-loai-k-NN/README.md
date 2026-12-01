# ML12: Phân loại k-NN

- **Chương:** M3 · Phân loại & Tối ưu bậc 2
- **Mã bài tương tác:** `#ml12` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Ba điểm vị trí [0,4,7] có nhãn [1,0,1]. Query là vị trí của hồ sơ mới.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Dùng đúng **định lý Pytago** (`khoảng cách = √(Δx² + Δy²)`) để tìm `k` hàng xóm gần điểm mới nhất, rồi bầu theo phe đa số — nhớ **chuẩn hóa thang đo** trước!
- **Nhịp 1 (Linh (Quản lý)):** Có thuật toán nào **không cần luyện tham số `w, b` trước**, cứ có nhà mới tới là nhìn xem mấy căn láng giềng sát vách thuộc loại nào rồi quyết theo số đông không?
  - *Ghi chú hình ảnh:* Thuật toán dựa trên khoảng cách gọi là k-Nearest Neighbors (k-NN).
- **Nhịp 2 (Bạn (Trợ lý ML)):** Đó chính là **k-NN**! Ta đo **khoảng cách Euclid** từ điểm mới (`Query`) tới mọi điểm đã biết, chọn **`k` hàng xóm gần nhất** rồi cho chúng **bỏ phiếu theo đa số**!
  - *Ghi chú hình ảnh:* Vị trí Query và số k thay đổi thì tập hàng xóm được chọn và kết quả phiếu cũng đổi theo.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Vì k-NN đo **khoảng cách trực tiếp** giữa các đặc trưng, điều gì xảy ra nếu quên **Chuẩn hóa** (như Diện tích `0..100` vs Số phòng `1..5`)?
  - [x] Khoảng cách bị lệch theo cột lớn **(ĐÁP ÁN ĐÚNG)**
  - [ ] Không ảnh hưởng gì cả
  - [ ] Số k tự động tăng lên
- **Giải thích tức thì (StepSolveCard):** Chênh `10 m²` góp `10² = 100` vào khoảng cách trong khi chênh `2 phòng` chỉ góp `2² = 4` — cột đơn vị lớn sẽ quyết định toàn bộ ai là hàng xóm gần nhất!

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Gần mực thì đen: Bỏ phiếu từ k điểm gần nhất
- **Hướng dẫn thao tác:** Kéo **Vị trí Query** dọc trục và thay đổi **`k` (1, 2, 3)** để xem bảng khoảng cách và kết quả bầu phiếu thay đổi!
- **Kịch bản `1. Query = 5.0 với k = 1`:** Thử Query gần vùng ranh giới với k = 1
  - *Phản hồi mô phỏng:* Với `k = 1`, Query = 5.0 chỉ hỏi đúng 1 điểm gần nhất là `x = 4` (nhãn `0`) → chốt nhãn `0`!
- **Kịch bản `2. Query = 5.0 với k = 3`:** Tăng k = 3 tại cùng vị trí Query để so phiếu bầu
  - *Phản hồi mô phỏng:* Khi `k = 3`, cả 3 điểm `[0, 4, 7]` cùng bỏ phiếu `[1, 0, 1]` → phe nhãn `1` thắng `2–1`!
- **Tổng kết trực quan (StepSolveCard):** **Thấy rõ vai trò của k trong việc quyết định nhãn tại ranh giới** — k nhỏ (`k=1`) rất nhạy với nhiễu cục bộ; k lớn mượt ranh giới hơn nhưng có thể làm nhòe ranh giới giữa các cụm.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ công thức tính khoảng cách giữa hai điểm và lưu ý về đơn vị đo trước khi dùng k-NN.
- **Câu hoàn chỉnh:** k-NN dự đoán bằng cách lấy **[phiếu đa số]** của `k` điểm có **[khoảng cách Euclid]** nhỏ nhất tới điểm cần đoán; trước khi đo cần **[chuẩn hóa]** các đặc trưng để tránh lệch thang đo.
- **Thẻ từ nhiễu/đáp án:** `phiếu đa số`, `tâm cụm`, `khoảng cách Euclid`, `hệ số hồi quy`, `chuẩn hóa`, `xáo trộn`
- **Quy trình trực quan sau khi đúng:** Chuẩn hóa đặc trưng → Đo khoảng cách tới Query → Bỏ phiếu đa số k điểm

## Chặng 4 · Ghép thẻ & Đúc kết
- **Khoảng cách Euclid:** Đo độ gần gũi hình học √Σ(xⱼ − qⱼ)² giữa hai mẫu
- **Tham số k nhỏ (k=1):** Ranh giới gắt, dễ bị ảnh hưởng bởi 1 điểm nhiễu lẻ
- **Chuẩn hóa trước k-NN:** Bắt buộc để cột số lớn không áp đảo phép đo khoảng cách

### Ghi nhớ cốt lõi
- **Lazy learner:** k-NN không học công thức trước mà lưu dữ liệu train để so sánh lúc dự đoán.
- **Chọn k lẻ cho bài 2 lớp:** Giúp tránh tình huống hòa phiếu, hoặc phải quy ước rõ cách phá hòa.
- **Nhạy với đơn vị & số chiều:** Luôn chuẩn hóa (fit trên Train!) trước khi tính khoảng cách Euclid.

> **Khoảng cách Euclid & Biểu quyết k-NN:** `d(x, q) = √Σ(xⱼ − qⱼ)² · Chọn nhãn đa số trong k láng giềng`

- **🤖 Ứng dụng vào Mini-LLM của bạn:** Tư duy "tìm `k` vector gần nhất" chính là cốt lõi của hệ thống **RAG (tìm tài liệu thông minh)**: khi bạn hỏi Mini-LLM kiến thức riêng, nó tìm `k` đoạn văn bản gần câu hỏi nhất để đọc trước khi trả lời!
