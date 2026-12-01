# Ghi Chú Tham Khảo Brilliant vs Ứng Dụng Hiện Tại (ML01–ML28)

Ghi chép rút ra từ việc khảo sát trực tiếp các khóa học liên quan đến ML/Data trên Brilliant (`Clustering & Classification` · 27 bài/236 bài tập, `Regression` · 23 bài/210 bài tập, `Introduction to Neural Networks` · 15 bài/112 bài tập, `How AI Works` · 31 bài/94 bài tập, `Predicting with Probability` · 15 bài/88 bài tập) và đối chiếu với bản web của mình.

---

## 1. Những điểm Brilliant đang làm TỐT HƠN hẳn bản của mình

### A. Tương tác "chạm thẳng vào mô hình" thay vì chỉ kéo thanh trượt (Direct Manipulation)
- **Brilliant làm thế nào:**
  - *Building a Simple Classifier (`Clustering & Classification · Level 4`):* Người học **kéo trực tiếp 2 chốt ghim (pin handles)** ngay trên viền biểu đồ phân tán; hai nửa mặt phẳng đổi màu (cam vs tím) tức thì theo đường phân cách mà không cần hộp slider tách rời.
  - *Building an XOR Gate (`Introduction to Neural Networks · Level 2`):* Biến Perceptron thành **"Decision Box" trực quan** — có 2 công tắc bật/tắt (`off/on`), 2 cột thanh tín hiệu trọng số, nút `＋/－` chỉnh ngưỡng Bias và **bóng đèn LED ở đỉnh hộp**. Thậm chí cho hẳn nút *"This seems impossible"* để học viên **tự thử thất bại với 1 nơron trước** rồi mới thấy nhu cầu ghép tầng ẩn.
  - *Min-Max Scaling (`Level 3`):* Thay vì hiện ngay công thức `(x - min) / (max - min)`, Brilliant cho **nút `◀ ▶` chuyển pha hoạt ảnh 3 bước (`PYear` → `PYear - 2.5` → `PYearNorm`)** trên ~100 điểm dữ liệu thật (`PYear` vs `TMin`), giúp mắt thấy trực tiếp đám điểm tụt xuống gốc `0` rồi co về `[0, 1]`.
- **Điểm cần nâng cấp ở app mình:**
  - Các bài flagship (`ML02, ML04, ML23`) đã cho kéo điểm/tâm trực tiếp rất tốt, nhưng phần lớn cụm bài `ML07–ML22, ML24–ML28` vẫn đang phụ thuộc vào thanh `<input type="range">` + 2 nút preset + bảng số bên dưới. Cần ưu tiên thêm **kéo đường phân cách (`ML19`), bóng đèn/công tắc Perceptron (`ML19`), xoay trục bằng kéo tay trên SVG (`ML25`), và nút Play `◀ ▶` chuyển pha biến đổi (`ML03, ML25`)**.

### B. Tải nhận thức cực nhẹ: 1 màn chỉ 1 việc (Micro-step Progressive Reveal)
- **Brilliant làm thế nào:**
  - Mỗi bước chỉ gồm **1 tiêu đề ngắn + 1–2 câu dẫn + 1 đồ thị hoặc 1 câu hỏi**; tuyệt đối không bày đồng thời biểu đồ + 4 ô thống kê + bảng 6 dòng + hộp nhiệm vụ + 2 hộp thoại cùng lúc.
  - Khi bấm `Check` xong có feedback gọn (*"That's it!"*, viền xanh phát sáng, mascot Koji phản hồi, nút `Why?` tùy chọn để mở giải thích sâu nếu muốn) rồi bấm `Continue` mới mở khối tiếp theo ngay bên dưới (`#page-1` → `#page-2` → `#page-3` → `#page-4`), tạo mạch kể chuyện liên tục thay vì chuyển tab đột ngột.
- **Điểm cần nâng cấp ở app mình:**
  - Chặng `2. Làm` ở các bài `ML07–ML28` hiện hiển thị đồng thời **Sân khấu đồ thị + dãy Stat tiles + Bảng dữ liệu thô + Note + Preset + Sliders**. Có thể **ẩn bớt bảng số liệu thô** vào nút bật/tắt `"Xem bảng số chi tiết"` mặc định đóng (trừ những bài bắt buộc nhìn bảng như `ML01, ML15, ML24`), giúp màn hình thoáng tương đương Brilliant.

### C. Thuật toán dạy theo kiểu "Học viên tự phát minh công thức"
- **Brilliant làm thế nào:**
  - Trong *Min-Max Scaling*: Không đưa công thức ngay. Bắt đầu bằng 2 câu hỏi nhỏ nối tiếp nhau: *(1) Muốn giá trị nhỏ nhất về 0 thì làm gì với mọi điểm? (Trừ min)* → tự thấy điểm dịch xuống → *(2) Giờ muốn điểm lớn nhất thành 1 thì làm gì? (Chia max mới)*. Xong 2 bước đó mới đặt tên thuật ngữ `min-max scaling / normalization`.
  - Trong *Number of Clusters (`Level 2`)*: Chưa nói lý thuyết *Elbow Method*. Cho hẳn bộ kéo `k = 1..9` với badge `Inertia = 24173` bật nổi bật ở góc biểu đồ, hỏi *"Từ k nào sang k nào Inertia giảm mạnh nhất?"* để học viên tự cảm nhận quy luật lợi suất giảm dần trước khi định nghĩa điểm khuỷu tay.
  - Trong *Introduction to Neural Networks (`Level 1`)*: Mở đầu bằng *The Computer Vision Problem* → *The Folly of Computer Programming* (vì sao viết tay luật `if/else` nhận diện ảnh thất bại) trước khi bước vào khái niệm nơron và phép tính.
- **Điểm cần nâng cấp ở app mình:**
  - Bổ sung mạch "tự suy ra công thức 2 nhịp" cho các bài còn mang hơi hướng giảng-xong-hỏi (`ML08, ML10, ML11, ML18, ML26`) và thêm bài **chọn `k` (Inertia & Elbow)** nối ngay sau `ML23 (K-Means)`.

### D. Tách riêng "Bài giảng khám phá" & "Bài luyện tập (Practice)" + Ôn tập theo từng cụm nhỏ
- **Brilliant làm thế nào:**
  - Trên bản đồ lộ trình (`Clustering & Classification`, `Regression`), sau mỗi **3–5 bài nhỏ** (1 Level) đều có **1 bài `Level Review`** tổng hợp chéo nhiều khái niệm trong cụm đó.
  - Bài nào học xong tách ra 2 nút: **`Practice`** (bài tập biến thể lặp để nhớ lâu) và **`Re-do lesson`**. Còn có nút **`Open personalized practice`** gộp các lỗi yếu của học viên.
  - Khi câu chữ nhắc tới khái niệm bài trước (ví dụ `OR`, `AND`, `bias setting` trong *Building an XOR Gate*), Brilliant gạch chân biến thành **glossary popover bấm tại chỗ** để học viên quên thì xem lại trong 2 giây mà không phải thoát bài.
- **Điểm cần nâng cấp ở app mình:**
  - App mình mới có chuỗi tuyến tính `ML01..ML28` và `Ghép thẻ` cuối từng bài; chưa có **bài `Ôn tập cuối chương` (`M1..M6 Review`)** và **chú thích popover tại chỗ** cho các thuật ngữ xuyên bài (như `Bias`, `Gradient`, `Train/Test`, `Variance`).

### E. Dữ liệu thật cỡ vừa (100+ điểm) & Lỗi/Nhiễu tự nhiên thay cho ví dụ đồ chơi 3–4 điểm
- **Brilliant làm thế nào:**
  - Dùng dữ liệu thời tiết (`PYear` vs `TMin`, `TJul` vs `TJan` ~100 điểm), dữ liệu giá nhà `King County`, dữ liệu `EV Trends`, `Spotify's Top 100`.
  - Thậm chí khi cho câu hỏi trắc nghiệm chọn biểu đồ (*Avoid Overfitting*), mỗi đáp án `A/B/C/D` là **1 biểu đồ con thực sự** có gắn sẵn huy hiệu chỉ số như `R² = 0.001` ngay góc biểu đồ.
  - Các khóa lớn khép lại bằng **Case Study nhiều bước** (như dùng xác suất có điều kiện làm hệ gợi ý nhạc *Spotify's Top 100*, hoặc khám phá xe điện *EV Correlations* / *Simpson's Paradox*).
- **Điểm cần nâng cấp ở app mình:**
  - Các bài như `ML14 (4 điểm)`, `ML16 (4 điểm)`, `ML18 (3 điểm)`, `ML25 (3 điểm thẳng hàng)`, `ML26 (4 điểm)` đang dùng tập mẫu quá bé để dễ tính nhẩm. Nên tách **Chế độ dữ liệu thật (30–80 điểm có nhiễu)** để thấy biểu đồ sống động (đường ROC mượt hơn, PCA có sai số thực tế, cây quyết định cắt nhiều nhát), giữ bảng 3–4 mẫu làm chế độ *"Giải tay từng số"*.

---

## 2. Lỗ hổng nội dung nên bổ sung nếu muốn hoàn chỉnh ngang hệ sinh thái Brilliant
Qua mục lục các khóa ML/Data của Brilliant, có 5 chủ đề rất giá trị hiện khóa `ML01–ML28` của mình chưa có bài riêng (hoặc mới chạm rất nhẹ):
1. **Choosing `k` & Elbow Method (`Inertia` theo `k = 1..9`)** — hiện `ML23` mới dạy bước gán tâm/dời tâm với `k=2`, chưa có bài chọn `k` tối ưu.
2. **Xử lý Ngoại lai (`Outliers`) & Ma trận tương quan / `Simpson's Paradox`** — hiện `ML03` có công tắc `400 m²` nhưng chưa có bài chuyên sâu về nghịch lý phân nhóm và cách phát hiện/lọc outlier trước K-Means/Regression.
3. **Biến phân loại & tương tác (`Categorical / One-Hot Encoding`, `Interaction terms`)** — rất cần cho dữ liệu bảng thực tế ngoài đời.
4. **Phân loại đa lớp (`Multi-class Logistic Regression` & `Softmax`)** và **Trực quan hóa trọng số ảnh (`Pixels → Weights → Heat Maps`)** — giúp phần Neural Net (`ML19–ML22`) gắn liền trực giác ảnh chứ không chỉ là `x=2 → h=w₁x`.
5. **Chế độ Ôn tập cuối chương (`Level Review` cho M1–M6)** và **Case Study tổng hợp cuối khóa** dùng tập dữ liệu ~50–100 mẫu thật.

---

## 3. Những gì bản của mình ĐANG LÀM TỐT (cần giữ vững khi nâng cấp)
- **Dạy Data Leakage & Pipeline (`ML03` bản mới & `ML28`):** Brilliant tách `Min-Max Scaling` thiên về K-Means toàn cục, trong khi bản của mình có hẳn **phòng thí nghiệm Train vs Test + Data Leakage bấm thực nghiệm** — đây là điểm mạnh thực chiến rất đáng giữ và nhân rộng.
- **Sơ đồ 3D Isometric (`ML01`) & Kéo thả câu chốt quy tắc (`ClozeChallenge`):** Mạch *Đoán → Làm → Kéo thả quy tắc → Ghép thẻ* bằng tiếng Việt giúp người mới tiếp thu nhanh.
- **Độ mở & Chạy offline 1 file (`MO_XEM_NGAY_ML_Tuong_Tac.html`):** Không phụ thuộc đăng nhập hay paywall.
