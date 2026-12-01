export type WorkshopModelId =
  | 'linear'
  | 'poly_ridge'
  | 'logistic'
  | 'knn'
  | 'forest'
  | 'kmeans'
  | 'mlp'
  | 'mini_llm';

export type TaskGoalId = 'all' | 'regression' | 'probability' | 'classification' | 'clustering' | 'generation';
export type DatasetPresetId = 'clean' | 'outlier' | 'unscaled';
export type LossChoice = 'mse' | 'bce' | 'gini' | 'sse';
export type ActivationChoice = 'none' | 'sigmoid' | 'relu' | 'softmax';

export interface ModelCatalogItem {
  id: WorkshopModelId;
  badge: string;
  name: string;
  lessonRefs: string[];
  goalTags: TaskGoalId[];
  primaryUse: string;
  outputType: string;
  whenToUse: string;
  whenNotToUse: string;
  defaultLoss: LossChoice;
  defaultActivation: ActivationChoice;
  defaultLr: number;
  defaultReg: number;
  defaultKOrDepth: number;
  defaultTemp: number;
  supportsNormalize: boolean;
  diagramSteps: { title: string; detail: string; accent?: boolean }[];
}

export interface CompileIssue {
  level: 'error' | 'warn' | 'ok';
  title: string;
  detail: string;
  fixHint?: string;
}

export interface FailureTrap {
  id: string;
  modelId: WorkshopModelId;
  title: string;
  symptomBadge: string;
  setup: {
    datasetPreset: DatasetPresetId;
    normalize: boolean;
    splitTrainVal: boolean;
    loss: LossChoice;
    activation: ActivationChoice;
    lr: number;
    reg: number;
    kOrDepth: number;
    temp: number;
    epochsToRun: number;
  };
  whyFailed: string;
  howToFix: string;
  lessonRef: string;
  recommendedFix: {
    datasetPreset?: DatasetPresetId;
    normalize?: boolean;
    splitTrainVal?: boolean;
    loss?: LossChoice;
    activation?: ActivationChoice;
    lr?: number;
    reg?: number;
    kOrDepth?: number;
    temp?: number;
  };
}

export interface SimPoint2D {
  x: number;
  y: number;
  label: number; // 0, 1, 2 or continuous target y
  isVal?: boolean;
  isOutlier?: boolean;
}

export interface SimResult {
  epoch: number;
  status: 'ready' | 'good' | 'diverge' | 'overfit' | 'underfit' | 'warning';
  statusLabel: string;
  diagnosis?: string;
  fixActionText?: string;
  trainLoss: number;
  valLoss: number;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  lossHistory: { epoch: number; train: number; val: number }[];
  // Visual payloads depending on model kind
  regressionPlot?: {
    xLabel: string;
    yLabel: string;
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
    points: SimPoint2D[];
    curve: { x: number; y: number }[];
  };
  grid2DPlot?: {
    xLabel: string;
    yLabel: string;
    points: SimPoint2D[];
    cells: { x: number; y: number; prob: number }[]; // prob in [0..1]
    centroids?: { x: number; y: number; colorIdx: number }[];
    knnLinks?: { qx: number; qy: number; nx: number; ny: number }[];
  };
  llmPlot?: {
    prompt: string;
    tokens: string[];
    tokenIds: number[];
    candidates: { word: string; prob: number; baseLogit: number }[];
    pickedWord: string;
    perplexity: number;
    hallucinationRisk: string;
  };
}

export const TASK_GOALS: { id: TaskGoalId; label: string; desc: string }[] = [
  { id: 'all', label: 'Xem tất cả (8)', desc: 'So sánh toàn bộ 8 mô hình từ hồi quy tới Mini-LLM' },
  { id: 'regression', label: 'Dự đoán con số', desc: 'Giá nhà, điểm thi, nhiệt độ, doanh thu (Số liên tục)' },
  { id: 'probability', label: 'Đưa ra khả năng (%)', desc: 'Xác suất đậu/rớt, rủi ro bệnh, độ tự tin từng từ' },
  { id: 'classification', label: 'Phân loại nhãn', desc: 'Chia nhóm Có/Không, phân loại khách hàng theo bảng' },
  { id: 'clustering', label: 'Tự gom nhóm không nhãn', desc: 'Phân khúc dữ liệu, nén vector chiều cao (Không giám sát)' },
  { id: 'generation', label: 'Sinh chữ / Mini-LLM', desc: 'Dự đoán từ tiếp theo, hoàn thiện câu, chatbot nhỏ' },
];

export const MODEL_CATALOG: ModelCatalogItem[] = [
  {
    id: 'linear',
    badge: 'ML04–07',
    name: 'Linear Regression (Đường thẳng)',
    lessonRefs: ['ml04', 'ml05', 'ml07'],
    goalTags: ['regression'],
    primaryUse: 'Dự đoán con số liên tục tăng/giảm đều',
    outputType: 'Con số thật ŷ = w·x + b',
    whenToUse: 'Khi muốn đoán giá trị (giá nhà, điểm số, sản lượng) có xu hướng tỉ lệ thuận/nghịch đơn giản và dễ giải thích từng trọng số.',
    whenNotToUse: 'Dữ liệu uốn cong chữ U, bài toán phân loại Có/Không, hoặc quên Normalize khi số liệu hàng nghìn.',
    defaultLoss: 'mse',
    defaultActivation: 'none',
    defaultLr: 0.25,
    defaultReg: 0,
    defaultKOrDepth: 1,
    defaultTemp: 1.0,
    supportsNormalize: true,
    diagramSteps: [
      { title: 'Đầu vào x', detail: 'Diện tích (chuẩn)' },
      { title: 'Nhân & Cộng', detail: 'z = w·x + b', accent: true },
      { title: 'Đầu ra ŷ', detail: 'Số dự đoán (triệu)' },
      { title: 'Đo lỗi MSE', detail: 'mean(ŷ − y)²' },
    ],
  },
  {
    id: 'poly_ridge',
    badge: 'ML08 · ML18',
    name: 'Polynomial + Ridge L2 (Đường cong)',
    lessonRefs: ['ml08', 'ml17', 'ml18'],
    goalTags: ['regression'],
    primaryUse: 'Dự đoán con số theo đường cong có kiểm soát',
    outputType: 'Đường cong ŷ = w₀ + w₁x + … + wᵈxᵈ',
    whenToUse: 'Khi dữ liệu có độ cong phi tuyến (parabol, tăng tốc dần) và cần hệ số phạt Ridge L2 (λ) để không học vẹt nhiễu.',
    whenNotToUse: 'Đẩy bậc đa thức quá cao (d=5) với ít dữ liệu mà đặt λ = 0 sẽ làm đường lượn ngoằn ngoèo sai bét trên Test.',
    defaultLoss: 'mse',
    defaultActivation: 'none',
    defaultLr: 0.25,
    defaultReg: 0.1,
    defaultKOrDepth: 2,
    defaultTemp: 1.0,
    supportsNormalize: true,
    diagramSteps: [
      { title: 'Mở rộng x', detail: '[1, x, x², … xᵈ]' },
      { title: 'Trọng số w', detail: '∑ wⱼ·xʲ + b', accent: true },
      { title: 'Phạt Ridge L2', detail: '+ λ·∑wⱼ² kìm cong' },
      { title: 'Đường cong ŷ', detail: 'Khớp mượt cả Train/Val' },
    ],
  },
  {
    id: 'logistic',
    badge: 'ML09–10',
    name: 'Logistic Regression (Xác suất %)',
    lessonRefs: ['ml09', 'ml10', 'ml15'],
    goalTags: ['probability', 'classification'],
    primaryUse: 'Đưa ra xác suất % & phân loại 2 nhóm',
    outputType: 'Xác suất p ∈ (0, 1) → Nhãn 0/1',
    whenToUse: 'Khi cần biết "khả năng xảy ra bao nhiêu %?" (vd: 82% đậu, 15% spam) và ranh giới giữa 2 nhóm khá thẳng.',
    whenNotToUse: 'Hai nhóm đan chéo nhau (như XOR hay vòng tròn lồng nhau) hoặc bạn dùng nhầm loss MSE gây kẹt gradient.',
    defaultLoss: 'bce',
    defaultActivation: 'sigmoid',
    defaultLr: 0.5,
    defaultReg: 0.02,
    defaultKOrDepth: 5, // threshold * 10
    defaultTemp: 1.0,
    supportsNormalize: true,
    diagramSteps: [
      { title: 'Vector (x₁, x₂)', detail: '2 cột chuẩn [0,1]' },
      { title: 'Điểm thô z', detail: 'w₁x₁ + w₂x₂ + b' },
      { title: 'Hàm Sigmoid σ', detail: 'Ép về xác suất 0..1', accent: true },
      { title: 'Ngưỡng t', detail: 'p ≥ t → Nhãn 0/1' },
    ],
  },
  {
    id: 'knn',
    badge: 'ML12',
    name: 'k-NN (Hàng xóm gần nhất)',
    lessonRefs: ['ml03', 'ml12'],
    goalTags: ['classification', 'probability'],
    primaryUse: 'Phân loại theo ví dụ giống nhất (Nền tảng RAG)',
    outputType: 'Phiếu bầu đa số từ k điểm gần nhất',
    whenToUse: 'Khi ranh giới tự nhiên phức tạp trên bảng nhỏ, cần giải thích "vì giống 3 mẫu này", hoặc tìm đoạn văn RAG cho Mini-LLM.',
    whenNotToUse: 'QUÊN chuẩn hóa khi 1 cột là nghìn và 1 cột là đơn vị! Ngoài ra bảng hàng triệu dòng sẽ tìm kiếm rất chậm.',
    defaultLoss: 'bce',
    defaultActivation: 'none',
    defaultLr: 0.2,
    defaultReg: 0,
    defaultKOrDepth: 3,
    defaultTemp: 1.0,
    supportsNormalize: true,
    diagramSteps: [
      { title: 'Chuẩn hóa [0,1]', detail: 'Cân bằng 2 trục đo' },
      { title: 'Đo Pytago d', detail: '√(Δx₁² + Δx₂²)', accent: true },
      { title: 'Chọn k gần nhất', detail: 'k=1..7 hàng xóm' },
      { title: 'Bỏ phiếu đa số', detail: 'Xác suất = số phiếu / k' },
    ],
  },
  {
    id: 'forest',
    badge: 'ML26–27',
    name: 'Random Forest (Rừng Cây Quyết Định)',
    lessonRefs: ['ml26', 'ml27'],
    goalTags: ['classification', 'probability', 'regression'],
    primaryUse: 'Vũ khí mạnh nhất cho dữ liệu bảng Excel & CSV',
    outputType: 'Hội đồng n cây bỏ phiếu (từ độ hỗn tạp Gini)',
    whenToUse: 'Bài toán dữ liệu dạng bảng có nhiều cột lẫn lộn, phi tuyến, nhiều ngoại lai — ít cần chuẩn hóa thước đo.',
    whenNotToUse: 'Khi chỉ trồng 1 cây quá sâu (dễ Overfit vào từng điểm nhiễu) hoặc cần đoán giá trị vượt ngoài khung Train.',
    defaultLoss: 'gini',
    defaultActivation: 'none',
    defaultLr: 0.2,
    defaultReg: 0,
    defaultKOrDepth: 3, // max_depth
    defaultTemp: 5, // re-used as n_trees in UI cleanly
    supportsNormalize: false,
    diagramSteps: [
      { title: 'Bootstrap n túi', detail: 'Bốc mẫu ngẫu nhiên' },
      { title: 'Mỗi cây x ≤ t', detail: 'Chọn cắt giảm Gini', accent: true },
      { title: 'Nhiều cây ghép', detail: 'Giảm học vẹt từng cây' },
      { title: 'Bỏ phiếu đa số', detail: 'Nhãn chung & tỷ lệ' },
    ],
  },
  {
    id: 'kmeans',
    badge: 'ML23–25',
    name: 'K-Means (Phân cụm không nhãn)',
    lessonRefs: ['ml23', 'ml24', 'ml25'],
    goalTags: ['clustering'],
    primaryUse: 'Tự gom nhóm dữ liệu chưa từng gắn nhãn',
    outputType: 'k tâm cụm + chỉ số nén SSE',
    whenToUse: 'Khám phá nhóm khách hàng tự nhiên, gom nhóm chủ đề tài liệu, hoặc chọn k bằng biểu đồ khuỷu tay Elbow.',
    whenNotToUse: 'Không dùng thay bài toán có đáp án sẵn; đặt k=1 sẽ gộp bừa cả bản đồ thành 1 cục (Underfit!).',
    defaultLoss: 'sse',
    defaultActivation: 'none',
    defaultLr: 0.2,
    defaultReg: 0,
    defaultKOrDepth: 3,
    defaultTemp: 1.0,
    supportsNormalize: true,
    diagramSteps: [
      { title: 'Đặt k tâm cụm', detail: 'Khởi tạo vị trí ban đầu' },
      { title: 'Bước 1: Gán cụm', detail: 'Điểm chọn tâm gần nhất', accent: true },
      { title: 'Bước 2: Dời tâm', detail: 'Trung bình nhóm → Lặp', accent: true },
      { title: 'Kiểm tra SSE', detail: 'Hội tụ khi tâm đứng yên' },
    ],
  },
  {
    id: 'mlp',
    badge: 'ML19–22',
    name: 'Mini-MLP Neural Net (Mạng Nơ-ron)',
    lessonRefs: ['ml19', 'ml20', 'ml21', 'ml22'],
    goalTags: ['classification', 'probability'],
    primaryUse: 'Bẻ cong ranh giới giải bài toán chéo (XOR)',
    outputType: 'Xác suất p ∈ (0,1) qua tầng ẩn ReLU',
    whenToUse: 'Khi dữ liệu có dạng chéo XOR hoặc vùng lồng nhau mà 1 đường thẳng Logistic/Linear bó tay hoàn toàn.',
    whenNotToUse: 'Quên bật hàm kích hoạt phi tuyến (ReLU) → mạng nhiều tầng lập tức sập thành 1 đường thẳng vô dụng!',
    defaultLoss: 'bce',
    defaultActivation: 'relu',
    defaultLr: 0.45,
    defaultReg: 0.01,
    defaultKOrDepth: 4, // hidden units label
    defaultTemp: 1.0,
    supportsNormalize: true,
    diagramSteps: [
      { title: 'Đầu vào (x₁,x₂)', detail: 'Dữ liệu chéo XOR' },
      { title: 'Tầng ẩn W₁+b₁', detail: '4 nơ-ron kết hợp' },
      { title: 'Hàm ReLU(z)', detail: 'Bẻ cong không gian', accent: true },
      { title: 'W₂ → Sigmoid', detail: 'Chain Rule học ngược' },
    ],
  },
  {
    id: 'mini_llm',
    badge: 'ML01–ML28',
    name: 'Mini-LLM (Dự đoán từ tiếp theo)',
    lessonRefs: ['ml01', 'ml09', 'ml10', 'ml22', 'ml28'],
    goalTags: ['generation', 'probability'],
    primaryUse: 'Hoàn thiện câu, chatbot, sinh văn bản từ token',
    outputType: 'Phân phối Softmax trên từ điển + Cross-Entropy −ln p',
    whenToUse: 'Xây trợ lý ngôn ngữ nhỏ, hoàn thành câu tiếng Việt/code; điều chỉnh Temperature T để cân bằng chính xác vs sáng tạo.',
    whenNotToUse: 'Đặt Temperature quá cao (>2.0) gây nói nhảm, hoặc train lặp đi lặp lại trên tập nhỏ thiếu Validation gây học vẹt.',
    defaultLoss: 'bce',
    defaultActivation: 'softmax',
    defaultLr: 0.65,
    defaultReg: 0.05,
    defaultKOrDepth: 4,
    defaultTemp: 0.8,
    supportsNormalize: true,
    diagramSteps: [
      { title: 'Tokenize chữ', detail: 'Câu → ID [12,45,88]' },
      { title: 'Embed + ReLU', detail: 'Vector ngữ cảnh h' },
      { title: 'Logits/T→Softmax', detail: 'Chia % từng từ vựng', accent: true },
      { title: '−ln(p) & GD', detail: 'Sửa trọng số giảm PPL' },
    ],
  },
];

export const FAILURE_TRAPS: FailureTrap[] = [
  {
    id: 'trap_unscaled_linear',
    modelId: 'linear',
    title: 'Bẫy 1 · Quên Normalize làm Linear Loss nổ tung!',
    symptomBadge: '🔥 Phân kỳ (Loss vọt hàng trăm)',
    setup: {
      datasetPreset: 'unscaled',
      normalize: false,
      splitTrainVal: true,
      loss: 'mse',
      activation: 'none',
      lr: 0.25,
      reg: 0,
      kOrDepth: 1,
      temp: 1,
      epochsToRun: 8,
    },
    whyFailed:
      'Cột Diện tích chưa chuẩn hóa [20..100] nhân bình phương vào độ dốc khiến bước nhảy LR = 0.25 trở nên quá khổng lồ, viên bi bật vọt ra ngoài thung lũng!',
    howToFix:
      'Bật lại **Chuẩn hóa Min–Max [0, 1] (ML03)** ở Chặng 2 (hoặc giảm LR thật nhỏ) rồi Reset & Train lại — đường thẳng sẽ bám khít ngay!',
    lessonRef: 'ml03',
    recommendedFix: { normalize: true, lr: 0.25 },
  },
  {
    id: 'trap_poly_overfit',
    modelId: 'poly_ridge',
    title: 'Bẫy 2 · Đa thức bậc 5 không phạt L2 gây Học vẹt (Overfit)',
    symptomBadge: '⚠️ Train đẹp nhưng Val nổ!',
    setup: {
      datasetPreset: 'outlier',
      normalize: true,
      splitTrainVal: true,
      loss: 'mse',
      activation: 'none',
      lr: 0.3,
      reg: 0,
      kOrDepth: 5,
      temp: 1,
      epochsToRun: 12,
    },
    whyFailed:
      'Đa thức bậc 5 với λ = 0 có quá nhiều độ tự do nên uốn lượn gắt qua từng điểm nhiễu Train (Train Loss thấp giả tạo), dẫn tới dự đoán chệch hoàn toàn trên tập Validation!',
    howToFix:
      'Hạ bậc về `d = 2` (theo đúng dáng parabol) và tăng **Ridge L2 λ = 0.2** (ML18) để làm mượt đường cong.',
    lessonRef: 'ml18',
    recommendedFix: { kOrDepth: 2, reg: 0.2 },
  },
  {
    id: 'trap_mlp_no_relu',
    modelId: 'mlp',
    title: 'Bẫy 3 · Mạng Nơ-ron quên bật ReLU → Bó tay trước XOR',
    symptomBadge: '🐢 Kẹt Underfitting (Acc ≈ 50%)',
    setup: {
      datasetPreset: 'clean',
      normalize: true,
      splitTrainVal: true,
      loss: 'bce',
      activation: 'none',
      lr: 0.45,
      reg: 0.01,
      kOrDepth: 4,
      temp: 1,
      epochsToRun: 15,
    },
    whyFailed:
      'Không có hàm kích hoạt phi tuyến (ReLU) ở giữa, hai tầng nhân ma trận gộp lại chỉ vẽ được ĐÚNG 1 đường thẳng — không thể chia 4 góc chéo XOR (bài ML19 & ML20)!',
    howToFix:
      'Ở Chặng 3 Compile Model, đổi Activation từ **Không kích hoạt** sang **ReLU**, rồi bấm Train lại để thấy ranh giới bẻ cong tách gọn XOR!',
    lessonRef: 'ml20',
    recommendedFix: { activation: 'relu', lr: 0.5 },
  },
  {
    id: 'trap_knn_unscaled',
    modelId: 'knn',
    title: 'Bẫy 4 · k-NN đo Pytago lệch đơn vị (1000m² vs 3 tầng)',
    symptomBadge: '⚖️ Sai vì lệch thang đo',
    setup: {
      datasetPreset: 'unscaled',
      normalize: false,
      splitTrainVal: true,
      loss: 'bce',
      activation: 'none',
      lr: 0.2,
      reg: 0,
      kOrDepth: 3,
      temp: 1,
      epochsToRun: 4,
    },
    whyFailed:
      'Chênh lệch 100 m² đóng góp 100² = 10.000 vào khoảng cách, đè bẹp hoàn toàn cột Số tầng (chênh 2 tầng chỉ góp 4). Máy chỉ nhìn diện tích mà mù tịt cột tầng!',
    howToFix:
      'Bật **Chuẩn hóa [0, 1]** ở Chặng 2 để hai cột đứng ngang hàng trong công thức Pytago (ML03 + ML12).',
    lessonRef: 'ml12',
    recommendedFix: { normalize: true, kOrDepth: 3 },
  },
  {
    id: 'trap_llm_hot_overfit',
    modelId: 'mini_llm',
    title: 'Bẫy 5 · Mini-LLM Temperature 2.6 + Quên Weight Decay',
    symptomBadge: '🌀 Nói nhảm & Học vẹt câu mẫu',
    setup: {
      datasetPreset: 'clean',
      normalize: true,
      splitTrainVal: false,
      loss: 'bce',
      activation: 'softmax',
      lr: 0.85,
      reg: 0,
      kOrDepth: 4,
      temp: 2.6,
      epochsToRun: 14,
    },
    whyFailed:
      'Temperature `2.6` quá cao làm Softmax san bằng xác suất cả từ vô nghĩa (tăng rủi ro Hallucination), đồng thời tắt Validation Split & λ=0 khiến mô hình học thuộc lòng câu mẫu mà kém tổng quát!',
    howToFix:
      'Bật **Chia Train/Val**, hạ **Temperature T về 0.7** và tăng **Weight Decay λ = 0.08** (ML18 + ML28).',
    lessonRef: 'ml28',
    recommendedFix: { splitTrainVal: true, temp: 0.7, reg: 0.08, lr: 0.65 },
  },
];

export function evaluateCompileHealth(
  model: ModelCatalogItem,
  cfg: {
    normalize: boolean;
    splitTrainVal: boolean;
    loss: LossChoice;
    activation: ActivationChoice;
    lr: number;
    kOrDepth: number;
    temp: number;
    datasetPreset: DatasetPresetId;
  },
): CompileIssue[] {
  const issues: CompileIssue[] = [];

  if (!cfg.splitTrainVal) {
    issues.push({
      level: 'warn',
      title: 'Chưa tách tập Validation (Dễ dính Data Leakage!)',
      detail: 'Nếu dạy và chấm điểm trên cùng 1 tập, mô hình học vẹt vẫn báo điểm 10/10 giả tạo.',
      fixHint: 'Bật Chia Train / Validation ở Chặng 2.',
    });
  }

  if (model.supportsNormalize && !cfg.normalize && (model.id === 'linear' || model.id === 'knn' || model.id === 'mlp' || model.id === 'kmeans')) {
    issues.push({
      level: 'error',
      title: 'Nguy cơ cao: Chưa bật Normalize [0, 1]!',
      detail: 'Số liệu thô lệch thang đo có thể làm Gradient Descent phân kỳ hoặc khoảng cách Pytago bị cột số to nuốt chửng.',
      fixHint: 'Bật Chuẩn hóa Min-Max [0, 1] (fit chỉ trên Train).',
    });
  }

  if ((model.id === 'linear' || model.id === 'poly_ridge') && cfg.loss !== 'mse') {
    issues.push({
      level: 'error',
      title: 'Sai hàm Loss cho Hồi quy!',
      detail: 'Dự đoán con số liên tục cần MSE / MAE — không dùng Cross-Entropy hoặc Gini cho nhãn số thực.',
      fixHint: 'Chọn Loss = MSE (Sai số bình phương trung bình).',
    });
  }

  if ((model.id === 'logistic' || model.id === 'mlp' || model.id === 'mini_llm') && cfg.loss === 'mse') {
    issues.push({
      level: 'warn',
      title: 'Dùng MSE cho xác suất dễ bị kẹt (bão hòa đạo hàm)',
      detail: 'Khi Sigmoid/Softmax tự tin sai, gradient của MSE trở nên rất nhỏ; Cross-Entropy (−ln p) phạt mạnh và hội tụ nhanh hơn hẳn.',
      fixHint: 'Đổi Loss sang Cross-Entropy (−ln p).',
    });
  }

  if (model.id === 'mlp' && cfg.activation === 'none') {
    issues.push({
      level: 'error',
      title: 'Thiếu hàm kích hoạt phi tuyến (ReLU)!',
      detail: 'Xếp nhiều tầng tuyến tính liên tiếp vẫn chỉ là 1 đường thẳng → sẽ bó tay với dữ liệu XOR.',
      fixHint: 'Chọn Activation = ReLU.',
    });
  }

  if (cfg.lr >= 2.0 && model.id !== 'forest' && model.id !== 'knn' && model.id !== 'kmeans') {
    issues.push({
      level: 'error',
      title: `Learning rate α = ${cfg.lr.toFixed(2)} quá lớn!`,
      detail: 'Bước nhảy quá dài sẽ đẩy trọng số vọt lố qua đáy thung lũng làm Loss tăng nổ (Phân kỳ).',
      fixHint: 'Giảm α xuống khoảng 0.2 – 0.7.',
    });
  }

  if (model.id === 'mini_llm' && cfg.temp >= 2.0) {
    issues.push({
      level: 'warn',
      title: `Temperature T = ${cfg.temp.toFixed(1)} quá nóng!`,
      detail: 'Xác suất các từ vô nghĩa bị kéo lên gần ngang từ đúng, khiến Mini-LLM dễ nói nhảm.',
      fixHint: 'Hạ T xuống 0.5 – 1.0.',
    });
  }

  if (model.id === 'kmeans' && cfg.kOrDepth <= 1) {
    issues.push({
      level: 'warn',
      title: 'Số cụm k = 1 quá ít (Underfit)',
      detail: 'Cả bản đồ dồn thành 1 nhóm duy nhất, không phát hiện được cấu trúc cụm nào.',
      fixHint: 'Tăng k lên 3 cụm.',
    });
  }

  if (issues.length === 0) {
    issues.push({
      level: 'ok',
      title: 'Cấu hình Compile sạch & hợp chuẩn!',
      detail: 'Tập dữ liệu đã tách Train/Val gọn gàng, thang đo cân bằng, đúng hàm Loss và tốc độ học an toàn.',
    });
  }

  return issues;
}

function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let maxR = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(M[r][i]) > Math.abs(M[maxR][i])) maxR = r;
    }
    [M[i], M[maxR]] = [M[maxR], M[i]];
    const piv = Math.abs(M[i][i]) < 1e-8 ? 1e-8 : M[i][i];
    for (let c = i; c <= n; c++) M[i][c] /= piv;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const factor = M[r][i];
      for (let c = i; c <= n; c++) M[r][c] -= factor * M[i][c];
    }
  }
  return M.map((row) => row[n]);
}

function sigmoid(z: number): number {
  if (z > 20) return 0.999999;
  if (z < -20) return 0.000001;
  return 1 / (1 + Math.exp(-z));
}

function softmax(logits: number[], temp: number): number[] {
  const safeT = Math.max(0.15, temp);
  const scaled = logits.map((v) => v / safeT);
  const mx = Math.max(...scaled);
  const ex = scaled.map((v) => Math.exp(v - mx));
  const sum = ex.reduce((a, b) => a + b, 0);
  return ex.map((v) => v / sum);
}

// Pure deterministic client-side simulation up to `epochs` iterations
export function simulateModelTraining(
  modelId: WorkshopModelId,
  cfg: {
    datasetPreset: DatasetPresetId;
    normalize: boolean;
    splitTrainVal: boolean;
    loss: LossChoice;
    activation: ActivationChoice;
    lr: number;
    reg: number;
    kOrDepth: number;
    temp: number;
    epochs: number;
  },
): SimResult {
  const epochs = Math.max(0, Math.min(30, cfg.epochs));

  if (modelId === 'linear') {
    const trainPts: SimPoint2D[] = [
      { x: 20, y: 560, label: 560 },
      { x: 35, y: 830, label: 830 },
      { x: 50, y: 1100, label: 1100 },
      { x: 65, y: 1370, label: 1370 },
      { x: 80, y: 1640, label: 1640 },
      {
        x: 95,
        y: cfg.datasetPreset === 'outlier' ? 3850 : 1910,
        label: cfg.datasetPreset === 'outlier' ? 3850 : 1910,
        isOutlier: cfg.datasetPreset === 'outlier',
      },
    ];
    const valPts: SimPoint2D[] = [
      { x: 28, y: 704, label: 704, isVal: true },
      { x: 58, y: 1244, label: 1244, isVal: true },
      { x: 88, y: 1784, label: 1784, isVal: true },
    ];
    const xMin = 20;
    const xSpan = 75;
    // Feature representation in normalized [0,1] vs unscaled raw [2..9.5]
    const toFeat = (x: number) => (cfg.normalize ? (x - xMin) / xSpan : x / 4.2);
    const toY = (y: number) => y / 1000;

    let w = 0.1;
    let b = 0.3;
    const history: { epoch: number; train: number; val: number }[] = [];

    const evalMse = (pts: SimPoint2D[], cw: number, cb: number) =>
      pts.reduce((s, p) => {
        const err = cw * toFeat(p.x) + cb - toY(p.y);
        return s + err * err;
      }, 0) / pts.length;

    const evalSet = cfg.splitTrainVal ? valPts : trainPts;
    history.push({ epoch: 0, train: evalMse(trainPts, w, b), val: evalMse(evalSet, w, b) });

    let diverged = false;
    for (let ep = 1; ep <= epochs; ep++) {
      let dw = 0;
      let db = 0;
      for (const p of trainPts) {
        const f = toFeat(p.x);
        const err = w * f + b - toY(p.y);
        dw += (2 / trainPts.length) * err * f;
        db += (2 / trainPts.length) * err;
      }
      dw += 2 * cfg.reg * w;
      const effLr = cfg.loss === 'mse' ? cfg.lr : cfg.lr * 0.4;
      w = w - effLr * dw;
      b = b - effLr * db;
      const tr = evalMse(trainPts, w, b);
      const va = evalMse(evalSet, w, b);
      if (!Number.isFinite(tr) || tr > 300) {
        diverged = true;
      }
      history.push({
        epoch: ep,
        train: Math.min(25, Number.isFinite(tr) ? tr : 25),
        val: Math.min(25, Number.isFinite(va) ? va : 25),
      });
    }

    const last = history[history.length - 1];
    const clampVal = (v: number) => (Number.isFinite(v) ? Math.max(-6, Math.min(12, v)) : 8);
    const cw = clampVal(w);
    const cb = clampVal(b);
    const maeMil =
      evalSet.reduce((s, p) => s + Math.abs((cw * toFeat(p.x) + cb) * 1000 - p.y), 0) / evalSet.length;

    let status: SimResult['status'] = epochs === 0 ? 'ready' : 'good';
    let statusLabel = epochs === 0 ? 'Sẵn sàng Train' : 'Hội tụ đẹp (Sai số thấp)';
    let diagnosis: string | undefined;
    let fixActionText: string | undefined;

    if (diverged || last.train > 8 || (cfg.lr >= 2.0 && epochs > 0)) {
      status = 'diverge';
      statusLabel = '🔥 Phân kỳ — Loss nổ vì bước nhảy quá lớn!';
      diagnosis = !cfg.normalize
        ? 'Vì chưa Normalize, cột Diện tích số to tạo độ dốc khổng lồ khiến đường thẳng lật nhào.'
        : `Learning rate α = ${cfg.lr.toFixed(2)} làm tham số nhảy vọt quá đáy parabol.`;
      fixActionText = !cfg.normalize
        ? 'Bật Chuẩn hóa Min–Max [0, 1] ở Chặng 2 rồi bấm Reset & Train.'
        : 'Hạ Learning rate α xuống 0.25 – 0.4 rồi bấm Train lại.';
    } else if (cfg.datasetPreset === 'outlier' && last.val > 0.25 && epochs >= 4) {
      status = 'warning';
      statusLabel = '⚠️ Bị điểm Outlier kéo lệch đường dự đoán!';
      diagnosis = 'Căn nhà 95m² giá 3.850 triệu bất thường kéo đầu đường thẳng vểnh lên làm sai các căn khác.';
      fixActionText = 'Chuyển dataset về Sạch / Bật Ridge L2 hoặc đổi sang Random Forest ít nhạy outlier.';
    } else if (epochs > 0 && last.val > 0.45) {
      status = 'underfit';
      statusLabel = '🐢 Chưa chạy đủ bước hoặc LR quá nhỏ';
      diagnosis = 'Đường hồi quy vẫn đang bò từ từ về vị trí khớp.';
      fixActionText = 'Bấm Train thêm vài bước hoặc đặt LR = 0.35.';
    }

    return {
      epoch: epochs,
      status,
      statusLabel,
      diagnosis,
      fixActionText,
      trainLoss: last.train,
      valLoss: last.val,
      primaryMetricLabel: 'Val MAE (Độ lệch TB)',
      primaryMetricValue: Number.isFinite(maeMil) ? `${Math.round(maeMil)} triệu` : 'Nổ ∞',
      secondaryMetricLabel: 'Trọng số w · Bias b',
      secondaryMetricValue: `${cw.toFixed(2)} · ${cb.toFixed(2)}`,
      lossHistory: history,
      regressionPlot: {
        xLabel: 'Diện tích (m²)',
        yLabel: 'Giá (triệu)',
        xMin: 15,
        xMax: 105,
        yMin: 200,
        yMax: cfg.datasetPreset === 'outlier' ? 4000 : 2200,
        points: cfg.splitTrainVal ? [...trainPts, ...valPts] : trainPts,
        curve: [18, 55, 100].map((xv) => ({
          x: xv,
          y: Math.max(-500, Math.min(4500, (cw * toFeat(xv) + cb) * 1000)),
        })),
      },
    };
  }

  if (modelId === 'poly_ridge') {
    const degree = Math.max(1, Math.min(5, Math.round(cfg.kOrDepth)));
    const hasNoise = cfg.datasetPreset === 'outlier';
    const rawTrain: [number, number, number?][] = [
      [-1.0, 1.4],
      [-0.6, 0.55 + (hasNoise ? 0.55 : 0)],
      [-0.2, 0.14 - (hasNoise ? 0.35 : 0)],
      [0.25, 0.16 + (hasNoise ? 0.65 : 0)],
      [0.65, 0.58 - (hasNoise ? 0.45 : 0)],
      [1.0, 1.38],
    ];
    const trainPts: SimPoint2D[] = rawTrain.map(([x, y], i) => ({
      x,
      y,
      label: y,
      isOutlier: hasNoise && (i === 1 || i === 3),
    }));
    const valPts: SimPoint2D[] = [
      { x: -0.8, y: 0.94, label: 0.94, isVal: true },
      { x: 0.0, y: 0.1, label: 0.1, isVal: true },
      { x: 0.45, y: 0.32, label: 0.32, isVal: true },
      { x: 0.85, y: 0.99, label: 0.99, isVal: true },
    ];

    const phi = (x: number) => {
      const f = [1];
      const u = cfg.normalize ? x : x * 1.45;
      for (let p = 1; p <= degree; p++) f.push(Math.pow(u, p));
      return f;
    };

    // Solve closed form ridge θ* = (ΦᵀΦ + λI)⁻¹ Φᵀy (do not penalize bias w[0])
    const dim = degree + 1;
    const A = Array.from({ length: dim }, () => Array(dim).fill(0));
    const rhs = Array(dim).fill(0);
    for (const pt of trainPts) {
      const f = phi(pt.x);
      for (let i = 0; i < dim; i++) {
        rhs[i] += f[i] * pt.y;
        for (let j = 0; j < dim; j++) A[i][j] += f[i] * f[j];
      }
    }
    for (let i = 1; i < dim; i++) A[i][i] += cfg.reg + (cfg.normalize ? 0.002 : 0.0005);
    const targetTheta = solveLinearSystem(A, rhs);

    const progress = cfg.lr >= 2.0 ? 0 : 1 - Math.exp(-0.28 * epochs * Math.max(0.2, cfg.lr * 2));
    const evalCurve = (x: number, prog: number, blow = 0) => {
      const f = phi(x);
      const val = f.reduce((s, fj, j) => s + targetTheta[j] * prog * fj, 0);
      return val + blow * x;
    };
    const mseAt = (pts: SimPoint2D[], prog: number, blow = 0) =>
      pts.reduce((s, pt) => {
        const d = evalCurve(pt.x, prog, blow) - pt.y;
        return s + d * d;
      }, 0) / pts.length;

    const evalSet = cfg.splitTrainVal ? valPts : trainPts;
    const history: { epoch: number; train: number; val: number }[] = [];
    for (let ep = 0; ep <= epochs; ep++) {
      const p = cfg.lr >= 2.0 ? (ep % 2 === 0 ? 1.5 : -1.2) * (1 + ep * 0.25) : 1 - Math.exp(-0.28 * ep * Math.max(0.2, cfg.lr * 2));
      const blow = cfg.lr >= 2.0 ? ep * 0.55 : 0;
      history.push({
        epoch: ep,
        train: Math.min(4, mseAt(trainPts, p, blow)),
        val: Math.min(4, mseAt(evalSet, p, blow)),
      });
    }
    const last = history[history.length - 1];
    const blowNow = cfg.lr >= 2.0 && epochs > 0 ? epochs * 0.55 : 0;

    let status: SimResult['status'] = epochs === 0 ? 'ready' : 'good';
    let statusLabel = epochs === 0 ? 'Sẵn sàng Train' : `Khớp mượt (Bậc ${degree}, λ=${cfg.reg.toFixed(2)})`;
    let diagnosis: string | undefined;
    let fixActionText: string | undefined;

    if (cfg.lr >= 2.0 && epochs > 0) {
      status = 'diverge';
      statusLabel = '🔥 Phân kỳ vì Learning rate quá lớn!';
      diagnosis = `α = ${cfg.lr.toFixed(2)} đẩy trọng số bậc cao dao động vượt tầm kiểm soát.`;
      fixActionText = 'Hạ LR về 0.25 rồi Train lại.';
    } else if (degree === 1 && epochs >= 3) {
      status = 'underfit';
      statusLabel = '🐢 Underfitting — Đường bậc 1 không bẻ cong nổi!';
      diagnosis = 'Dữ liệu cong chữ U nhưng mô hình chỉ dùng đường thẳng bậc 1 nên cả Train & Val đều cao.';
      fixActionText = 'Tăng Bậc đa thức lên 2 để tạo cột x².';
    } else if (degree >= 4 && cfg.reg < 0.08 && last.val > last.train * 2.2 + 0.06 && epochs >= 4) {
      status = 'overfit';
      statusLabel = '⚠️ Overfitting — Uốn sát nhiễu Train, Val tăng vọt!';
      diagnosis = `Bậc ${degree} không có phạt Ridge (λ=${cfg.reg.toFixed(2)}) khiến đường lượn lách quá mức giữa các điểm.`;
      fixActionText = 'Hạ bậc xuống 2 hoặc tăng Ridge L2 λ ≥ 0.15.';
    } else if (cfg.reg >= 2.5 && epochs >= 4) {
      status = 'underfit';
      statusLabel = '⚠️ Ridge λ quá gắt ép phẳng cả đường cong!';
      diagnosis = 'Thuế phạt λ quá cao bóp nghẹt mọi trọng số w về gần 0.';
      fixActionText = 'Giảm Ridge λ xuống khoảng 0.05 – 0.3.';
    }

    const curve: { x: number; y: number }[] = [];
    for (let i = 0; i <= 40; i++) {
      const xv = -1.05 + (i / 40) * 2.1;
      curve.push({ x: xv, y: Math.max(-0.8, Math.min(2.4, evalCurve(xv, progress, blowNow))) });
    }

    return {
      epoch: epochs,
      status,
      statusLabel,
      diagnosis,
      fixActionText,
      trainLoss: last.train,
      valLoss: last.val,
      primaryMetricLabel: 'Val MSE Loss',
      primaryMetricValue: last.val.toFixed(3),
      secondaryMetricLabel: 'Khoảng cách Val − Train',
      secondaryMetricValue: `${last.val >= last.train ? '+' : ''}${(last.val - last.train).toFixed(3)}`,
      lossHistory: history,
      regressionPlot: {
        xLabel: 'Đầu vào x',
        yLabel: 'Mục tiêu y',
        xMin: -1.15,
        xMax: 1.15,
        yMin: -0.4,
        yMax: 2.0,
        points: cfg.splitTrainVal ? [...trainPts, ...valPts] : trainPts,
        curve,
      },
    };
  }

  if (modelId === 'logistic') {
    const trainPts: SimPoint2D[] = [
      { x: 0.15, y: 0.25, label: 0 },
      { x: 0.25, y: 0.45, label: 0 },
      { x: 0.35, y: 0.18, label: 0 },
      { x: 0.42, y: 0.55, label: 0 },
      { x: 0.2, y: 0.72, label: 0 },
      { x: 0.68, y: 0.48, label: 1 },
      { x: 0.78, y: 0.75, label: 1 },
      { x: 0.85, y: 0.32, label: 1 },
      { x: 0.62, y: 0.88, label: 1 },
      {
        x: cfg.datasetPreset === 'outlier' ? 0.18 : 0.88,
        y: cfg.datasetPreset === 'outlier' ? 0.16 : 0.82,
        label: 1,
        isOutlier: cfg.datasetPreset === 'outlier',
      },
    ];
    const valPts: SimPoint2D[] = [
      { x: 0.28, y: 0.32, label: 0, isVal: true },
      { x: 0.4, y: 0.4, label: 0, isVal: true },
      { x: 0.74, y: 0.65, label: 1, isVal: true },
      { x: 0.82, y: 0.52, label: 1, isVal: true },
    ];
    const toF = (p: SimPoint2D) => (cfg.normalize ? [p.x, p.y] : [p.x * 8, p.y * 0.2]);
    // Start purposely slightly saturated when MSE wrong-loss is selected to reveal vanishing gradient
    let w1 = cfg.loss === 'mse' ? -3.2 : 0.2;
    let w2 = cfg.loss === 'mse' ? -2.8 : 0.1;
    let b = cfg.loss === 'mse' ? 2.6 : -0.1;

    const evalStats = (pts: SimPoint2D[], a1: number, a2: number, ab: number, thresh: number) => {
      let ce = 0;
      let ok = 0;
      for (const pt of pts) {
        const [f1, f2] = toF(pt);
        const p = sigmoid(a1 * f1 + a2 * f2 + ab);
        ce += -(pt.label * Math.log(p) + (1 - pt.label) * Math.log(1 - p));
        if ((p >= thresh ? 1 : 0) === pt.label) ok++;
      }
      return { loss: ce / pts.length, acc: ok / pts.length };
    };

    const thresh = Math.max(0.15, Math.min(0.85, cfg.kOrDepth / 10));
    const evalSet = cfg.splitTrainVal ? valPts : trainPts;
    const history: { epoch: number; train: number; val: number }[] = [];
    history.push({ epoch: 0, train: evalStats(trainPts, w1, w2, b, thresh).loss, val: evalStats(evalSet, w1, w2, b, thresh).loss });

    for (let ep = 1; ep <= epochs; ep++) {
      let dw1 = 0,
        dw2 = 0,
        db = 0;
      for (const pt of trainPts) {
        const [f1, f2] = toF(pt);
        const p = sigmoid(w1 * f1 + w2 * f2 + b);
        const factor = cfg.loss === 'mse' ? 2 * (p - pt.label) * p * (1 - p) : p - pt.label;
        dw1 += (factor * f1) / trainPts.length;
        dw2 += (factor * f2) / trainPts.length;
        db += factor / trainPts.length;
      }
      dw1 += cfg.reg * w1;
      dw2 += cfg.reg * w2;
      w1 -= cfg.lr * 3.0 * dw1;
      w2 -= cfg.lr * 3.0 * dw2;
      b -= cfg.lr * 3.0 * db;
      history.push({
        epoch: ep,
        train: Math.min(4, evalStats(trainPts, w1, w2, b, thresh).loss),
        val: Math.min(4, evalStats(evalSet, w1, w2, b, thresh).loss),
      });
    }

    const last = history[history.length - 1];
    const valRes = evalStats(evalSet, w1, w2, b, thresh);
    const cells: { x: number; y: number; prob: number }[] = [];
    for (let gx = 0; gx < 16; gx++) {
      for (let gy = 0; gy < 16; gy++) {
        const rx = (gx + 0.5) / 16;
        const ry = (gy + 0.5) / 16;
        const [f1, f2] = cfg.normalize ? [rx, ry] : [rx * 8, ry * 0.2];
        cells.push({ x: rx, y: ry, prob: sigmoid(w1 * f1 + w2 * f2 + b) });
      }
    }

    let status: SimResult['status'] = epochs === 0 ? 'ready' : 'good';
    let statusLabel = epochs === 0 ? 'Sẵn sàng Train' : `Phân tách chuẩn (Val Acc ${(valRes.acc * 100).toFixed(0)}%)`;
    let diagnosis: string | undefined;
    let fixActionText: string | undefined;

    if (cfg.lr >= 2.2 && epochs > 0) {
      status = 'diverge';
      statusLabel = '🔥 Dao động / Quá ngưỡng bước học!';
      diagnosis = 'LR quá cao khiến đường chia nhảy lật qua lại không ổn định.';
      fixActionText = 'Hạ Learning rate α về 0.5 rồi thử lại.';
    } else if (cfg.loss === 'mse' && valRes.acc < 0.75 && epochs >= 3) {
      status = 'underfit';
      statusLabel = '🐢 Kẹt Gradient vì dùng nhầm Loss MSE!';
      diagnosis = 'Với Sigmoid đang bão hòa, đạo hàm MSE bị nhân thêm p(1−p) ≈ 0 nên mô hình gần như đứng im.';
      fixActionText = 'Ở Chặng 3, đổi Loss sang Binary Cross-Entropy (−ln p)!';
    } else if (valRes.acc < 0.8 && epochs >= 4) {
      status = 'warning';
      statusLabel = '⚠️ Độ chính xác thấp — kiểm tra Normalize hoặc Threshold!';
      diagnosis = !cfg.normalize ? 'Trục 1 to gấp 40 lần trục 2 khiến đường chia lệch hướng.' : `Ngưỡng Threshold = ${thresh.toFixed(1)} đang cắt lệch 1 phe.`;
      fixActionText = !cfg.normalize ? 'Bật Normalize [0, 1].' : 'Chỉnh Threshold về ~0.5 hoặc Train thêm bước.';
    }

    return {
      epoch: epochs,
      status,
      statusLabel,
      diagnosis,
      fixActionText,
      trainLoss: last.train,
      valLoss: last.val,
      primaryMetricLabel: 'Val Accuracy',
      primaryMetricValue: `${Math.round(valRes.acc * 100)}%`,
      secondaryMetricLabel: 'Ngưỡng t · Cross-Entropy',
      secondaryMetricValue: `${thresh.toFixed(2)} · ${valRes.loss.toFixed(2)}`,
      lossHistory: history,
      grid2DPlot: {
        xLabel: cfg.normalize ? 'Đặc trưng 1 (Chuẩn [0,1])' : 'Thu nhập (0..80 triệu)',
        yLabel: cfg.normalize ? 'Đặc trưng 2 (Chuẩn [0,1])' : 'Số năm (0..2)',
        points: cfg.splitTrainVal ? [...trainPts, ...valPts] : trainPts,
        cells,
      },
    };
  }

  if (modelId === 'knn') {
    const k = Math.max(1, Math.min(7, Math.round(cfg.kOrDepth)));
    // x = Area/Income [0..1] (if unscaled -> *500), y = Floor/Experience [0..1] (if unscaled -> *1)
    // True boundary cleanly follows y >= 0.5! Unscaled destroys y completely.
    const trainPts: SimPoint2D[] = [
      { x: 0.15, y: 0.2, label: 0 },
      { x: 0.42, y: 0.28, label: 0 },
      { x: 0.68, y: 0.18, label: 0 },
      { x: 0.85, y: 0.34, label: 0 },
      { x: 0.3, y: cfg.datasetPreset === 'outlier' ? 0.82 : 0.25, label: 0, isOutlier: cfg.datasetPreset === 'outlier' },
      { x: 0.2, y: 0.78, label: 1 },
      { x: 0.45, y: 0.75, label: 1 },
      { x: 0.62, y: 0.86, label: 1 },
      { x: 0.84, y: 0.68, label: 1 },
      { x: 0.72, y: 0.6, label: 1 },
    ];
    const valPts: SimPoint2D[] = [
      { x: 0.25, y: 0.3, label: 0, isVal: true },
      { x: 0.75, y: 0.26, label: 0, isVal: true },
      { x: 0.34, y: 0.8, label: 1, isVal: true },
      { x: 0.65, y: 0.72, label: 1, isVal: true },
    ];

    const dist = (ax: number, ay: number, bx: number, by: number) => {
      const sx = cfg.normalize ? 1 : 500;
      const sy = cfg.normalize ? 1 : 1;
      const dx = (ax - bx) * sx;
      const dy = (ay - by) * sy;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const predictProb = (qx: number, qy: number) => {
      const ranked = trainPts
        .map((p) => ({ p, d: dist(qx, qy, p.x, p.y) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, k);
      const votes = ranked.reduce((s, r) => s + r.p.label, 0);
      return { prob: votes / k, neighbors: ranked.map((r) => r.p) };
    };

    const evalSet = cfg.splitTrainVal ? valPts : trainPts;
    const evalProgress = epochs === 0 ? 0.25 : Math.min(1, 0.25 + epochs * 0.25);
    const activeCount = Math.max(1, Math.round(evalSet.length * evalProgress));
    let ok = 0;
    for (let i = 0; i < activeCount; i++) {
      const pt = evalSet[i];
      const pred = predictProb(pt.x, pt.y).prob >= 0.5 ? 1 : 0;
      if (pred === pt.label) ok++;
    }
    const acc = ok / activeCount;
    const errRate = 1 - acc;
    const trOk = trainPts.filter((p) => (predictProb(p.x, p.y).prob >= 0.5 ? 1 : 0) === p.label).length;
    const trErr = 1 - trOk / trainPts.length;

    const history = Array.from({ length: Math.max(1, epochs + 1) }, (_, ep) => ({
      epoch: ep,
      train: trErr,
      val: ep === 0 ? 0.5 : errRate,
    }));

    const cells: { x: number; y: number; prob: number }[] = [];
    for (let gx = 0; gx < 16; gx++) {
      for (let gy = 0; gy < 16; gy++) {
        const rx = (gx + 0.5) / 16;
        const ry = (gy + 0.5) / 16;
        cells.push({ x: rx, y: ry, prob: predictProb(rx, ry).prob });
      }
    }
    const focusQ = valPts[2];
    const links = predictProb(focusQ.x, focusQ.y).neighbors.map((n) => ({
      qx: focusQ.x,
      qy: focusQ.y,
      nx: n.x,
      ny: n.y,
    }));

    let status: SimResult['status'] = epochs === 0 ? 'ready' : acc >= 0.75 ? 'good' : 'warning';
    let statusLabel = epochs === 0 ? 'Sẵn sàng quét láng giềng' : acc >= 0.75 ? `Bầu phiếu chính xác (${Math.round(acc * 100)}%)` : '⚖️ Sai do lệch thang đo / Nhiễu k!';
    let diagnosis: string | undefined;
    let fixActionText: string | undefined;

    if (!cfg.normalize && acc < 0.8) {
      status = 'diverge';
      statusLabel = '⚖️ Lỗi khoảng cách vì cột ngang to gấp 500 lần!';
      diagnosis = 'Công thức Pytago chỉ so ngang (m²) mà bỏ mặc hoàn toàn cột dọc (Số tầng).';
      fixActionText = 'Bật Chuẩn hóa Min-Max [0, 1] ở Chặng 2 ngay!';
    } else if (k === 1 && cfg.datasetPreset === 'outlier' && errRate > 0) {
      status = 'overfit';
      statusLabel = '⚠️ k = 1 quá nhạy nhiễu (Overfitting cục bộ)!';
      diagnosis = 'Một điểm đỏ ngoại lai ở vùng xanh cướp luôn phiếu bầu khi k = 1.';
      fixActionText = 'Tăng số hàng xóm k lên 3 hoặc 5 để bầu theo số đông.';
    }

    return {
      epoch: epochs,
      status,
      statusLabel,
      diagnosis,
      fixActionText,
      trainLoss: trErr,
      valLoss: errRate,
      primaryMetricLabel: 'Val Accuracy (k=' + k + ')',
      primaryMetricValue: `${Math.round(acc * 100)}%`,
      secondaryMetricLabel: 'Tình trạng thang đo',
      secondaryMetricValue: cfg.normalize ? 'Cân [0, 1]' : 'Lệch 500:1',
      lossHistory: history,
      grid2DPlot: {
        xLabel: cfg.normalize ? 'Diện tích (Chuẩn [0,1])' : 'Diện tích (0..500 m²)',
        yLabel: cfg.normalize ? 'Số tầng (Chuẩn [0,1])' : 'Số tầng (1..5)',
        points: cfg.splitTrainVal ? [...trainPts, ...valPts] : trainPts,
        cells,
        knnLinks: links,
      },
    };
  }

  if (modelId === 'forest') {
    const maxDepth = Math.max(1, Math.min(4, Math.round(cfg.kOrDepth)));
    const nTreesTarget = Math.max(1, Math.min(5, Math.round(cfg.temp)));
    const activeTrees = epochs === 0 ? 1 : Math.min(nTreesTarget, epochs);
    const hasNoise = cfg.datasetPreset === 'outlier';

    const trainPts: SimPoint2D[] = [
      { x: 0.15, y: 0.2, label: 0 },
      { x: 0.28, y: 0.35, label: 0 },
      { x: 0.38, y: 0.22, label: 0 },
      { x: 0.22, y: 0.72, label: 0 },
      { x: 0.36, y: 0.82, label: 0 },
      { x: 0.75, y: 0.22, label: 1 },
      { x: 0.85, y: 0.35, label: 1 },
      { x: 0.65, y: 0.72, label: 1 },
      { x: 0.82, y: 0.82, label: 1 },
      { x: 0.72, y: 0.5, label: 1 },
      { x: 0.3, y: hasNoise ? 0.55 : 0.45, label: hasNoise ? 1 : 0, isOutlier: hasNoise },
      { x: 0.62, y: 0.38, label: 1 },
    ];
    const valPts: SimPoint2D[] = [
      { x: 0.3, y: 0.5, label: 0, isVal: true },
      { x: 0.2, y: 0.48, label: 0, isVal: true },
      { x: 0.78, y: 0.64, label: 1, isVal: true },
      { x: 0.68, y: 0.25, label: 1, isVal: true },
    ];

    type TreeNode = { leaf?: number; feat?: 'x' | 'y'; thr?: number; left?: TreeNode; right?: TreeNode };
    const gini = (pts: SimPoint2D[]) => {
      if (pts.length === 0) return 0;
      const p1 = pts.filter((p) => p.label === 1).length / pts.length;
      return 1 - (p1 * p1 + (1 - p1) * (1 - p1));
    };
    const buildTree = (pts: SimPoint2D[], depth: number, treeIdx: number): TreeNode => {
      const g = gini(pts);
      if (depth >= maxDepth || g === 0 || pts.length <= 2) {
        const ones = pts.filter((p) => p.label === 1).length;
        return { leaf: ones >= pts.length / 2 ? 1 : 0 };
      }
      let bestGain = -1;
      let best: { feat: 'x' | 'y'; thr: number; l: SimPoint2D[]; r: SimPoint2D[] } | null = null;
      const feats: ('x' | 'y')[] = treeIdx % 2 === 0 ? ['x', 'y'] : ['y', 'x'];
      for (const feat of feats) {
        const vals = [...new Set(pts.map((p) => p[feat]))].sort((a, b) => a - b);
        for (let i = 0; i < vals.length - 1; i++) {
          const thr = (vals[i] + vals[i + 1]) / 2;
          const l = pts.filter((p) => p[feat] <= thr);
          const r = pts.filter((p) => p[feat] > thr);
          const gain = g - (l.length / pts.length) * gini(l) - (r.length / pts.length) * gini(r);
          if (gain > bestGain) {
            bestGain = gain;
            best = { feat, thr, l, r };
          }
        }
      }
      if (!best || bestGain <= 0.001) {
        const ones = pts.filter((p) => p.label === 1).length;
        return { leaf: ones >= pts.length / 2 ? 1 : 0 };
      }
      return {
        feat: best.feat,
        thr: best.thr,
        left: buildTree(best.l, depth + 1, treeIdx),
        right: buildTree(best.r, depth + 1, treeIdx),
      };
    };
    const evalTree = (node: TreeNode, x: number, y: number): number => {
      if (node.leaf !== undefined) return node.leaf;
      const v = node.feat === 'x' ? x : y;
      return v <= node.thr! ? evalTree(node.left!, x, y) : evalTree(node.right!, x, y);
    };

    const trees: TreeNode[] = [];
    for (let t = 0; t < activeTrees; t++) {
      // Deterministic bootstrap indices avoiding outlier on odd trees
      const boot = trainPts.filter((_, i) => t === 0 || (i + t) % 5 !== 0);
      trees.push(buildTree(boot.length >= 4 ? boot : trainPts, 0, t));
    }

    const forestProb = (x: number, y: number, kTrees: number) => {
      let sum = 0;
      for (let i = 0; i < kTrees; i++) sum += evalTree(trees[i], x, y);
      return sum / kTrees;
    };

    const evalSet = cfg.splitTrainVal ? valPts : trainPts;
    const history: { epoch: number; train: number; val: number }[] = [];
    for (let ep = 0; ep <= activeTrees; ep++) {
      const kUse = Math.max(1, ep);
      const trErr = 1 - trainPts.filter((p) => (forestProb(p.x, p.y, kUse) >= 0.5 ? 1 : 0) === p.label).length / trainPts.length;
      const vaErr = 1 - evalSet.filter((p) => (forestProb(p.x, p.y, kUse) >= 0.5 ? 1 : 0) === p.label).length / evalSet.length;
      history.push({ epoch: ep, train: trErr, val: vaErr });
    }
    const last = history[history.length - 1];
    const cells: { x: number; y: number; prob: number }[] = [];
    for (let gx = 0; gx < 16; gx++) {
      for (let gy = 0; gy < 16; gy++) {
        const rx = (gx + 0.5) / 16;
        const ry = (gy + 0.5) / 16;
        cells.push({ x: rx, y: ry, prob: forestProb(rx, ry, activeTrees) });
      }
    }

    let status: SimResult['status'] = epochs === 0 ? 'ready' : last.val <= 0.1 ? 'good' : 'warning';
    let statusLabel =
      epochs === 0
        ? 'Sẵn sàng trồng Rừng cây'
        : last.val <= 0.1
          ? `Rừng ${activeTrees} cây cắt chuẩn (Val Acc ${Math.round((1 - last.val) * 100)}%)`
          : '⚠️ 1 cây quá sâu hoặc có nhiễu biên!';
    let diagnosis: string | undefined;
    let fixActionText: string | undefined;
    if (maxDepth >= 4 && activeTrees === 1 && hasNoise && last.val > 0.15) {
      status = 'overfit';
      statusLabel = '⚠️ 1 Cây sâu đang học vẹt điểm nhiễu!';
      diagnosis = 'Cây đơn lẻ khoanh hẳn 1 ô vuông nhỏ cho điểm nhiễu đỏ, làm điểm Validation lân cận bị đoán nhầm.';
      fixActionText = 'Tăng Số cây (n_trees) lên 5 để các túi Bootstrap bỏ phiếu gạt bỏ nhiễu!';
    }

    return {
      epoch: epochs,
      status,
      statusLabel,
      diagnosis,
      fixActionText,
      trainLoss: last.train,
      valLoss: last.val,
      primaryMetricLabel: `Số cây (${activeTrees}) · Depth ${maxDepth}`,
      primaryMetricValue: `${Math.round((1 - last.val) * 100)}% Val Acc`,
      secondaryMetricLabel: 'Tác động Normalize',
      secondaryMetricValue: 'Không đổi (Bất biến!)',
      lossHistory: history,
      grid2DPlot: {
        xLabel: 'Đặc trưng 1',
        yLabel: 'Đặc trưng 2',
        points: cfg.splitTrainVal ? [...trainPts, ...valPts] : trainPts,
        cells,
      },
    };
  }

  if (modelId === 'kmeans') {
    const k = Math.max(1, Math.min(5, Math.round(cfg.kOrDepth)));
    const pts: SimPoint2D[] = [
      { x: 0.16, y: 0.22, label: 0 },
      { x: 0.24, y: 0.18, label: 0 },
      { x: 0.19, y: 0.3, label: 0 },
      { x: 0.28, y: 0.26, label: 0 },
      { x: 0.76, y: 0.24, label: 1 },
      { x: 0.84, y: 0.2, label: 1 },
      { x: 0.8, y: 0.32, label: 1 },
      { x: 0.72, y: 0.29, label: 1 },
      { x: 0.48, y: 0.78, label: 2 },
      { x: 0.55, y: 0.85, label: 2 },
      { x: 0.44, y: 0.84, label: 2 },
      { x: 0.52, y: 0.72, label: 2 },
    ];
    if (cfg.datasetPreset === 'outlier') {
      pts.push({ x: 0.92, y: 0.9, label: 2, isOutlier: true });
    }
    const initStarts: [number, number][] = [
      [0.12, 0.55],
      [0.88, 0.58],
      [0.5, 0.42],
      [0.2, 0.85],
      [0.85, 0.85],
    ];
    let centroids = initStarts.slice(0, k).map(([x, y], idx) => ({ x, y, colorIdx: idx }));

    const scaleX = cfg.normalize ? 1 : 400;
    const dist2 = (ax: number, ay: number, bx: number, by: number) =>
      ((ax - bx) * scaleX) ** 2 + (ay - by) ** 2;

    const assign = (cents: typeof centroids) =>
      pts.map((p) => {
        let best = 0;
        let bd = dist2(p.x, p.y, cents[0].x, cents[0].y);
        for (let i = 1; i < cents.length; i++) {
          const d = dist2(p.x, p.y, cents[i].x, cents[i].y);
          if (d < bd) {
            bd = d;
            best = i;
          }
        }
        return best;
      });
    const calcSse = (cents: typeof centroids) => {
      const asg = assign(cents);
      return pts.reduce((s, p, idx) => s + ((p.x - cents[asg[idx]].x) ** 2 + (p.y - cents[asg[idx]].y) ** 2), 0);
    };

    const history: { epoch: number; train: number; val: number }[] = [];
    let asg = assign(centroids);
    history.push({ epoch: 0, train: calcSse(centroids), val: calcSse(centroids) });

    const runSteps = Math.min(8, epochs);
    for (let ep = 1; ep <= runSteps; ep++) {
      asg = assign(centroids);
      centroids = centroids.map((c, ci) => {
        const mem = pts.filter((_, i) => asg[i] === ci);
        if (mem.length === 0) return c;
        return {
          x: mem.reduce((s, p) => s + p.x, 0) / mem.length,
          y: mem.reduce((s, p) => s + p.y, 0) / mem.length,
          colorIdx: ci,
        };
      });
      const sse = calcSse(centroids);
      history.push({ epoch: ep, train: sse, val: sse });
    }
    asg = assign(centroids);
    const labeledPts = pts.map((p, idx) => ({ ...p, label: asg[idx] }));
    const lastSse = history[history.length - 1].train;
    const cells: { x: number; y: number; prob: number }[] = [];
    for (let gx = 0; gx < 16; gx++) {
      for (let gy = 0; gy < 16; gy++) {
        const rx = (gx + 0.5) / 16;
        const ry = (gy + 0.5) / 16;
        let best = 0;
        let bd = dist2(rx, ry, centroids[0].x, centroids[0].y);
        for (let i = 1; i < centroids.length; i++) {
          const d = dist2(rx, ry, centroids[i].x, centroids[i].y);
          if (d < bd) {
            bd = d;
            best = i;
          }
        }
        cells.push({ x: rx, y: ry, prob: k === 1 ? 0.2 : best / Math.max(1, k - 1) });
      }
    }

    let status: SimResult['status'] = epochs === 0 ? 'ready' : 'good';
    let statusLabel = epochs === 0 ? 'Chưa chạy vòng lặp Lloyd' : `Đã gom ${k} cụm gọn (SSE = ${lastSse.toFixed(3)})`;
    let diagnosis: string | undefined;
    let fixActionText: string | undefined;
    if (k <= 1 && epochs > 0) {
      status = 'underfit';
      statusLabel = '🐢 k = 1 gộp cả bản đồ thành 1 cục!';
      diagnosis = 'Thiếu số cụm làm SSE khổng lồ vì tất cả phải dùng chung 1 tâm.';
      fixActionText = 'Tăng số cụm k = 3 theo quy tắc Elbow (ML23).';
    } else if (!cfg.normalize && epochs > 0) {
      status = 'warning';
      statusLabel = '⚖️ Chưa Normalize → Phân cụm chỉ cắt theo trục ngang!';
      diagnosis = 'Khoảng cách bị kéo dãn ngang nên 2 cụm phía trên bị gom theo tọa độ ngang.';
      fixActionText = 'Bật Normalize [0, 1] ở Chặng 2.';
    }

    return {
      epoch: epochs,
      status,
      statusLabel,
      diagnosis,
      fixActionText,
      trainLoss: lastSse,
      valLoss: lastSse,
      primaryMetricLabel: 'Tổng SSE nội cụm',
      primaryMetricValue: lastSse.toFixed(3),
      secondaryMetricLabel: 'Số cụm k',
      secondaryMetricValue: `${k} cụm`,
      lossHistory: history,
      grid2DPlot: {
        xLabel: cfg.normalize ? 'Trục x (Chuẩn [0,1])' : 'Thu nhập (x400)',
        yLabel: 'Trục y',
        points: labeledPts,
        cells,
        centroids,
      },
    };
  }

  if (modelId === 'mlp') {
    // Classic XOR in [0, 1]^2 (centered around 0.5)
    const trainPts: SimPoint2D[] = [
      { x: 0.2, y: 0.2, label: 0 },
      { x: 0.28, y: 0.26, label: 0 },
      { x: 0.8, y: 0.8, label: 0 },
      { x: 0.74, y: 0.76, label: 0 },
      { x: 0.2, y: 0.8, label: 1 },
      { x: 0.28, y: 0.74, label: 1 },
      { x: 0.8, y: 0.2, label: 1 },
      { x: 0.74, y: 0.26, label: 1 },
    ];
    const valPts: SimPoint2D[] = [
      { x: 0.24, y: 0.23, label: 0, isVal: true },
      { x: 0.78, y: 0.72, label: 0, isVal: true },
      { x: 0.22, y: 0.76, label: 1, isVal: true },
      { x: 0.78, y: 0.22, label: 1, isVal: true },
    ];

    // 2 -> 4 -> 1 tiny real backprop MLP (inputs shifted around [-1, 1] if normalized)
    const toIn = (x: number, y: number): [number, number] => (cfg.normalize ? [(x - 0.5) * 2.5, (y - 0.5) * 2.5] : [x * 5, y * 0.3]);
    let W1 = [
      [1.4, -1.3],
      [-1.3, 1.4],
      [1.1, 1.1],
      [-1.2, -1.2],
    ];
    let b1 = [-0.2, -0.2, 0.4, 0.4];
    let W2 = [1.2, 1.2, -0.6, -0.6];
    let b2 = -0.2;

    const actFn = (z: number) => {
      if (cfg.activation === 'none') return z;
      if (cfg.activation === 'sigmoid') return sigmoid(z);
      return z > 0 ? z : 0; // relu
    };
    const actDeriv = (z: number, h: number) => {
      if (cfg.activation === 'none') return 1;
      if (cfg.activation === 'sigmoid') return h * (1 - h);
      return z > 0 ? 1 : 0;
    };

    const forward = (x: number, y: number) => {
      const [u, v] = toIn(x, y);
      const z = W1.map((r, i) => r[0] * u + r[1] * v + b1[i]);
      const h = z.map(actFn);
      const outZ = h.reduce((s, hi, i) => s + hi * W2[i], b2);
      const prob = sigmoid(outZ);
      return { u, v, z, h, prob };
    };

    const evalLoss = (pts: SimPoint2D[]) => {
      let ce = 0;
      let ok = 0;
      for (const p of pts) {
        const pr = forward(p.x, p.y).prob;
        ce += -(p.label * Math.log(pr) + (1 - p.label) * Math.log(1 - pr));
        if ((pr >= 0.5 ? 1 : 0) === p.label) ok++;
      }
      return { loss: ce / pts.length, acc: ok / pts.length };
    };

    const evalSet = cfg.splitTrainVal ? valPts : trainPts;
    const history: { epoch: number; train: number; val: number }[] = [];
    history.push({ epoch: 0, train: evalLoss(trainPts).loss, val: evalLoss(evalSet).loss });

    // Run 3 inner GD steps per visible epoch so XOR curves nicely within 12 epochs!
    for (let ep = 1; ep <= epochs; ep++) {
      for (let sub = 0; sub < 4; sub++) {
        const dW1 = W1.map(() => [0, 0]);
        const db1 = [0, 0, 0, 0];
        const dW2 = [0, 0, 0, 0];
        let db2 = 0;
        for (const pt of trainPts) {
          const { u, v, z, h, prob } = forward(pt.x, pt.y);
          const dOut = cfg.loss === 'mse' ? 2 * (prob - pt.label) * prob * (1 - prob) : prob - pt.label;
          db2 += dOut / trainPts.length;
          for (let i = 0; i < 4; i++) {
            dW2[i] += (dOut * h[i]) / trainPts.length;
            const dZ = dOut * W2[i] * actDeriv(z[i], h[i]);
            dW1[i][0] += (dZ * u) / trainPts.length;
            dW1[i][1] += (dZ * v) / trainPts.length;
            db1[i] += dZ / trainPts.length;
          }
        }
        const stepLr = cfg.lr * 0.55;
        b2 -= stepLr * db2;
        for (let i = 0; i < 4; i++) {
          W2[i] -= stepLr * (dW2[i] + cfg.reg * W2[i]);
          W1[i][0] -= stepLr * (dW1[i][0] + cfg.reg * W1[i][0]);
          W1[i][1] -= stepLr * (dW1[i][1] + cfg.reg * W1[i][1]);
          b1[i] -= stepLr * db1[i];
        }
      }
      history.push({
        epoch: ep,
        train: Math.min(4, evalLoss(trainPts).loss),
        val: Math.min(4, evalLoss(evalSet).loss),
      });
    }

    const last = history[history.length - 1];
    const va = evalLoss(evalSet);
    const cells: { x: number; y: number; prob: number }[] = [];
    for (let gx = 0; gx < 16; gx++) {
      for (let gy = 0; gy < 16; gy++) {
        const rx = (gx + 0.5) / 16;
        const ry = (gy + 0.5) / 16;
        cells.push({ x: rx, y: ry, prob: forward(rx, ry).prob });
      }
    }

    let status: SimResult['status'] = epochs === 0 ? 'ready' : va.acc >= 0.9 ? 'good' : 'warning';
    let statusLabel =
      epochs === 0
        ? 'Sẵn sàng Backprop'
        : va.acc >= 0.9
          ? `Tách gọn XOR chéo (${Math.round(va.acc * 100)}%)!`
          : '⚠️ Chưa tách nổi 4 góc chéo XOR!';
    let diagnosis: string | undefined;
    let fixActionText: string | undefined;

    if (cfg.lr >= 2.2 && epochs > 0) {
      status = 'diverge';
      statusLabel = '🔥 Gradient nổ vì LR quá lớn!';
      diagnosis = 'Mạng nơ-ron sập xác suất do trọng số nhảy quá đà.';
      fixActionText = 'Hạ Learning rate α xuống 0.45.';
    } else if (cfg.activation === 'none' && epochs >= 3) {
      status = 'underfit';
      statusLabel = '🐢 Thất bại vì Tắt ReLU → Chỉ vẽ được đường thẳng!';
      diagnosis = 'Không có kích hoạt phi tuyến, cả mạng nhiều tầng thu gọn thành đúng 1 đường thẳng chia đôi, bó tay trước bài XOR!';
      fixActionText = 'Bật Activation = ReLU ở Chặng 3 (Compile Model) rồi bấm Train lại!';
    }

    return {
      epoch: epochs,
      status,
      statusLabel,
      diagnosis,
      fixActionText,
      trainLoss: last.train,
      valLoss: last.val,
      primaryMetricLabel: 'Val XOR Accuracy',
      primaryMetricValue: `${Math.round(va.acc * 100)}%`,
      secondaryMetricLabel: 'Activation đang bật',
      secondaryMetricValue: cfg.activation === 'none' ? 'TẮT (Tuyến tính)' : cfg.activation.toUpperCase(),
      lossHistory: history,
      grid2DPlot: {
        xLabel: cfg.normalize ? 'x₁ (XOR)' : 'x₁ (Lệch thang)',
        yLabel: 'x₂ (XOR)',
        points: cfg.splitTrainVal ? [...trainPts, ...valPts] : trainPts,
        cells,
      },
    };
  }

  // Mini-LLM: real next-token softmax training with temperature & Val overfitting vs Weight Decay
  const vocab = ['đẹp', 'nắng', 'mát', 'mưa', 'toán'];
  let wTrue = -0.6;
  const fixedOthers = [0.8, 0.4, -0.2, -1.1];
  const history: { epoch: number; train: number; val: number }[] = [];

  const evalLlm = (w: number) => {
    const zTrue = 2.0 * w;
    const probs = softmax([zTrue, ...fixedOthers], 1.0);
    const ceTrain = -Math.log(Math.max(1e-6, probs[0]));
    // Simulate held-out unseen phrasing sensitivity when reg === 0 & over-trained (>8 epochs)
    const overfitPenalty = cfg.reg < 0.02 && Math.abs(w) > 1.8 ? 0.32 * (Math.abs(w) - 1.8) ** 2 : 0;
    const ceVal = cfg.splitTrainVal ? ceTrain + 0.14 + overfitPenalty : ceTrain;
    return { probs, ceTrain, ceVal };
  };

  const initM = evalLlm(wTrue);
  history.push({ epoch: 0, train: initM.ceTrain, val: initM.ceVal });

  for (let ep = 1; ep <= epochs; ep++) {
    const { probs } = evalLlm(wTrue);
    const p0 = probs[0];
    const grad = cfg.loss === 'mse' ? 2 * (p0 - 1) * p0 * (1 - p0) : 2.0 * (p0 - 1.0) + cfg.reg * wTrue;
    if (cfg.lr >= 2.5) {
      wTrue += ep % 2 === 0 ? 1.8 : -2.1;
    } else {
      wTrue = Math.max(-2.5, Math.min(3.5, wTrue - cfg.lr * 0.65 * grad));
    }
    const stepM = evalLlm(wTrue);
    history.push({ epoch: ep, train: Math.min(4.5, stepM.ceTrain), val: Math.min(4.5, stepM.ceVal) });
  }

  const logitsNow = [2.0 * wTrue, ...fixedOthers];
  const sampledProbs = softmax(logitsNow, cfg.temp);
  const last = history[history.length - 1];
  const ppl = Math.exp(last.val);

  let bestIdx = 0;
  for (let i = 1; i < sampledProbs.length; i++) if (sampledProbs[i] > sampledProbs[bestIdx]) bestIdx = i;

  let status: SimResult['status'] = epochs === 0 ? 'ready' : 'good';
  let statusLabel = epochs === 0 ? 'Trọng số ngẫu nhiên (Chưa train)' : `Mini-LLM học tốt (Perplexity ${ppl.toFixed(2)})`;
  let diagnosis: string | undefined;
  let fixActionText: string | undefined;

  if (cfg.lr >= 2.5 && epochs > 0) {
    status = 'diverge';
    statusLabel = '🔥 Loạn trọng số vì Learning rate quá lớn!';
    diagnosis = 'Gradient cập nhật nhảy giật cục làm mất ổn định hoàn toàn bảng từ vựng.';
    fixActionText = 'Hạ Learning rate α xuống 0.65.';
  } else if (cfg.temp >= 2.0) {
    status = 'warning';
    statusLabel = `🌀 Temperature T = ${cfg.temp.toFixed(1)} quá cao → Dễ nói nhảm!`;
    diagnosis = `Nhiệt độ cao chia xác suất ${(sampledProbs[4] * 100).toFixed(1)}% cho từ sai ngữ cảnh "${vocab[4]}".`;
    fixActionText = 'Hạ Temperature T xuống khoảng 0.6 – 0.9.';
  } else if (cfg.splitTrainVal && cfg.reg < 0.02 && epochs >= 9 && last.val > last.train + 0.35) {
    status = 'overfit';
    statusLabel = '⚠️ Học vẹt câu mẫu (Weight Decay = 0)!';
    diagnosis = 'Train Loss tụt rất thấp nhưng Val Loss bắt đầu ngóc lên do trọng số phình quá to không có phạt L2.';
    fixActionText = 'Bật Weight Decay λ ≥ 0.05 (ML18) hoặc dừng sớm tại đáy Val Loss!';
  } else if (cfg.loss === 'mse' && epochs >= 3 && sampledProbs[0] < 0.5) {
    status = 'underfit';
    statusLabel = '🐢 Học chậm do dùng MSE thay vì Cross-Entropy!';
    diagnosis = 'Bài toán chọn từ cần −ln(p) để kéo mạnh khi xác suất đúng còn thấp.';
    fixActionText = 'Đổi Loss sang Cross-Entropy (−ln p) ở Chặng 3.';
  }

  return {
    epoch: epochs,
    status,
    statusLabel,
    diagnosis,
    fixActionText,
    trainLoss: last.train,
    valLoss: last.val,
    primaryMetricLabel: 'P("đẹp") sau Softmax',
    primaryMetricValue: `${(sampledProbs[0] * 100).toFixed(1)}%`,
    secondaryMetricLabel: 'Perplexity (Độ bối rối)',
    secondaryMetricValue: ppl.toFixed(2),
    lossHistory: history,
    llmPlot: {
      prompt: 'Hôm nay trời rất ___',
      tokens: ['Hôm', 'nay', 'trời', 'rất'],
      tokenIds: [12, 45, 88, 31],
      candidates: vocab.map((w, i) => ({ word: w, prob: sampledProbs[i], baseLogit: logitsNow[i] })),
      pickedWord: vocab[bestIdx],
      perplexity: ppl,
      hallucinationRisk: cfg.temp >= 1.8 ? 'Cao (dễ chọn nhầm từ lạ)' : 'Thấp (ổn định)',
    },
  };
}
