import React, { useMemo, useState } from 'react';
import { CharacterAvatar, Mood } from './ML01Iso';
import './ml01-story.css';

export type StoryPhase = 'intro' | 'play' | 'choice' | 'debrief';
export type LessonCode =
  | 'ml01' | 'ml02' | 'ml03' | 'ml04' | 'ml05' | 'ml06' | 'ml07'
  | 'ml08' | 'ml09' | 'ml10' | 'ml11' | 'ml12' | 'ml13' | 'ml14'
  | 'ml15' | 'ml16' | 'ml17' | 'ml18' | 'ml19' | 'ml20' | 'ml21'
  | 'ml22' | 'ml23' | 'ml24' | 'ml25' | 'ml26' | 'ml27' | 'ml28';

export interface StoryLessonMeta {
  code: LessonCode;
  badge: string;
  title: string;
  module: string;
}

export const STORY_LESSONS: StoryLessonMeta[] = [
  { code: 'ml01', badge: 'ML01', title: 'Dữ liệu & Vector', module: 'M1 · Dữ liệu & Tiền xử lý' },
  { code: 'ml02', badge: 'ML02', title: 'Trung bình & Hiệp phương sai', module: 'M1 · Dữ liệu & Tiền xử lý' },
  { code: 'ml03', badge: 'ML03', title: 'Chuẩn hóa & Data Leakage', module: 'M1 · Dữ liệu & Tiền xử lý' },
  { code: 'ml04', badge: 'ML04', title: 'Hồi quy & MSE', module: 'M2 · Hồi quy & Tối ưu hóa' },
  { code: 'ml05', badge: 'ML05', title: 'Gradient Descent', module: 'M2 · Hồi quy & Tối ưu hóa' },
  { code: 'ml06', badge: 'ML06', title: 'Batch, SGD & Mini-batch', module: 'M2 · Hồi quy & Tối ưu hóa' },
  { code: 'ml07', badge: 'ML07', title: 'Hồi quy đa biến & Normal Equations', module: 'M2 · Hồi quy & Tối ưu hóa' },
  { code: 'ml08', badge: 'ML08', title: 'Đặc trưng đa thức & Overfitting', module: 'M2 · Hồi quy & Tối ưu hóa' },
  { code: 'ml09', badge: 'ML09', title: 'Sigmoid & Ngưỡng phân loại', module: 'M3 · Phân loại & Tối ưu bậc 2' },
  { code: 'ml10', badge: 'ML10', title: 'Binary Cross-Entropy (BCE)', module: 'M3 · Phân loại & Tối ưu bậc 2' },
  { code: 'ml11', badge: 'ML11', title: 'Phương pháp Newton & Hessian', module: 'M3 · Phân loại & Tối ưu bậc 2' },
  { code: 'ml12', badge: 'ML12', title: 'Phân loại k-NN', module: 'M3 · Phân loại & Tối ưu bậc 2' },
  { code: 'ml13', badge: 'ML13', title: 'Train / Validation / Test & K-Fold', module: 'M4 · Đánh giá & Chính quy hóa' },
  { code: 'ml14', badge: 'ML14', title: 'MAE, MSE, RMSE & R²', module: 'M4 · Đánh giá & Chính quy hóa' },
  { code: 'ml15', badge: 'ML15', title: 'Confusion Matrix, Precision & Recall', module: 'M4 · Đánh giá & Chính quy hóa' },
  { code: 'ml16', badge: 'ML16', title: 'Đường cong ROC & AUC', module: 'M4 · Đánh giá & Chính quy hóa' },
  { code: 'ml17', badge: 'ML17', title: 'Chẩn đoán Underfitting & Overfitting', module: 'M4 · Đánh giá & Chính quy hóa' },
  { code: 'ml18', badge: 'ML18', title: 'Ridge (L2) & Shrinkage', module: 'M4 · Đánh giá & Chính quy hóa' },
  { code: 'ml19', badge: 'ML19', title: 'Perceptron & Cổng logic', module: 'M5 · Mạng Nơ-ron (Neural Nets)' },
  { code: 'ml20', badge: 'ML20', title: 'Hàm kích hoạt ReLU & Phi tuyến', module: 'M5 · Mạng Nơ-ron (Neural Nets)' },
  { code: 'ml21', badge: 'ML21', title: 'Lan truyền tiến (Forward Pass)', module: 'M5 · Mạng Nơ-ron (Neural Nets)' },
  { code: 'ml22', badge: 'ML22', title: 'Lan truyền ngược (Backprop)', module: 'M5 · Mạng Nơ-ron (Neural Nets)' },
  { code: 'ml23', badge: 'ML23', title: 'Phân cụm K-Means', module: 'M6 · Không giám sát, Cây & Pipeline' },
  { code: 'ml24', badge: 'ML24', title: 'Đánh giá cụm: Rand & Jaccard', module: 'M6 · Không giám sát, Cây & Pipeline' },
  { code: 'ml25', badge: 'ML25', title: 'Giảm chiều PCA & Chiếu trục', module: 'M6 · Không giám sát, Cây & Pipeline' },
  { code: 'ml26', badge: 'ML26', title: 'Cây quyết định & Gini Impurity', module: 'M6 · Không giám sát, Cây & Pipeline' },
  { code: 'ml27', badge: 'ML27', title: 'Bagging, Random Forest & OOB', module: 'M6 · Không giám sát, Cây & Pipeline' },
  { code: 'ml28', badge: 'ML28', title: 'Pipeline ML hoàn chỉnh', module: 'M6 · Không giám sát, Cây & Pipeline' },
];

const PHASE_LABELS: { id: StoryPhase; label: string }[] = [
  { id: 'intro', label: '1. Chuyện' },
  { id: 'play', label: '2. Làm' },
  { id: 'choice', label: '3. Quyết định' },
  { id: 'debrief', label: '4. Đúc kết' },
];

export const GLOSSARY: Record<string, { title: string; body: string; ref?: LessonCode }> = {
  minmax: {
    title: 'Chuẩn hóa Min–Max [0, 1]',
    body: 'Co giãn toàn bộ cột theo công thức (x − min) / (max − min) trên Train để đưa mọi đặc trưng về cùng khoảng [0, 1].',
    ref: 'ml03',
  },
  leakage: {
    title: 'Data Leakage (Rò rỉ dữ liệu)',
    body: 'Lỗi để thông tin từ tập Test/Validation lọt vào bước fit thước đo hoặc huấn luyện, làm điểm đánh giá đẹp giả tạo.',
    ref: 'ml03',
  },
  bias: {
    title: 'Hệ số chặn / Ngưỡng dịch Bias (b)',
    body: 'Hằng số cộng thêm vào tổng có trọng số z = wᵀx + b, giúp nâng mặt bằng dự đoán hoặc dịch song song ranh giới quyết định.',
    ref: 'ml04',
  },
  gd: {
    title: 'Gradient Descent',
    body: 'Thuật toán tối ưu lặp đi ngược hướng đạo hàm E′(θ) theo tốc độ học α để dò xuống đáy hàm mất mát.',
    ref: 'ml05',
  },
  overfit: {
    title: 'Overfitting (Học vẹt)',
    body: 'Mô hình khớp quá sát cả nhiễu trên Train nên loss Train rất thấp nhưng loss Validation/Test vọt cao.',
    ref: 'ml08',
  },
  sigmoid: {
    title: 'Hàm Sigmoid σ(z)',
    body: 'Nén điểm logit thực (−∞, +∞) thành xác suất nằm gọn trong (0, 1) theo công thức 1 / (1 + e⁻ᶻ).',
    ref: 'ml09',
  },
  roc: {
    title: 'Đường cong ROC & AUC',
    body: 'Vẽ cặp (FPR, TPR) qua mọi ngưỡng phân loại; diện tích dưới đường cong (AUC càng gần 1) đo sức phân biệt tổng thể.',
    ref: 'ml16',
  },
  relu: {
    title: 'Hàm kích hoạt ReLU',
    body: 'Cắt phần âm về 0 và giữ nguyên phần dương: ReLU(z) = max(0, z), tạo độ gấp khúc phi tuyến giữa các tầng mạng.',
    ref: 'ml20',
  },
  backprop: {
    title: 'Backpropagation (Lan truyền ngược)',
    body: 'Dùng Quy tắc dây chuyền (Chain Rule) nhân đạo hàm từ loss L ngược về từng trọng số w₂, w₁.',
    ref: 'ml22',
  },
  inertia: {
    title: 'Inertia / SSE phân cụm',
    body: 'Tổng bình phương khoảng cách từ mỗi điểm tới tâm cụm gần nhất; giảm dần khi tăng số cụm k.',
    ref: 'ml23',
  },
  gini: {
    title: 'Độ hỗn tạp Gini',
    body: 'Đo mức độ pha trộn nhãn trong một nhánh cây: bằng 0 khi nhánh hoàn toàn thuần khiết 1 nhãn duy nhất.',
    ref: 'ml26',
  },
  oob: {
    title: 'Out-Of-Bag (OOB)',
    body: 'Tập các cây trong Random Forest chưa từng nhìn thấy mẫu xᵢ khi bốc Bootstrap, dùng chấm kiểm định miễn phí cho xᵢ.',
    ref: 'ml27',
  },
  matrix: {
    title: 'Ma trận dữ liệu & Công thức trực tiếp (OLS)',
    body: 'Gom toàn bộ các hàng dữ liệu vào 1 bảng số (ma trận X) rồi giải 1 phát tìm trọng số tối ưu mà không cần dò từng bước.',
    ref: 'ml07',
  },
  mae_rmse: {
    title: 'MAE & RMSE (Thước đo độ lệch)',
    body: 'MAE là trung bình độ lệch tuyệt đối |y − ŷ| (dễ đọc theo đúng đơn vị thật); RMSE phóng to sai số cực lớn vì có bình phương trước khi lấy căn.',
    ref: 'ml14',
  },
  ridge: {
    title: 'Phạt Ridge L2 (Thu gọn trọng số)',
    body: 'Cộng thêm hình phạt λ∑wⱼ² vào hàm loss để ép các trọng số đừng phình quá to, giảm học vẹt khi dữ liệu ít hoặc nhiễu.',
    ref: 'ml18',
  },
  newton: {
    title: 'Phương pháp Newton–Raphson (Chỉnh bước thông minh)',
    body: 'Thay vì bước đều như Gradient Descent, ở nơi dốc thoải thì sải bước rộng và ở vùng cong gắt thì rón rén bước nhỏ nhờ độ cong bậc 2 (Hessian).',
    ref: 'ml11',
  },
  hessian: {
    title: 'Độ cong bậc hai (Hessian)',
    body: 'Giống như đo xem cái thung lũng đang dẹt hay đang hẹp: giúp biết nên bước dài hay bước ngắn để khỏi nhảy vọt qua đáy.',
    ref: 'ml11',
  },
  bce: {
    title: 'Loss phân loại nhị phân (Cross-Entropy −ln p)',
    body: 'Nếu nhãn đúng là 1 mà mô hình đoán xác suất p càng gần 0 thì điểm phạt −ln(p) tăng vọt lên vô cực — trừng phạt rất nặng việc đoán chắc nịch mà sai.',
    ref: 'ml10',
  },
  multiclass: {
    title: 'One-vs-All & Softmax đa lớp',
    body: 'Biến bài toán nhiều nhãn thành các bộ chấm điểm cạnh tranh nhau rồi chia tỉ lệ để tổng xác suất các lớp luôn bằng 100%.',
    ref: 'ml09',
  },
  train_test: {
    title: 'Chia Train / Validation / Test',
    body: 'Train giống bài tập ở nhà để học, Validation là đề thi thử để chỉnh nút mô hình, còn Test là kỳ thi thật chỉ mở đúng 1 lần cuối.',
    ref: 'ml13',
  },
  fpr_tpr: {
    title: 'TPR (Bắt trúng thật) & FPR (Báo động nhầm)',
    body: 'TPR là tỉ lệ ca dương tính thật được bắt trúng; FPR là tỉ lệ ca âm tính lành tính bị báo nhầm thành dương.',
    ref: 'ml16',
  },
  precision_recall: {
    title: 'Precision (Độ chắc tay) & Recall (Độ vét sạch)',
    body: 'Precision: trong những ca máy báo Dương, bao nhiêu % là Dương thật? Recall: trong toàn bộ ca Dương thật, máy bắt được bao nhiêu %?',
    ref: 'ml15',
  },
  pca: {
    title: 'PCA & Trục phương sai chính',
    body: 'Xoay hệ trục tọa độ về hướng các điểm trải dài rõ nhất (giữ nhiều thông tin nhất) để nén từ nhiều cột xuống 1–2 trục gọn gàng.',
    ref: 'ml25',
  },
  softmax: {
    title: 'Hàm Softmax & Temperature',
    body: 'Chuyển điểm thô (logits) của hàng vạn từ trong LLM thành phân phối xác suất cộng lại bằng 1; Temperature thấp làm câu trả lời chắc chắn, cao làm câu trả lời sáng tạo hơn.',
    ref: 'ml09',
  },
  forward: {
    title: 'Forward Pass (Lan truyền thẳng)',
    body: 'Cho đầu vào đi tuần tự qua từng tầng tính toán (từ trái sang phải) để tính ra dự đoán cuối cùng ŷ.',
    ref: 'ml21',
  },
  llm_token: {
    title: 'Token & Embedding trong LLM',
    body: 'Mỗi mảnh từ (token) được đổi thành một dãy số (vector tọa độ giống các cột đặc trưng x₁, x₂) để mô hình tính điểm và dự đoán từ tiếp theo.',
  },
  weight_decay: {
    title: 'Weight Decay / Regularization',
    body: 'Kìm trọng số trong mạng nơ-ron và LLM không cho học thuộc lòng văn bản mẫu, giúp mô hình khái quát hóa khi gặp câu hỏi mới.',
    ref: 'ml08',
  },
};

function GlossaryChip({ label, gKey }: { label: string; gKey: string }) {
  const [open, setOpen] = useState(false);
  const info = GLOSSARY[gKey.toLowerCase()];
  if (!info) return <span>{label}</span>;
  return (
    <span className="qm-gloss-wrap">
      <button
        type="button"
        className={`qm-gloss-btn ${open ? 'on' : ''}`}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        {label}
      </button>
      {open && (
        <span className="qm-gloss-pop" role="note" onClick={(e) => e.stopPropagation()}>
          <b>{info.title}</b>
          <span>{info.body}</span>
          {info.ref && <small>Xem chi tiết: {info.ref.toUpperCase()}</small>}
        </span>
      )}
    </span>
  );
}

/** Render inline bold (**text**), italic (*text*), inline code (`text`), and glossary chips ([[label|key]]). */
export function RichText({ text }: { text: string }) {
  const renderCodeAndGloss = (chunk: string) => {
    const sub = chunk.split(/(`[^`]+`|\[\[[^\]]+\]\])/g);
    return sub.map((s, j) => {
      if (s.startsWith('`') && s.endsWith('`')) {
        return <code key={j}>{s.slice(1, -1)}</code>;
      }
      if (s.startsWith('[[') && s.endsWith(']]')) {
        const inner = s.slice(2, -2);
        const [lbl, key] = inner.split('|');
        return <GlossaryChip key={j} label={lbl} gKey={key || lbl} />;
      }
      return <React.Fragment key={j}>{s}</React.Fragment>;
    });
  };
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[\[[^\]]+\]\])/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <b key={i}>{renderCodeAndGloss(part.slice(2, -2))}</b>;
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return <em key={i}>{renderCodeAndGloss(part.slice(1, -1))}</em>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return <code key={i}>{part.slice(1, -1)}</code>;
        }
        if (part.startsWith('[[') && part.endsWith(']]')) {
          const inner = part.slice(2, -2);
          const [lbl, key] = inner.split('|');
          return <GlossaryChip key={i} label={lbl} gKey={key || lbl} />;
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
}

export interface MissionItem {
  ok: boolean;
  label: string;
}

interface StoryFrameProps {
  lessonCode: LessonCode;
  lessonTitle: string;
  phase: StoryPhase;
  onPhaseChange: (phase: StoryPhase) => void;
  onSelectLesson: (code: LessonCode) => void;
  onBack: () => void;
  slips: number;
  missionsCompleted: number;
  missionsTotal: number;
  contextTag: string;
  contextText: string;
  missions?: MissionItem[];
  dialogue: { who: 'linh' | 'ban'; mood: Mood; text: string; role?: string };
  stage: React.ReactNode;
  controls?: React.ReactNode;
  actions?: React.ReactNode;
}

/** Shared Quán-Mây-style 2-column frame with header switcher, context bar, stage, and companion rail. */
export function StoryFrame({
  lessonCode,
  lessonTitle: _lessonTitle,
  phase,
  onPhaseChange,
  onSelectLesson,
  onBack,
  slips,
  missionsCompleted,
  missionsTotal,
  contextTag,
  contextText,
  missions,
  dialogue,
  stage,
  controls,
  actions,
}: StoryFrameProps) {
  const [dark, setDark] = useState(false);

  const curIdx = STORY_LESSONS.findIndex((l) => l.code === lessonCode);
  const prevLesson = curIdx > 0 ? STORY_LESSONS[curIdx - 1] : null;
  const nextLesson = curIdx >= 0 && curIdx < STORY_LESSONS.length - 1 ? STORY_LESSONS[curIdx + 1] : null;

  return (
    <div className={`qm-shell ${dark ? 'is-dark' : ''}`}>
      <header className="qm-bar">
        <button type="button" className="qm-exit" onClick={onBack}>
          ← Mục lục (28)
        </button>

        <div className="qm-ep-nav" aria-label="Chuyển bài học">
          <button
            type="button"
            className="qm-ep-pill"
            disabled={!prevLesson}
            title={prevLesson ? `Bài trước: ${prevLesson.badge}` : 'Đang ở bài đầu'}
            onClick={() => prevLesson && onSelectLesson(prevLesson.code)}
          >
            ‹
          </button>
          <select
            aria-label="Chọn bài học ML"
            className="qm-ep-select"
            value={lessonCode}
            onChange={(e) => onSelectLesson(e.target.value as LessonCode)}
          >
            {STORY_LESSONS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.badge} · {l.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="qm-ep-pill"
            disabled={!nextLesson}
            title={nextLesson ? `Bài tiếp: ${nextLesson.badge}` : 'Đang ở bài cuối'}
            onClick={() => nextLesson && onSelectLesson(nextLesson.code)}
          >
            ›
          </button>
        </div>

        <ol className="qm-phases" aria-label="Tiến trình bài học">
          {PHASE_LABELS.map((p, idx) => {
            const curIdx = PHASE_LABELS.findIndex((x) => x.id === phase);
            const cls = p.id === phase ? 'on' : curIdx > idx ? 'past' : '';
            return (
              <li key={p.id} className={cls}>
                <button
                  type="button"
                  aria-current={p.id === phase ? 'step' : undefined}
                  onClick={() => onPhaseChange(p.id)}
                >
                  {p.label}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="qm-hud">
          <span className="qm-hud-i" title="Nhiệm vụ mô phỏng đã xong">
            <small>Nhiệm vụ</small>
            <b>
              {missionsCompleted}/{missionsTotal}
            </b>
          </span>
          <span className={`qm-hud-i ${slips > 0 ? 'has-slip' : ''}`} title="Số lần thử sai">
            <small>Lần nhầm</small>
            <b>{slips}</b>
          </span>
          <button
            type="button"
            className="qm-theme-btn"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối'}
          >
            {dark ? '☀ Sáng' : '☾ Tối'}
          </button>
        </div>
      </header>

      <div className="qm-wrap">
        <p className="qm-context">
          <b>{contextTag}</b>
          <span>
            <RichText text={contextText} />
          </span>
        </p>

        <div className={`qm-ep-grid ph-${phase}`}>
          <div className="qm-main-col">
            <section className="qm-stage" aria-label="Sân khấu mô phỏng">
              {stage}
            </section>

            {missions && missions.length > 0 && (
              <ul className="qm-goals" aria-label="Danh sách nhiệm vụ">
                <li className="qm-g-h">
                  NHIỆM VỤ {missionsCompleted}/{missionsTotal}
                </li>
                {missions.map((m, idx) => (
                  <li key={idx} className={m.ok ? 'ok' : ''}>
                    <i aria-hidden="true">{m.ok ? '✓' : ''}</i>
                    <span>{m.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside className="qm-side">
            <div className="qm-talk" aria-live="polite">
              <div className={`qm-bubble who-${dialogue.who}`}>
                <span className="qm-face">
                  <CharacterAvatar who={dialogue.who} mood={dialogue.mood} />
                </span>
                <div className="qm-say">
                  <b className="qm-name">
                    {dialogue.role || (dialogue.who === 'linh' ? 'Linh · người quản lý' : 'Bạn · trợ lý ML')}
                  </b>
                  <p>
                    <RichText text={dialogue.text} />
                  </p>
                </div>
              </div>
            </div>

            {controls && <div className="qm-ctl">{controls}</div>}
            {actions && <div className="qm-acts">{actions}</div>}
          </aside>
        </div>
      </div>
    </div>
  );
}

/** Short, length-balanced MCQ radio buttons (3–5 words max per option). */
export function McqGroup({
  label,
  options,
  selected,
  onSelect,
  toneIndex,
  correctIndex,
  disabled,
}: {
  label: string;
  options: string[];
  selected: number | null;
  onSelect: (index: number) => void;
  toneIndex?: { index: number; tone: 'good' | 'bad' } | null;
  correctIndex?: number | null;
  disabled?: boolean;
}) {
  return (
    <div className="qm-options" role="radiogroup" aria-label={label}>
      {options.map((text, idx) => {
        let tone = toneIndex && toneIndex.index === idx ? toneIndex.tone : '';
        if (!tone && correctIndex !== undefined && correctIndex !== null) {
          if (idx === correctIndex) tone = 'good';
          else if (idx === selected && selected !== correctIndex) tone = 'bad';
        }
        return (
          <button
            key={idx}
            type="button"
            role="radio"
            aria-checked={selected === idx}
            disabled={disabled}
            className={`qm-option ${tone}`}
            onClick={() => !disabled && onSelect(idx)}
          >
            <span className="qm-letter">{'ABCD'[idx]}</span>
            <span>{text}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Post-answer summary + visual recap card (shown after checking a question or finishing a step).
 * Gives learners immediate "what problem did we just solve?" reinforcement before transitioning.
 */
export function StepSolveCard({
  tone = 'good',
  badge,
  title,
  summary,
  visual,
}: {
  tone?: 'good' | 'info' | 'warn';
  badge: string;
  title: string;
  summary: string;
  visual?: React.ReactNode;
}) {
  return (
    <div className={`qm-solve-card tone-${tone}`} role="status" aria-live="polite">
      <div className="qm-solve-head">
        <span className="qm-solve-badge">{badge}</span>
        <b>{title}</b>
      </div>
      <p className="qm-solve-copy">
        <RichText text={summary} />
      </p>
      {visual && <div className="qm-solve-vis">{visual}</div>}
    </div>
  );
}

/** Shared Phase-1 prediction block: pick answer -> Check -> instant visual summary -> Continue. */
export function PredictCheckControls({
  options,
  selected,
  checked,
  correctIndex,
  truthSummary,
  onSelect,
}: {
  options: string[];
  selected: number | null;
  checked: boolean;
  correctIndex: number;
  truthSummary: string;
  onSelect: (index: number) => void;
}) {
  const isOk = selected === correctIndex;
  return (
    <>
      <McqGroup
        label="Câu đoán trước"
        options={options}
        selected={selected}
        onSelect={onSelect}
        correctIndex={checked ? correctIndex : null}
        disabled={checked}
      />
      {checked && (
        <StepSolveCard
          tone={isOk ? 'good' : 'warn'}
          badge={isOk ? '✓ Đoán chuẩn' : '💡 Giải thích nhanh'}
          title={isOk ? 'Trực giác rất tốt!' : `Đáp án đúng: ${options[correctIndex]}`}
          summary={truthSummary}
        />
      )}
    </>
  );
}

/** Shared Phase-1 action buttons matching Brilliant's Check -> Continue loop. */
export function PredictActions({
  beat,
  predictBeat,
  guess,
  guessChecked,
  onNextBeat,
  onJumpPredict,
  onCheckGuess,
  onEnterPlay,
  onReplay,
}: {
  beat: number;
  predictBeat: number;
  guess: number | null;
  guessChecked: boolean;
  onNextBeat: () => void;
  onJumpPredict: () => void;
  onCheckGuess: () => void;
  onEnterPlay: () => void;
  onReplay: () => void;
}) {
  if (beat < predictBeat) {
    return (
      <>
        <button type="button" className="qm-btn primary" onClick={onNextBeat}>
          Tiếp →
        </button>
        <button type="button" className="qm-btn ghost" onClick={onJumpPredict}>
          Tới câu đoán
        </button>
      </>
    );
  }
  if (!guessChecked) {
    return (
      <>
        <button type="button" className="qm-btn primary" disabled={guess === null} onClick={onCheckGuess}>
          ✓ Kiểm tra câu đoán
        </button>
        <button type="button" className="qm-btn ghost" onClick={onReplay}>
          Nghe lại
        </button>
      </>
    );
  }
  return (
    <>
      <button type="button" className="qm-btn primary" onClick={onEnterPlay}>
        Vào mô phỏng thực hành →
      </button>
      <button type="button" className="qm-btn ghost" onClick={onReplay}>
        Nghe lại
      </button>
    </>
  );
}

export interface ClozeSpec {
  /** Segments split by {{0}}, {{1}}, ... placeholders */
  parts: (string | { slot: number })[];
  bank: string[];
  answers: string[];
}

/**
 * Interactive Cloze ("Đục lỗ kéo thả"):
 * Supports BOTH HTML5 drag-and-drop AND quick tap-to-place / tap-to-remove.
 */
export function ClozeChallenge({
  spec,
  values,
  onChange,
  checkedState,
  shaking,
}: {
  spec: ClozeSpec;
  values: (string | null)[];
  onChange: (next: (string | null)[]) => void;
  checkedState: 'idle' | 'right' | 'wrong';
  shaking?: boolean;
}) {
  const [overSlot, setOverSlot] = useState<number | null>(null);

  function placeInSlot(slotIdx: number, chip: string) {
    const next = [...values];
    // If chip is already used in another slot, clear old slot first
    const prevIdx = next.findIndex((v) => v === chip);
    if (prevIdx >= 0) next[prevIdx] = null;
    next[slotIdx] = chip;
    onChange(next);
  }

  function tapChip(chip: string) {
    if (checkedState === 'right') return;
    const existing = values.findIndex((v) => v === chip);
    if (existing >= 0) {
      const next = [...values];
      next[existing] = null;
      onChange(next);
      return;
    }
    const emptyIdx = values.findIndex((v) => v === null);
    if (emptyIdx >= 0) {
      placeInSlot(emptyIdx, chip);
    }
  }

  function clearSlot(slotIdx: number) {
    if (checkedState === 'right' || !values[slotIdx]) return;
    const next = [...values];
    next[slotIdx] = null;
    onChange(next);
  }

  return (
    <div className={`qm-cloze ${shaking ? 'shake' : ''}`}>
      <div className="qm-cloze-prompt">
        {spec.parts.map((part, idx) => {
          if (typeof part === 'string') {
            return <RichText key={idx} text={part} />;
          }
          const sIdx = part.slot;
          const val = values[sIdx];
          const slotStatus =
            checkedState === 'idle'
              ? ''
              : val === spec.answers[sIdx]
                ? 'is-right'
                : 'is-wrong';

          return (
            <button
              key={idx}
              type="button"
              className={`qm-slot ${val ? 'is-filled' : ''} ${overSlot === sIdx ? 'is-over' : ''} ${slotStatus}`}
              onClick={() => clearSlot(sIdx)}
              onDragOver={(e) => {
                e.preventDefault();
                setOverSlot(sIdx);
              }}
              onDragLeave={() => setOverSlot((prev) => (prev === sIdx ? null : prev))}
              onDrop={(e) => {
                e.preventDefault();
                setOverSlot(null);
                const chip = e.dataTransfer.getData('text/plain');
                if (chip && checkedState !== 'right') {
                  placeInSlot(sIdx, chip);
                }
              }}
              aria-label={`Ô trống ${sIdx + 1}: ${val || 'chưa điền'}`}
            >
              {val || 'kéo thả vào đây'}
            </button>
          );
        })}
      </div>

      <span className="qm-bank-label">Kéo thẻ từ thả vào ô trống (hoặc bấm để điền nhanh):</span>
      <div className="qm-bank">
        {spec.bank.map((chip) => {
          const used = values.includes(chip);
          return (
            <button
              key={chip}
              type="button"
              draggable={!used && checkedState !== 'right'}
              disabled={checkedState === 'right'}
              className={`qm-chip-drag ${used ? 'is-used' : ''}`}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', chip);
              }}
              onClick={() => tapChip(chip)}
            >
              {chip}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface RecallPair {
  id: number;
  term: string;
  meaning: string;
}

/** Convert pointer client coordinates to SVG viewBox coordinates accurately across any CSS scaling. */
export function clientToSvg(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number,
  viewW: number,
  viewH: number,
): { x: number; y: number } {
  const ctm = svg.getScreenCTM();
  if (ctm) {
    const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return { x: pt.x, y: pt.y };
  }
  const r = svg.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * viewW,
    y: ((clientY - r.top) / r.height) * viewH,
  };
}

/** 3-pair active recall matching step used at the start of Phase 4 Debrief. */
export function RecallMatch({
  pairs,
  matched,
  onMatch,
  onMiss,
}: {
  pairs: RecallPair[];
  matched: number[];
  onMatch: (id: number) => void;
  onMiss: (term: string) => void;
}) {
  const [pickedTerm, setPickedTerm] = useState<number | null>(null);
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);

  const termOrder = useMemo(() => [1, 2, 0].filter((i) => i < pairs.length), [pairs.length]);
  const meaningOrder = useMemo(() => [2, 0, 1].filter((i) => i < pairs.length), [pairs.length]);

  function tapMeaning(id: number) {
    if (pickedTerm === null) {
      onMiss('');
      return;
    }
    if (pickedTerm === id) {
      onMatch(id);
      setPickedTerm(null);
    } else {
      setShakeIdx(id);
      window.setTimeout(() => setShakeIdx(null), 300);
      onMiss(pairs[pickedTerm].term);
    }
  }

  return (
    <div className="qm-recall">
      <div className="qm-stage-top">
        <b>Ghép lại ba ý bạn vừa dùng</b>
        <span className="qm-count">
          {matched.length}/{pairs.length}
        </span>
      </div>
      <p className="qm-stage-note">Chọn một khái niệm bên trái, rồi bấm nghĩa tương ứng bên phải.</p>
      <div className="qm-match-grid">
        <div className="qm-match-col">
          {termOrder.map((id) => {
            const item = pairs[id];
            const done = matched.includes(id);
            return (
              <button
                key={id}
                type="button"
                disabled={done}
                className={`qm-match-card ${done ? 'done' : ''} ${pickedTerm === id ? 'on' : ''}`}
                onClick={() => setPickedTerm(id)}
              >
                <code>{item.term}</code>
              </button>
            );
          })}
        </div>
        <div className="qm-match-col">
          {meaningOrder.map((id) => {
            const item = pairs[id];
            const done = matched.includes(id);
            return (
              <button
                key={id}
                type="button"
                disabled={done}
                className={`qm-match-card ${done ? 'done' : ''} ${shakeIdx === id ? 'shake' : ''}`}
                onClick={() => tapMeaning(id)}
              >
                <span>{item.meaning}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Shared Star + Verdict block for Phase 4 Debrief. */
export function VerdictBox({
  guess,
  correctGuess,
  pickedText,
  truthText,
}: {
  guess: number | null;
  correctGuess: number;
  pickedText?: string;
  truthText: string;
}) {
  if (guess === null) {
    return (
      <div className="qm-verdict">
        <b>Kiểm chứng từ mô phỏng</b>
        <p>
          <RichText text={truthText} />
        </p>
      </div>
    );
  }
  const ok = guess === correctGuess;
  return (
    <div className={`qm-verdict ${ok ? 'ok' : 'no'}`}>
      <b>{ok ? '✓ Bạn đoán đúng ngay từ đầu!' : '↺ Câu đoán lúc đầu chưa đúng'}</b>
      <p>
        Lúc đầu bạn chọn: <i>&quot;{pickedText}&quot;</i>. <RichText text={truthText} />
      </p>
    </div>
  );
}
