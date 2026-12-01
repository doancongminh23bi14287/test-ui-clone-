# ML27: Bagging, Random Forest & OOB

- **Chương:** M6 · Không giám sát, Cây & Pipeline
- **Mã bài tương tác:** `#ml27` (Mô phỏng tương tác 4 chặng)
- **Bối cảnh thực tế:** Ba cây đã huấn luyện riêng có phiếu cho mẫu i là [1,0,1]. Bạn chọn cây nào đã thấy i trong bootstrap.

## Chặng 1 · Chuyện & Dạy trực quan trước
- **💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3):** Thay vì tin 1 cái cây dễ thiên vị, ta hỏi **100 cây (Random Forest)** mỗi cây học từ 1 túi dữ liệu bốc ngẫu nhiên khác nhau! Mẫu nào **không lọt vào túi của cây nào** thì chính cây ấy làm giám khảo **OOB** chấm công bằng!
- **Nhịp 1 (Linh (Quản lý)):** Một cây đơn lẻ dễ học vẹt dữ liệu nhiễu. **Random Forest** giải quyết bằng cách trồng hàng trăm cây khác nhau: mỗi cây được cấp một **tập Bootstrap** (bốc ngẫu nhiên có hoàn lại `N` mẫu từ tập Train) và một tập con đặc trưng ngẫu nhiên, rồi cùng **bỏ phiếu đa số**.
  - *Ghi chú hình ảnh:* Bốc có hoàn lại khiến trung bình mỗi cây chỉ thấy khoảng 63.2% số mẫu riêng biệt.
- **Nhịp 2 (Bạn (Trợ lý ML)):** Phần thú vị cực hay: khoảng **37% mẫu không lọt vào túi Bootstrap của cây nào đó** được gọi là **Out-Of-Bag (OOB)** đối với chính cây ấy! Để chấm thử mẫu `i` hoàn toàn công bằng, ta **chỉ lấy phiếu từ các cây chưa từng nhìn thấy mẫu `i`**!
  - *Ghi chú hình ảnh:* Chỉnh thanh Mask để giả lập cây nào đã từng học mẫu i và quan sát danh sách phiếu OOB.

### Câu hỏi kiểm tra trực giác (Sau khi đã giảng khái niệm)
- **Câu hỏi:** Để đánh giá **OOB** cho mẫu dữ liệu `i`, nếu Cây 2 **đã thấy `i`** trong tập huấn luyện còn Cây 1 và Cây 3 **chưa thấy `i`**, những cây nào được quyền bỏ phiếu OOB?
  - [x] Chỉ Cây 1 và Cây 3 **(ĐÁP ÁN ĐÚNG)**
  - [ ] Cả 3 cây đều bỏ phiếu cho công bằng
  - [ ] Chỉ Cây 2 vì nó thuộc mẫu i rồi
- **Giải thích tức thì (StepSolveCard):** Cây 2 đã nhìn thấy `i` lúc train nên cho nó chấm `i` chẳng khác gì xem đáp án trước! Phải lấy phiếu đúng từ **Cây 1 và Cây 3 (OOB)**.

## Chặng 2 · Thí nghiệm tương tác
- **Sân khấu mô phỏng:** Mỗi cây học trên túi Bootstrap khác nhau → kiểm thử chéo miễn phí
- **Hướng dẫn thao tác:** So sánh trường hợp chuẩn `mask = 2` (chỉ Cây 2 đã thấy `i`) với trường hợp cực đoan `mask = 7` (cả 3 cây đều đã thấy `i`).
- **Kịch bản `1. Mask = 2 (Cây 1 & 3 là OOB)`:** Thử Mask = 2 (có 2 cây OOB)
  - *Phản hồi mô phỏng:* Cây 2 bị loại khỏi hội đồng chấm `i`; **`Số cây OOB = 2`** (Cây 1 và Cây 3) cùng bỏ phiếu để ra **`Nhãn OOB = 1`**!
- **Kịch bản `2. Mask = 7 (cả 3 cây đã thấy i)`:** Thử Mask = 7 (không còn cây OOB)
  - *Phản hồi mô phỏng:* Khi cả 3 cây đều từng thấy `i`, **`Số cây OOB = 0`** → **không có phiếu OOB hợp lệ**! Ngoài đời phải trồng đủ nhiều cây (như 100 cây) để mọi mẫu đều có phiếu OOB.
- **Tổng kết trực quan (StepSolveCard):** **Hiểu cơ chế Bootstrap + OOB không tốn tập Validation riêng** — Mỗi cây thấy một mảnh Bootstrap khác nhau → **vừa giảm phương sai (tránh overfit), vừa tặng sẵn tập OOB** gồm những cây "chưa từng gặp mẫu `i`" để tự kiểm định.

## Chặng 3 · Chốt quy tắc (Kéo thả Cloze)
- **Gợi ý trước khi chốt:** Nhớ kỹ thuật lấy mẫu tạo đa dạng (Bootstrap) và quy tắc lọc cây bỏ phiếu cho OOB.
- **Câu hoàn chỉnh:** Random Forest tạo sự đa dạng nhờ mỗi cây học trên một tập **[Bootstrap]** khác nhau (bốc có hoàn lại). Khi đánh giá OOB cho mẫu `i`, ta chỉ dùng phiếu từ những cây **[chưa từng thấy]** mẫu `i`; còn với cây đơn lẻ nếu để `mask = 7` không sót cây nào thì điểm OOB bị **[thiếu]**.
- **Thẻ từ nhiễu/đáp án:** `Bootstrap`, `Test rò rỉ`, `chưa từng thấy`, `đã thuộc lòng`, `thiếu`, `tăng gấp đôi`
- **Quy trình trực quan sau khi đúng:** Bootstrap + chọn ngẫu nhiên cột → Bỏ phiếu đa số giảm overfit → OOB chỉ hỏi cây chưa thấy mẫu i

## Chặng 4 · Ghép thẻ & Đúc kết
- **Bootstrap Sampling:** Bốc ngẫu nhiên có hoàn lại N mẫu để huấn luyện từng cây
- **Out-Of-Bag (OOB):** Các cây không chứa mẫu i được dùng làm giám khảo kiểm định i
- **Vì sao mạnh hơn 1 cây?:** Sai số ngẫu nhiên của nhiều cây độc lập tự triệt tiêu khi bỏ phiếu

### Ghi nhớ cốt lõi
- **Bagging + Random Subspace:** Không chỉ lấy ngẫu nhiên dòng (Bootstrap), Random Forest còn lấy ngẫu nhiên một nhóm cột ở mỗi lần chia nút để các cây không giống hệt nhau.
- **OOB = K-Fold miễn phí:** Với số cây đủ lớn (~100+), OOB Score phản ánh gần sát hiệu năng Validation mà không phải cắt bớt dữ liệu train.
- **Không ngoại suy vượt vùng:** Vì cây chia theo ngưỡng, Random Forest dự đoán hồi quy không thể vượt quá giá trị min/max từng thấy ở Train.

> **Dự đoán OOB:** `ŷ_OOB(xᵢ) = Vote({ T_b(xᵢ) : i ∉ Bootstrap_b })`
