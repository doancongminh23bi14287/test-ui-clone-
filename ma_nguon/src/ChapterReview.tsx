import React, { useEffect, useState } from 'react';
import { CharacterAvatar } from './ML01Iso';
import { LessonCode, RichText, StepSolveCard } from './StoryShell';

export type ReviewId = 'rev_m1' | 'rev_m2' | 'rev_m3' | 'rev_m4' | 'rev_m5' | 'rev_m6';

type PlotKind =
  | 'scale_outlier'
  | 'scale_clean'
  | 'scale_leaked'
  | 'scale_raw'
  | 'fit_under'
  | 'fit_good'
  | 'fit_over'
  | 'fit_bad'
  | 'knn_k1'
  | 'knn_smooth'
  | 'lin_boundary'
  | 'bad_boundary'
  | 'roc_perfect'
  | 'roc_mid'
  | 'roc_random'
  | 'roc_worse'
  | 'gate_and'
  | 'gate_or'
  | 'gate_xor'
  | 'gate_all'
  | 'elbow_k3'
  | 'elbow_flat'
  | 'elbow_up'
  | 'elbow_step';

interface ReviewOption {
  label: string;
  plot?: PlotKind;
  badge?: string;
}

interface ReviewQuestion {
  id: string;
  prompt: string;
  hint: string;
  options: ReviewOption[];
  correctIndex: number;
  explanation: string;
}

export interface ChapterReviewSpec {
  id: ReviewId;
  moduleTitle: string;
  title: string;
  summary: string;
  nextLesson: LessonCode;
  questions: ReviewQuestion[];
}

export const CHAPTER_REVIEWS: Record<ReviewId, ChapterReviewSpec> = {
  rev_m1: {
    id: 'rev_m1',
    moduleTitle: 'M1 · Dữ liệu & Tiền xử lý',
    title: 'Ôn tập Chương 1 (ML01 – ML03)',
    summary: 'Kiểm tra khả năng đọc ma trận X, hiệp phương sai và tránh bẫy ngoại lai / Data Leakage.',
    nextLesson: 'ml04',
    questions: [
      {
        id: 'm1_q1',
        prompt: 'Hình nào thể hiện tác động **bẫy ngoại lai của Min–Max** khi bảng Train bỗng xuất hiện căn biệt thự `400 m²`?',
        hint: 'Trong Min–Max, một giá trị quá lớn ở rìa phải đẩy toàn bộ các căn bình thường bị nén chặt sát về 0.',
        options: [
          { label: 'Bốn nhà thường bị dồn sát về trái', plot: 'scale_outlier', badge: '[0 .. 0.16]' },
          { label: 'Các nhà trải đều khoảng [0 .. 1]', plot: 'scale_clean', badge: 'Đều [0 .. 1]' },
          { label: 'Điểm giữa hơi xê dịch nhỏ', plot: 'scale_leaked', badge: 'Dịch thước' },
          { label: 'Khoảng cách giữ nguyên gốc', plot: 'scale_raw', badge: '20 .. 400 m²' },
        ],
        correctIndex: 0,
        explanation: 'Với Min–Max, `max = 400` khiến `(80−20)/(400−20) ≈ 0.16` — 4 căn nhà thường bị ép vào một nhúm sát `0`. Khi gặp ngoại lai lớn, **Z-score** ít bị bóp hơn!',
      },
      {
        id: 'm1_q2',
        prompt: 'Muốn tính `min/max` hoặc `mean/SD` mà **không dính Data Leakage**, bước nào phải làm **đầu tiên**?',
        hint: 'Nghĩ tới phòng thi: bạn phải niêm phong đề thi trước khi mở sách ôn luyện.',
        options: [
          { label: 'Tách riêng tập Train và tập Test ngay từ dữ liệu thô' },
          { label: 'Chuẩn hóa cả bảng trước rồi mới chia Train/Test cho nhanh' },
          { label: 'Tính min/max từ tập Test để tập Train làm quen trước' },
        ],
        correctIndex: 0,
        explanation: '**Quy tắc Vàng 3 bước:** (1) Chia Train/Test trước → (2) Chỉ `fit()` thống kê từ Train → (3) `transform()` cả Train lẫn Test.',
      },
      {
        id: 'm1_q3',
        prompt: 'Bảng có `120` ngôi nhà và `5` đặc trưng sau khi trừ tâm cho ma trận hiệp phương sai `C` có số phần tử đường chéo chính âm hay không âm?',
        hint: 'Đường chéo chính của ma trận hiệp phương sai chính là **phương sai** từng cột (trung bình bình phương độ lệch).',
        options: [
          { label: 'Không âm (≥ 0) vì là bình phương độ lệch, shape C là 5×5' },
          { label: 'Luôn âm khi hai cột biến động ngược chiều, shape 120×5' },
          { label: 'Bằng 0 hết nếu dữ liệu ban đầu chưa trừ trung bình' },
        ],
        correctIndex: 0,
        explanation: 'Đường chéo chính của `C` là phương sai mẫu `(1/(n−1))Σ(xᵢ − μ)² ≥ 0` của `5` cột nên ma trận hiệp phương sai cỡ `5 × 5`.',
      },
    ],
  },

  rev_m2: {
    id: 'rev_m2',
    moduleTitle: 'M2 · Hồi quy & Tối ưu hóa',
    title: 'Ôn tập Chương 2 (ML04 – ML08)',
    summary: 'Nhận diện mô hình Underfit / Good fit / Overfit, bước nhảy Gradient Descent và hồi quy đa biến.',
    nextLesson: 'ml09',
    questions: [
      {
        id: 'm2_q1',
        prompt: 'Trên tập điểm thực tế có độ cong tự nhiên và nhiễu nhẹ, đồ thị nào thể hiện mô hình **khớp tốt (Good Fit)** mà không học vẹt nhiễu?',
        hint: 'Đường quá cứng (thẳng) thì Underfit, đường uốn éo qua từng điểm nhiễu thì Overfit.',
        options: [
          { label: 'Đường thẳng đơn giản', plot: 'fit_under', badge: 'Bậc 1' },
          { label: 'Đường cong parabol nhẹ', plot: 'fit_good', badge: 'Bậc 2' },
          { label: 'Đường uốn qua từng điểm', plot: 'fit_over', badge: 'Bậc cao' },
          { label: 'Đường đi ngược dốc dữ liệu', plot: 'fit_bad', badge: 'Âm dốc' },
        ],
        correctIndex: 1,
        explanation: 'Đường cong parabol bậc thấp nắm bắt đúng xu hướng uốn lượn mà vẫn bỏ qua rung lắc nhiễu ngẫu nhiên — **khái quát hóa** tốt nhất cho dữ liệu mới!',
      },
      {
        id: 'm2_q2',
        prompt: 'Khi chạy **Gradient Descent** trên đáy parabol `E(θ)`, hiện tượng gì xảy ra nếu chọn bước nhảy `α` quá lớn (vượt ngưỡng ổn định)?',
        hint: 'Giống bước chân quá dài nhảy vọt qua cả bờ bên kia thung lũng cao hơn chỗ đứng cũ.',
        options: [
          { label: 'Bóng bật qua lại hai bên sườn và văng lên cao (phân kỳ)' },
          { label: 'Bóng dừng ngay tại đáy sau 1 bước duy nhất' },
          { label: 'Độ dốc tự biến đổi về 0 dù chưa xuống đáy' },
        ],
        correctIndex: 0,
        explanation: 'Khi `α` quá lớn (ví dụ `α > 2/L` với parabol), bước mới nhảy vượt qua đáy lên điểm cao hơn ở phía đối diện khiến loss **dao động tăng vọt (phân kỳ)**!',
      },
      {
        id: 'm2_q3',
        prompt: 'So với **Batch GD** tính gradient trên toàn tập mỗi bước, ưu điểm chính của **Mini-batch GD kèm xáo trộn (shuffle)** là gì?',
        hint: 'Nhớ bài ML06: mỗi lô 2–32 mẫu vừa nhanh hơn nhiều so với đợi hết cả triệu mẫu, vừa đỡ rung hơn SGD 1 mẫu.',
        options: [
          { label: 'Cập nhật nhanh từng lô, ít nhiễu hơn SGD và tận dụng tốt phần cứng song song' },
          { label: 'Không bao giờ cần chọn bước nhảy learning rate α' },
          { label: 'Loại bỏ hoàn toàn sai số dự đoán về đúng 0.0' },
        ],
        correctIndex: 0,
        explanation: 'Mini-batch cân bằng giữa tốc độ cập nhật sớm của SGD và sự ổn định hướng đi của Batch GD; việc **xáo trộn ngẫu nhiên** mỗi epoch tránh mô hình học vẹt theo thứ tự dòng.',
      },
    ],
  },

  rev_m3: {
    id: 'rev_m3',
    moduleTitle: 'M3 · Phân loại & Tối ưu bậc 2',
    title: 'Ôn tập Chương 3 (ML09 – ML12)',
    summary: 'Kiểm tra Sigmoid, ngưỡng phân loại, phạt Binary Cross-Entropy, Newton và k-NN.',
    nextLesson: 'ml13',
    questions: [
      {
        id: 'm3_q1',
        prompt: 'Trong 4 hình phân loại dưới đây, hình nào minh họa **k-NN với `k = 1` nhạy cảm nhất với nhiễu** (tạo "đảo nhỏ" quanh điểm lạc)?',
        hint: 'Khi k=1, chỉ cần 1 điểm nhiễu lạc bầy là tạo ra cả vùng lân cận đổi màu theo nó.',
        options: [
          { label: 'Có vùng đảo bao quanh điểm lạc', plot: 'knn_k1', badge: 'Hình A' },
          { label: 'Chia đôi 2 vùng đều đặn', plot: 'knn_smooth', badge: 'Hình B' },
          { label: 'Ranh giới cắt thẳng đứng', plot: 'lin_boundary', badge: 'Hình C' },
          { label: 'Đường cắt nằm ngang phía trên', plot: 'bad_boundary', badge: 'Hình D' },
        ],
        correctIndex: 0,
        explanation: 'Với `k = 1`, ranh giới quyết định uốn sát từng điểm đơn lẻ (kể cả điểm nhiễu) nên **phương sai cao / dễ overfit**. Tăng `k` lên giúp bỏ phiếu đa số làm mượt ranh giới!',
      },
      {
        id: 'm3_q2',
        prompt: 'Với một mẫu dương thật (`y = 1`), nếu mô hình dự đoán chắc nịch sai (`p = 0.01`), vì sao **BCE (`−ln p`)** phù hợp hơn MSE để sửa lỗi?',
        hint: 'Khi `p → 0`, đồ thị `−ln(p)` dựng đứng vút lên `+∞`, tạo lực gradient rất lớn kéo mô hình thoát khỏi sai lầm tự tin.',
        options: [
          { label: 'Vì BCE phạt vọt lên rất lớn (`4.61`) khi tự tin sai, tránh độ dốc bị bão hòa yếu ớt' },
          { label: 'Vì BCE luôn bị chặn nhỏ hơn 0.25 dù p gần 0' },
          { label: 'Vì BCE bỏ qua giá trị xác suất p và chỉ đếm số nhãn sai' },
        ],
        correctIndex: 0,
        explanation: 'Hàm log `-ln(p)` trừng phạt cực nặng các dự đoán sai mà lại tự tin cao, tạo gradient sắc nét đẩy mô hình sửa nhanh hơn nhiều so với MSE trên Sigmoid.',
      },
      {
        id: 'm3_q3',
        prompt: 'Khi bạn chỉ thay đổi **Threshold `t`** (ví dụ từ `0.5` lên `0.8`) mà giữ nguyên mô hình Logistic Regression, điều gì thay đổi?',
        hint: 'Xác suất `p` là đầu ra trước khi so sánh với ngưỡng.',
        options: [
          { label: 'Chỉ nhãn quyết định (0/1) chặt hơn thay đổi; xác suất p của các mẫu giữ nguyên' },
          { label: 'Trọng số w tự học lại và xác suất p giảm đi tương ứng' },
          { label: 'Mọi mẫu dương đều biến thành số âm' },
        ],
        correctIndex: 0,
        explanation: 'Đổi threshold chỉ đổi luật cắt quyết định (`p ≥ t`); giá trị xác suất dự đoán `p = σ(z)` không đổi chút nào!',
      },
    ],
  },

  rev_m4: {
    id: 'rev_m4',
    moduleTitle: 'M4 · Đánh giá & Chính quy hóa',
    title: 'Ôn tập Chương 4 (ML13 – ML18)',
    summary: 'Làm chủ Precision/Recall, đường cong ROC/AUC, K-Fold chống rò rỉ và Ridge L2.',
    nextLesson: 'ml19',
    questions: [
      {
        id: 'm4_q1',
        prompt: 'Trong 4 đường cong **ROC (`FPR` ngang, `TPR` dọc)**, mô hình nào phân biệt 2 lớp tốt nhất (AUC cao nhất)?',
        hint: 'Mô hình hoàn hảo đạt `TPR = 1` ngay khi `FPR = 0` — ôm sát góc trên-trái!',
        options: [
          { label: 'Đường A ôm sát góc trên-trái', plot: 'roc_perfect', badge: 'Đường A' },
          { label: 'Đường B cong nhẹ phía trên', plot: 'roc_mid', badge: 'Đường B' },
          { label: 'Đường C trùng đường chéo', plot: 'roc_random', badge: 'Đường C' },
          { label: 'Đường D nằm dưới đường chéo', plot: 'roc_worse', badge: 'Đường D' },
        ],
        correctIndex: 0,
        explanation: 'Đường ROC càng vươn sát góc trên-trái (`TPR` cao, `FPR` thấp) thì diện tích **AUC** càng tiến gần `1.0`, chứng tỏ khả năng xếp hạng dương cao hơn âm vượt trội.',
      },
      {
        id: 'm4_q2',
        prompt: 'Trong **K-Fold Cross-Validation**, bạn muốn chuẩn hóa dữ liệu (`Z-score`) và chẩn đoán mô hình. Cách nào đúng kỷ luật ML?',
        hint: 'Validation fold đóng vai trò đề thi thử ở từng lượt, tuyệt đối không để mean/SD của nó lọt vào Train fold.',
        options: [
          { label: 'Bên trong từng fold, fit Scaler chỉ trên 4 Train fold rồi mới transform Validation fold' },
          { label: 'Fit Z-score 1 lần trên cả 5 fold cho tiện, xong mới chia K-Fold' },
          { label: 'Chọn mô hình nào có Train loss nhỏ nhất, bất chấp Validation loss tăng vọt' },
        ],
        correctIndex: 0,
        explanation: 'Fit tiền xử lý riêng bên trong từng vòng lặp Train fold giữ cho mỗi Validation fold hoàn toàn "vô hình" trong bước học tham số!',
      },
      {
        id: 'm4_q3',
        prompt: 'Khi tăng hệ số phạt **`λ`** trong **Ridge (`SSE + λw²`)**, điều gì xảy ra với độ lớn trọng số `w`?',
        hint: 'Phạt bình phương trọng số ép các hệ số phình to phải co ngắn lại (shrinkage).',
        options: [
          { label: 'w bị kéo nhỏ dần về 0 (nhưng bias b không bị phạt), giúp giảm overfitting' },
          { label: 'w phình to ra vô hạn để triệt tiêu hết SSE về đúng 0' },
          { label: 'Ridge xóa toàn bộ dữ liệu Test trước khi train' },
        ],
        correctIndex: 0,
        explanation: '**Ridge (L2 Shrinkage)** thu gọn `|w|` tỉ lệ theo `4/(2+λ)`, đánh đổi thêm chút sai số trên Train để mô hình bớt nhảy cảm với nhiễu trên Test.',
      },
    ],
  },

  rev_m5: {
    id: 'rev_m5',
    moduleTitle: 'M5 · Mạng Nơ-ron (Neural Nets)',
    title: 'Ôn tập Chương 5 (ML19 – ML22)',
    summary: 'Kiểm tra trực giác Perceptron & XOR, phi tuyến ReLU, Forward Pass và Chain Rule trong Backprop.',
    nextLesson: 'ml23',
    questions: [
      {
        id: 'm5_q1',
        prompt: 'Biểu đồ nào biểu diễn hàm logic **XOR** — bài toán kinh điển buộc phải ghép nhiều nơron thay vì chỉ 1 đường thẳng?',
        hint: 'XOR bật `1` ở 2 góc chéo `(0,1)` và `(1,0)`, tắt `0` ở 2 góc chéo còn lại `(0,0)` và `(1,1)`.',
        options: [
          { label: 'Chỉ bật góc (1, 1)', plot: 'gate_and', badge: 'Cổng AND' },
          { label: 'Bật 3 góc trừ (0, 0)', plot: 'gate_or', badge: 'Cổng OR' },
          { label: 'Bật chéo (0,1) & (1,0)', plot: 'gate_xor', badge: 'Cổng XOR' },
          { label: 'Cả 4 góc cùng bật xanh', plot: 'gate_all', badge: 'Hằng số 1' },
        ],
        correctIndex: 2,
        explanation: 'Hai điểm xanh nằm chéo nhau qua hai điểm cam nên **không tồn tại đường thẳng đơn lẻ** nào chia đôi được 2 màu — cần tầng ẩn phi tuyến bẻ không gian!',
      },
      {
        id: 'm5_q2',
        prompt: 'Nếu bỏ sạch hàm kích hoạt **ReLU** giữa 5 tầng tuyến tính nối tiếp `W₅...W₁x`, điều gì xảy ra với sức mạnh biểu diễn của mạng?',
        hint: 'Tích của 5 ma trận tuyến tính vẫn chỉ là... 1 ma trận duy nhất!',
        options: [
          { label: 'Cả 5 tầng sụp gọn thành đúng 1 phép biến đổi tuyến tính, không uốn cong nổi dữ liệu' },
          { label: 'Mạng vẫn tự học được đường cong bậc 5' },
          { label: 'Độ dốc ở mọi nơron tự động bằng 0' },
        ],
        correctIndex: 0,
        explanation: 'Không có điểm gập phi tuyến như **ReLU (`max(0, z)`)**, chồng bao nhiêu tầng tuyến tính cũng chỉ vẽ được đường/mặt phẳng!',
      },
      {
        id: 'm5_q3',
        prompt: 'Trong dây chuyền `x → h = w₁x → ŷ = w₂h → L`, quy trình **Backpropagation** đóng vai trò gì?',
        hint: 'Phân biệt giữa việc "tính xem mỗi trọng số chịu trách nhiệm lỗi bao nhiêu" và "thực sự đổi trọng số".',
        options: [
          { label: 'Áp dụng Chain Rule đi ngược từ L tính ra ∂L/∂w₂ và ∂L/∂w₁ dùng lại giá trị từ Forward Pass' },
          { label: 'Tự động chia nhỏ dữ liệu thành K-Fold trước khi dự đoán' },
          { label: 'Tự tăng w₁ và w₂ mà không cần nhìn hàm loss L' },
        ],
        correctIndex: 0,
        explanation: '**Backpropagation** dùng chung kết quả `h, ŷ` vừa lưu ở **Forward Pass** để nhân ngược theo Chain Rule ra đủ mọi gradient trước khi Optimizer cập nhật trọng số.',
      },
    ],
  },

  rev_m6: {
    id: 'rev_m6',
    moduleTitle: 'M6 · Không giám sát, Cây & Pipeline',
    title: 'Ôn tập Chương 6 (ML23 – ML28)',
    summary: 'Tổng kết K-Means & Elbow `k`, Rand/Jaccard, PCA, Decision Tree Gini, Random Forest OOB và Pipeline sạch.',
    nextLesson: 'ml01',
    questions: [
      {
        id: 'm6_q1',
        prompt: 'Nhìn 4 đường đồ thị **Inertia theo số cụm `k = 1..5`**, đồ thị nào cho thấy điểm khuỷu tay rõ nhất gợi ý dữ liệu có **3 cụm tự nhiên**?',
        hint: 'Từ `k=1 → 2 → 3` Inertia rớt dốc mạnh, nhưng từ `k=3 → 4 → 5` đường gần như nằm ngang!',
        options: [
          { label: 'Giảm gắt tới k = 3 rồi phẳng dần', plot: 'elbow_k3', badge: 'Đồ thị A' },
          { label: 'Giảm đều theo đường thẳng', plot: 'elbow_flat', badge: 'Đồ thị B' },
          { label: 'Tăng đều khi tăng số cụm k', plot: 'elbow_up', badge: 'Đồ thị C' },
          { label: 'Đi ngang tới tận k = 4 mới tụt', plot: 'elbow_step', badge: 'Đồ thị D' },
        ],
        correctIndex: 0,
        explanation: 'Điểm uốn chữ L (**Elbow**) nằm ngay tại `k = 3`: thêm cụm tới 3 giảm sai số nội cụm cực mạnh, thêm nữa lợi ích giảm rất ít.',
      },
      {
        id: 'm6_q2',
        prompt: 'Trong **Random Forest**, để chấm **Out-Of-Bag (OOB)** công bằng cho mẫu dữ liệu `xᵢ`, ta lấy phiếu từ các cây nào?',
        hint: 'Hỏi cây đã từng học `xᵢ` trong túi Bootstrap chẳng khác gì hỏi đề thi đã lộ.',
        options: [
          { label: 'Chỉ những cây mà xᵢ KHÔNG lọt vào túi Bootstrap của nó (chưa từng thấy xᵢ)' },
          { label: 'Lấy phiếu của toàn bộ rừng cây để đông cho chắc' },
          { label: 'Chỉ lấy phiếu của cây có Gini = 0 trên xᵢ' },
        ],
        correctIndex: 0,
        explanation: '**OOB** tận dụng ~37% số cây không bốc trúng `xᵢ` làm "giám khảo khách quan", ước lượng lỗi khái quát hóa tương đương tập Validation.',
      },
      {
        id: 'm6_q3',
        prompt: 'Tại sao gói **Scaler + PCA + Model** vào cùng một `Pipeline` lại là thói quen bắt buộc khi triển khai thực tế (`ML28`)?',
        hint: 'Chỉ cần lỡ `fit()` PCA hay Scaler trước khi chia Train/Test hoặc chia Fold là toàn bộ kết quả đánh giá bị rò rỉ.',
        options: [
          { label: 'Đảm bảo mọi bước fit tiền xử lý chỉ chạy trên Train rồi transform nhất quán lên Test' },
          { label: 'Ép mô hình chạy nhanh hơn bằng cách bỏ qua bước chia Train/Test' },
          { label: 'Tự động biến mọi bài toán thành K-Means' },
        ],
        correctIndex: 0,
        explanation: '`Pipeline` khóa chặt trật tự kỷ luật: dữ liệu Test hoàn toàn sạch khỏi mọi phép đo thống kê (`min/max`, `mean/SD`, `PCA`) lẫn quá trình học trọng số.',
      },
    ],
  },
};

function MiniPlot({ kind }: { kind: PlotKind }) {
  const W = 190;
  const H = 112;
  if (kind.startsWith('scale_')) {
    const pts =
      kind === 'scale_outlier'
        ? [18, 22, 26, 30, 172]
        : kind === 'scale_clean'
          ? [22, 58, 95, 132, 168]
          : kind === 'scale_leaked'
            ? [22, 52, 82, 118, 168]
            : [24, 34, 46, 58, 172];
    const col = kind === 'scale_outlier' || kind === 'scale_leaked' ? 'var(--bad)' : 'var(--brand)';
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="qm-chart-svg" style={{ maxHeight: 112, padding: 2 }}>
        <line x1="16" y1="62" x2="174" y2="62" stroke="var(--ink-3)" strokeWidth="2.5" />
        {kind === 'scale_outlier' && (
          <rect x="14" y="50" width="22" height="24" rx="6" fill="var(--bad-soft)" stroke="var(--bad)" strokeWidth="1.3" />
        )}
        {pts.map((x, i) => (
          <circle key={i} cx={x} cy="62" r={i === 4 && kind === 'scale_outlier' ? 6 : 4.5} fill={i === 4 && kind !== 'scale_clean' ? col : 'var(--brand)'} />
        ))}
        <text x="16" y="92" fontSize="10" fontFamily="var(--mono)" fill="var(--ink-2)">
          {kind === 'scale_raw' ? '20..400' : '0.0'}
        </text>
        <text x="174" y="92" textAnchor="end" fontSize="10" fontFamily="var(--mono)" fill="var(--ink-2)">
          {kind === 'scale_raw' ? '400m²' : '1.0'}
        </text>
      </svg>
    );
  }

  if (kind.startsWith('fit_')) {
    const dots: [number, number][] = [
      [25, 84],
      [48, 76],
      [75, 58],
      [105, 42],
      [135, 32],
      [164, 24],
    ];
    const d =
      kind === 'fit_under'
        ? 'M 20 88 L 170 28'
        : kind === 'fit_good'
          ? 'M 20 86 Q 95 45 170 22'
          : kind === 'fit_over'
            ? 'M 20 88 C 36 60, 52 92, 75 56 C 92 28, 114 68, 135 30 C 150 10, 158 42, 170 22'
            : 'M 20 35 L 170 85';
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="qm-chart-svg" style={{ maxHeight: 112, padding: 2 }}>
        <path d={d} fill="none" stroke={kind === 'fit_good' ? 'var(--ok)' : 'var(--accent)'} strokeWidth="2.8" />
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4" fill="var(--brand)" />
        ))}
      </svg>
    );
  }

  if (kind.startsWith('knn_') || kind.endsWith('_boundary')) {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="qm-chart-svg" style={{ maxHeight: 112, padding: 2 }}>
        <rect x="18" y="14" width="76" height="84" fill="rgba(29, 111, 92, 0.14)" rx="4" />
        <rect x="94" y="14" width="78" height="84" fill="rgba(214, 90, 34, 0.14)" rx="4" />
        {kind === 'knn_k1' && (
          <circle cx="132" cy="54" r="16" fill="rgba(29, 111, 92, 0.28)" stroke="var(--brand)" strokeDasharray="3 2" />
        )}
        {kind === 'lin_boundary' && (
          <line x1="94" y1="14" x2="94" y2="98" stroke="var(--ink)" strokeWidth="2.5" />
        )}
        {kind === 'bad_boundary' && (
          <line x1="20" y1="30" x2="170" y2="30" stroke="var(--bad)" strokeWidth="2.5" />
        )}
        {[
          [38, 36],
          [56, 72],
          [72, 48],
          ...(kind === 'knn_k1' ? [[132, 54]] : []),
        ].map(([x, y], i) => (
          <circle key={`a-${i}`} cx={x} cy={y} r="4.5" fill="var(--brand)" />
        ))}
        {[
          [116, 32],
          [148, 76],
          [154, 42],
        ].map(([x, y], i) => (
          <circle key={`b-${i}`} cx={x} cy={y} r="4.5" fill="var(--accent)" />
        ))}
      </svg>
    );
  }

  if (kind.startsWith('roc_')) {
    const d =
      kind === 'roc_perfect'
        ? 'M 28 94 L 28 18 L 166 18'
        : kind === 'roc_mid'
          ? 'M 28 94 Q 76 34 166 18'
          : kind === 'roc_random'
            ? 'M 28 94 L 166 18'
            : 'M 28 94 Q 124 84 166 18';
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="qm-chart-svg" style={{ maxHeight: 112, padding: 2 }}>
        <rect x="28" y="18" width="138" height="76" fill="none" stroke="var(--line)" />
        <line x1="28" y1="94" x2="166" y2="18" stroke="var(--ink-3)" strokeDasharray="4 4" />
        <path d={d} fill="none" stroke={kind === 'roc_perfect' ? 'var(--ok)' : 'var(--accent)'} strokeWidth="3" />
      </svg>
    );
  }

  if (kind.startsWith('gate_')) {
    const pts: [number, number, boolean][] = [
      [56, 80, kind === 'gate_all'],
      [56, 34, kind === 'gate_or' || kind === 'gate_xor' || kind === 'gate_all'],
      [134, 80, kind === 'gate_or' || kind === 'gate_xor' || kind === 'gate_all'],
      [134, 34, kind === 'gate_and' || kind === 'gate_or' || kind === 'gate_all'],
    ];
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="qm-chart-svg" style={{ maxHeight: 112, padding: 2 }}>
        {kind === 'gate_and' && <line x1="90" y1="16" x2="166" y2="72" stroke="var(--ink)" strokeWidth="2" />}
        {kind === 'gate_or' && <line x1="30" y1="44" x2="112" y2="98" stroke="var(--ink)" strokeWidth="2" />}
        {pts.map(([x, y, on], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="7.5"
            fill={on ? 'var(--ok)' : 'var(--accent)'}
            stroke="var(--surface)"
            strokeWidth="2"
          />
        ))}
      </svg>
    );
  }

  // elbow_*
  const vals =
    kind === 'elbow_k3'
      ? [20, 62, 86, 89, 91]
      : kind === 'elbow_flat'
        ? [22, 39, 56, 73, 90]
        : kind === 'elbow_up'
          ? [88, 72, 54, 38, 22]
          : [22, 24, 28, 36, 88];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="qm-chart-svg" style={{ maxHeight: 112, padding: 2 }}>
      <path
        d={vals.map((y, idx) => `${idx === 0 ? 'M' : 'L'} ${28 + idx * 33} ${y}`).join(' ')}
        fill="none"
        stroke="var(--brand)"
        strokeWidth="2.8"
      />
      {vals.map((y, idx) => (
        <circle
          key={idx}
          cx={28 + idx * 33}
          cy={y}
          r={kind === 'elbow_k3' && idx === 2 ? 6 : 4}
          fill={kind === 'elbow_k3' && idx === 2 ? 'var(--accent)' : 'var(--brand)'}
        />
      ))}
    </svg>
  );
}

export default function ChapterReview({
  spec,
  back,
  onSelectLesson,
}: {
  spec: ChapterReviewSpec;
  back: () => void;
  onSelectLesson: (code: LessonCode) => void;
}) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [slips, setSlips] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setStep(0);
    setSelected(null);
    setChecked(false);
    setScore(0);
    setSlips(0);
    setFinished(false);
  }, [spec.id]);

  const q = spec.questions[step];
  const isRight = selected === q?.correctIndex;

  const checkAnswer = () => {
    if (selected === null || checked) return;
    setChecked(true);
    if (selected === q.correctIndex) {
      setScore((s) => s + 1);
    } else {
      setSlips((s) => s + 1);
    }
  };

  const nextStep = () => {
    if (step + 1 < spec.questions.length) {
      setStep((s) => s + 1);
      setSelected(null);
      setChecked(false);
    } else {
      setFinished(true);
    }
  };

  return (
    <div className="qm-shell">
      <header className="qm-bar">
        <button type="button" className="qm-exit" onClick={back}>
          ← Mục lục (28)
        </button>
        <div className="qm-brand">
          <span className="qm-brand-dot">REVIEW</span>
          <span>{spec.title}</span>
        </div>
        <div className="qm-hud">
          <span className="qm-hud-i">
            <small>Câu</small>
            <b>
              {finished ? spec.questions.length : step + 1}/{spec.questions.length}
            </b>
          </span>
          <span className={`qm-hud-i ${slips > 0 ? 'has-slip' : ''}`}>
            <small>Đúng</small>
            <b>{score}</b>
          </span>
        </div>
      </header>

      <main className="qm-wrap">
        <p className="qm-context">
          <b>{spec.moduleTitle}</b>
          <span>{spec.summary}</span>
        </p>

        {!finished ? (
          <div className="qm-ep-grid">
            <div className="qm-main-col">
              <section className="qm-stage">
                <div className="qm-stage-top">
                  <b>
                    Câu {step + 1}/{spec.questions.length} · Ôn tập tổng hợp
                  </b>
                  <span className="qm-shape-pill">{spec.moduleTitle.split('·')[0].trim()}</span>
                </div>

                <div className="qm-bubble who-linh">
                  <span className="qm-face">
                    <CharacterAvatar who="linh" mood={checked ? (isRight ? 'wow' : 'worry') : 'think'} />
                  </span>
                  <div className="qm-say">
                    <b className="qm-name">Thử thách cuối chương</b>
                    <p>
                      <RichText text={q.prompt} />
                    </p>
                  </div>
                </div>

                {q.options.some((o) => o.plot) ? (
                  <div className="qm-plot-choices" role="radiogroup" aria-label="Chọn biểu đồ đúng">
                    {q.options.map((opt, idx) => {
                      const isSel = selected === idx;
                      const cls = checked
                        ? idx === q.correctIndex
                          ? 'good'
                          : isSel
                            ? 'bad'
                            : ''
                        : '';
                      return (
                        <button
                          key={idx}
                          type="button"
                          role="radio"
                          aria-checked={isSel}
                          disabled={checked}
                          className={`qm-plot-card ${cls}`}
                          onClick={() => setSelected(idx)}
                        >
                          <div className="qm-plot-card-head">
                            <span>
                              {String.fromCharCode(65 + idx)}. {opt.label}
                            </span>
                            {opt.badge && <span className="qm-vis-pill">{opt.badge}</span>}
                          </div>
                          {opt.plot && <MiniPlot kind={opt.plot} />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="qm-options" role="radiogroup" aria-label="Chọn đáp án đúng">
                    {q.options.map((opt, idx) => {
                      const isSel = selected === idx;
                      const cls = checked
                        ? idx === q.correctIndex
                          ? 'good'
                          : isSel
                            ? 'bad'
                            : ''
                        : '';
                      return (
                        <button
                          key={idx}
                          type="button"
                          role="radio"
                          aria-checked={isSel}
                          disabled={checked}
                          className={`qm-option ${cls}`}
                          onClick={() => setSelected(idx)}
                        >
                          <span className="qm-letter">{String.fromCharCode(65 + idx)}</span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {checked && (
                  <StepSolveCard
                    tone={isRight ? 'good' : 'warn'}
                    badge={isRight ? '✓ Chính xác' : '💡 Ôn lại nhanh'}
                    title={isRight ? 'Nắm chắc kiến thức chương này!' : `Đáp án đúng: ${q.options[q.correctIndex].label}`}
                    summary={q.explanation}
                  />
                )}
              </section>
            </div>

            <aside className="qm-side">
              <div className="qm-teach-box">
                <b>Gợi ý tư duy</b>
                <span>
                  <RichText text={q.hint} />
                </span>
              </div>

              <div className="qm-acts">
                {!checked ? (
                  <button
                    type="button"
                    className="qm-btn primary"
                    disabled={selected === null}
                    onClick={checkAnswer}
                  >
                    Kiểm tra đáp án
                  </button>
                ) : (
                  <button type="button" className="qm-btn primary" onClick={nextStep}>
                    {step + 1 < spec.questions.length ? 'Câu tiếp theo →' : 'Xem kết quả ôn tập →'}
                  </button>
                )}
              </div>
            </aside>
          </div>
        ) : (
          <section className="qm-stage">
            <div className="qm-debrief">
              <div className="qm-stars">
                <b>{'★'.repeat(Math.max(1, score)) + '☆'.repeat(3 - Math.max(1, score))}</b>
                <span>
                  Đúng {score}/{spec.questions.length} câu tổng hợp
                </span>
              </div>
              <h2>Hoàn thành {spec.title}!</h2>
              <p className="qm-stage-note">
                Bạn đã xâu chuỗi được các khái niệm quan trọng nhất của <b>{spec.moduleTitle}</b>. Hãy bước sang bài tiếp theo hoặc quay về mục lục bất kỳ lúc nào.
              </p>
              <div className="qm-acts">
                <button
                  type="button"
                  className="qm-btn primary"
                  onClick={() => onSelectLesson(spec.nextLesson)}
                >
                  Học tiếp bài {spec.nextLesson.toUpperCase()} →
                </button>
                <button
                  type="button"
                  className="qm-btn ghost"
                  onClick={() => {
                    setStep(0);
                    setSelected(null);
                    setChecked(false);
                    setScore(0);
                    setSlips(0);
                    setFinished(false);
                  }}
                >
                  Làm lại bài ôn tập
                </button>
                <button type="button" className="qm-btn ghost" onClick={back}>
                  ← Về Mục lục
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
