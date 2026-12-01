import React, { useMemo, useState } from 'react';
import { CharacterAvatar } from './ML01Iso';
import { LessonCode, RichText, StepSolveCard } from './StoryShell';

interface MiniLLMCapstoneProps {
  back: () => void;
  onSelectLesson: (code: LessonCode) => void;
}

type CapstoneTab = 'tok' | 'softmax' | 'train' | 'loop';

interface CandidateItem {
  word: string;
  vec: [number, number];
  dx: number;
  dy: number;
  baseLogit: number;
}

interface PromptScenario {
  id: string;
  label: string;
  tokens: string[];
  tokenIds: number[];
  contextVec: [number, number];
  candidates: CandidateItem[];
}

const PROMPTS: PromptScenario[] = [
  {
    id: 'weather',
    label: 'Hôm nay trời rất ___',
    tokens: ['Hôm', 'nay', 'trời', 'rất'],
    tokenIds: [12, 45, 88, 31],
    contextVec: [1.45, 1.25],
    candidates: [
      { word: 'đẹp', vec: [1.15, 0.72], dx: 12, dy: 14, baseLogit: 2.2 },
      { word: 'nắng', vec: [1.65, 0.15], dx: 12, dy: 5, baseLogit: 1.5 },
      { word: 'mát', vec: [0.45, 0.95], dx: -44, dy: -6, baseLogit: 1.0 },
      { word: 'mưa', vec: [0.35, -0.75], dx: 12, dy: 5, baseLogit: 0.2 },
      { word: 'toán', vec: [-1.4, -1.2], dx: 12, dy: 5, baseLogit: -1.6 },
    ],
  },
  {
    id: 'math',
    label: 'Em học môn Toán thật ___',
    tokens: ['Em', 'học', 'môn', 'Toán', 'thật'],
    tokenIds: [7, 29, 64, 91, 33],
    contextVec: [1.4, -1.1],
    candidates: [
      { word: 'vui', vec: [1.1, -0.65], dx: 12, dy: -6, baseLogit: 2.1 },
      { word: 'hay', vec: [1.55, -0.15], dx: 12, dy: 4, baseLogit: 1.6 },
      { word: 'dễ', vec: [0.45, -1.15], dx: -36, dy: 14, baseLogit: 0.9 },
      { word: 'khó', vec: [-0.45, -0.8], dx: -42, dy: 5, baseLogit: 0.3 },
      { word: 'mưa', vec: [-1.5, 1.2], dx: 12, dy: 5, baseLogit: -1.8 },
    ],
  },
  {
    id: 'cat',
    label: 'Con mèo đang ngủ trên ___',
    tokens: ['Con', 'mèo', 'đang', 'ngủ', 'trên'],
    tokenIds: [15, 72, 19, 54, 41],
    contextVec: [-1.35, 1.25],
    candidates: [
      { word: 'ghế', vec: [-1.05, 0.72], dx: 12, dy: 12, baseLogit: 2.0 },
      { word: 'nệm', vec: [-1.6, 0.2], dx: -46, dy: 5, baseLogit: 1.4 },
      { word: 'bàn', vec: [-0.45, 0.95], dx: 12, dy: -4, baseLogit: 0.9 },
      { word: 'mái', vec: [-0.35, -0.55], dx: 12, dy: 5, baseLogit: 0.1 },
      { word: 'đạo hàm', vec: [1.35, -1.2], dx: 12, dy: 5, baseLogit: -1.9 },
    ],
  },
  {
    id: 'ai',
    label: 'Tối ưu mạng bằng Gradient ___',
    tokens: ['Tối', 'ưu', 'mạng', 'bằng', 'Gradient'],
    tokenIds: [84, 85, 62, 18, 99],
    contextVec: [-1.4, -1.0],
    candidates: [
      { word: 'Descent', vec: [-1.05, -0.5], dx: 12, dy: -6, baseLogit: 2.4 },
      { word: 'Clip', vec: [-1.65, -0.15], dx: -44, dy: 4, baseLogit: 1.1 },
      { word: 'Step', vec: [-0.45, -1.15], dx: 12, dy: 6, baseLogit: 0.6 },
      { word: 'Flow', vec: [0.35, -0.45], dx: 12, dy: 4, baseLogit: -0.1 },
      { word: 'nắng', vec: [1.35, 1.15], dx: 12, dy: 5, baseLogit: -2.0 },
    ],
  },
];

interface BlueprintNode {
  id: string;
  title: string;
  lessons: LessonCode[];
  plain: string;
  codeHint: string;
}

const BLUEPRINT: BlueprintNode[] = [
  {
    id: 'data',
    title: '1. Chia Train / Validation & Chuẩn hóa sạch',
    lessons: ['ml03', 'ml13', 'ml28'],
    plain: 'Tách 90% văn bản làm Train (học), 10% làm Validation (thi thử) trước mọi thao tác để không dính Data Leakage.',
    codeHint: 'split(corpus) → train_tokens, val_tokens',
  },
  {
    id: 'embed',
    title: '2. Tokenize & Bảng Embedding Vector',
    lessons: ['ml01', 'ml02', 'ml25'],
    plain: 'Đổi mỗi chữ/từ thành vector số (nhiều cột đặc trưng); từ cùng ngữ cảnh nằm gần nhau trên bản đồ.',
    codeHint: 'x = Embed[token_id]  # shape (d,)',
  },
  {
    id: 'forward',
    title: '3. Khối Forward: Linear (Xw+b) & Phi tuyến ReLU',
    lessons: ['ml07', 'ml19', 'ml20', 'ml21'],
    plain: 'Nhân ma trận + bias, xen hàm bẻ cong ReLU/GELU giữa các tầng để gom nghĩa cả câu thành vector ngữ cảnh h.',
    codeHint: 'h = ReLU(W₁x + b₁) → logits = W₂h + b₂',
  },
  {
    id: 'softmax',
    title: '4. Softmax & Nhiệt độ (Temperature T)',
    lessons: ['ml09'],
    plain: 'Chia điểm thô (logits) cho T rồi chuẩn hóa thành % xác suất; T nhỏ chọn từ chắc nhất, T lớn viết đa dạng.',
    codeHint: 'p = softmax(logits / T)  # tổng = 100%',
  },
  {
    id: 'loss',
    title: '5. Đo lỗi bằng Cross-Entropy −ln(p_đúng)',
    lessons: ['ml04', 'ml10', 'ml14'],
    plain: 'Chỉ nhìn xác suất mô hình dành cho từ đúng thật: nếu p thấp mà tự tin sai, điểm phạt −ln(p) tăng vọt!',
    codeHint: 'loss = -ln(p[target_id])  # Perplexity = exp(loss)',
  },
  {
    id: 'train',
    title: '6. Backprop + Gradient Descent + Weight Decay',
    lessons: ['ml05', 'ml06', 'ml18', 'ml22'],
    plain: 'Lần ngược Chain Rule tìm độ dốc cho từng trọng số rồi bước xuống đáy theo Mini-batch, kèm phạt L2 chống học vẹt.',
    codeHint: 'loss.backward(); optimizer.step() # (AdamW)',
  },
];

function computeSoftmax(logits: number[], temp: number): number[] {
  const safeT = Math.max(0.15, temp);
  const scaled = logits.map((z) => z / safeT);
  const maxZ = Math.max(...scaled);
  const exps = scaled.map((v) => Math.exp(v - maxZ));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

export default function MiniLLMCapstone({ back, onSelectLesson }: MiniLLMCapstoneProps) {
  const [tab, setTab] = useState<CapstoneTab>('tok');
  const [promptIdx, setPromptIdx] = useState(0);
  const [temp, setTemp] = useState(0.8);

  // Tab 3 interactive training state
  const [wTarget, setWTarget] = useState(-0.6);
  const [lr, setLr] = useState(0.7);
  const [weightDecay, setWeightDecay] = useState(0.05);
  const [history, setHistory] = useState<{ step: number; loss: number; prob: number; w: number }[]>([
    { step: 0, loss: 2.34, prob: 0.096, w: -0.6 },
  ]);

  // Tab 4 selected stage
  const [activeNode, setActiveNode] = useState<string>('data');
  const [checkPicked, setCheckPicked] = useState<number | null>(null);

  const scenario = PROMPTS[promptIdx];

  const softmaxProbs = useMemo(() => {
    const logits = scenario.candidates.map((c) => c.baseLogit);
    return computeSoftmax(logits, temp);
  }, [scenario, temp]);

  const topCandidateIdx = useMemo(() => {
    let best = 0;
    for (let i = 1; i < softmaxProbs.length; i++) {
      if (softmaxProbs[i] > softmaxProbs[best]) best = i;
    }
    return best;
  }, [softmaxProbs]);

  // Tab 3 exact 1-weight softmax + Cross-Entropy + Weight Decay simulation
  // Logit of true word = 2.0 * wTarget; competing words fixed at [0.8, 0.4, -0.3]
  const trainMetrics = useMemo(() => {
    const zTrue = 2.0 * wTarget;
    const logits = [zTrue, 0.8, 0.4, -0.3];
    const probs = computeSoftmax(logits, 1.0);
    const pTrue = Math.max(1e-6, probs[0]);
    const ceLoss = -Math.log(pTrue);
    const totalObj = ceLoss + 0.5 * weightDecay * wTarget * wTarget;
    // d(ceLoss)/d(zTrue) = pTrue - 1; d(zTrue)/d(wTarget) = 2
    const grad = 2.0 * (pTrue - 1.0) + weightDecay * wTarget;
    const ppl = Math.exp(ceLoss);
    return { pTrue, ceLoss, totalObj, grad, ppl, probs };
  }, [wTarget, weightDecay]);

  const runTrainStep = () => {
    const nextW = Number(Math.max(-2.5, Math.min(3.5, wTarget - lr * trainMetrics.grad)).toFixed(3));
    const zNext = 2.0 * nextW;
    const nextProbs = computeSoftmax([zNext, 0.8, 0.4, -0.3], 1.0);
    const nextP = Math.max(1e-6, nextProbs[0]);
    const nextLoss = -Math.log(nextP);
    setWTarget(nextW);
    setHistory((prev) => [
      ...prev.slice(-11),
      { step: prev[prev.length - 1].step + 1, loss: nextLoss, prob: nextP, w: nextW },
    ]);
  };

  const resetTraining = () => {
    setWTarget(-0.6);
    setHistory([{ step: 0, loss: 2.34, prob: 0.096, w: -0.6 }]);
  };

  const selectedNode = BLUEPRINT.find((n) => n.id === activeNode) ?? BLUEPRINT[0];

  return (
    <div className="qm-shell">
      <header className="qm-bar">
        <div className="qm-brand">
          <button type="button" className="qm-exit" onClick={back}>
            ← Danh mục 28 bài
          </button>
          <span className="qm-brand-dot">LLM</span>
          <span>Xưởng Mini-LLM · Áp dụng 28 bài ML vào mô hình ngôn ngữ nhỏ</span>
        </div>
        <div className="qm-hud">
          <button type="button" className="qm-rev-btn" onClick={() => onSelectLesson('ml28')}>
            Về bài cuối ML28
          </button>
        </div>
      </header>

      <main className="qm-wrap">
        <p className="qm-context">
          <b>DỰ ÁN ĐẦU RA · TỪ TOÁN CẤP 3 → MINI-LLM TỰ CHẠY</b>
          <span>
            Mỗi mô hình ngôn ngữ nhỏ (từ 10 nghìn tới vài triệu tham số) chỉ lắp ghép đúng các mảnh bạn đã học ở ML01–ML28. Chuyển qua{' '}
            <b>4 tab thực hành</b> bên dưới để chạm tay vào từng bánh răng!
          </span>
        </p>

        <div className="qm-subtabs" role="tablist" aria-label="4 bước trong Mini-LLM" style={{ marginBottom: 14 }}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tok'}
            className={`qm-subtab ${tab === 'tok' ? 'on' : ''}`}
            onClick={() => setTab('tok')}
          >
            1. Token &amp; Vector
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'softmax'}
            className={`qm-subtab ${tab === 'softmax' ? 'on' : ''}`}
            onClick={() => setTab('softmax')}
          >
            2. Softmax &amp; Nhiệt độ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'train'}
            className={`qm-subtab ${tab === 'train' ? 'on' : ''}`}
            onClick={() => setTab('train')}
          >
            3. Loss &amp; Học 1 bước
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'loop'}
            className={`qm-subtab ${tab === 'loop' ? 'on' : ''}`}
            onClick={() => setTab('loop')}
          >
            4. Lộ trình tự dựng
          </button>
        </div>

        <section className="qm-ep-grid">
          <div className="qm-main-col">
            <div className="qm-stage">
              <div className="qm-stage-top">
                <h2>
                  {tab === 'tok' && 'Bước 1 · Biến chữ thành Token & Bản đồ Vector 2D (ML01, ML12, ML25)'}
                  {tab === 'softmax' && 'Bước 2 · Từ điểm Logits → Xác suất Softmax(z / T) (ML09, ML19–21)'}
                  {tab === 'train' && 'Bước 3 · Cross-Entropy Loss & Backprop chỉnh trọng số (ML05, ML10, ML18, ML22)'}
                  {tab === 'loop' && 'Bước 4 · Bản thiết kế Mini-LLM hoàn chỉnh không rò rỉ (ML03, ML13, ML28)'}
                </h2>
              </div>

              {tab === 'tok' && (
                <>
                  <div className="qm-token-row">
                    {scenario.tokens.map((tok, i) => (
                      <span key={i} className="qm-token-pill on">
                        &quot;{tok}&quot; → #{scenario.tokenIds[i]}
                      </span>
                    ))}
                    <span className="qm-token-pill">___ = Từ cần đoán</span>
                  </div>

                  <svg viewBox="0 0 640 280" className="qm-svg" role="img" aria-label="Bản đồ vector từ vựng 2D">
                    <line x1="60" y1="140" x2="600" y2="140" stroke="var(--line)" strokeWidth="1.5" />
                    <line x1="330" y1="20" x2="330" y2="260" stroke="var(--line)" strokeWidth="1.5" />
                    <text x="596" y="156" textAnchor="end" className="qm-tick-label">Chiếu PCA 1</text>
                    <text x="338" y="34" className="qm-tick-label">Chiếu PCA 2</text>

                    {/* Context query star */}
                    {(() => {
                      const cx = 330 + scenario.contextVec[0] * 110;
                      const cy = 140 - scenario.contextVec[1] * 60;
                      return (
                        <g>
                          {scenario.candidates.map((cand, idx) => {
                            const x = 330 + cand.vec[0] * 110;
                            const y = 140 - cand.vec[1] * 60;
                            const isBest = idx === 0;
                            return (
                              <g key={cand.word}>
                                <line
                                  x1={cx}
                                  y1={cy}
                                  x2={x}
                                  y2={y}
                                  stroke={isBest ? 'var(--ok)' : 'var(--line)'}
                                  strokeDasharray={isBest ? 'none' : '4 4'}
                                  strokeWidth={isBest ? '2.5' : '1.4'}
                                />
                                <circle
                                  cx={x}
                                  cy={y}
                                  r={isBest ? 8 : 6}
                                  fill={isBest ? 'var(--ok)' : idx === 4 ? 'var(--bad)' : 'var(--brand)'}
                                  stroke="var(--surface)"
                                  strokeWidth="2"
                                />
                                <text x={x + cand.dx} y={y + cand.dy} className="qm-pt-label">
                                  {cand.word}
                                </text>
                              </g>
                            );
                          })}
                          <circle cx={cx} cy={cy} r="10" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2.5" />
                          <text
                            x={cx}
                            y={scenario.contextVec[1] >= 0 ? cy - 16 : cy + 24}
                            textAnchor="middle"
                            className="qm-pt-label"
                          >
                            ★ Ngữ cảnh câu
                          </text>
                        </g>
                      );
                    })()}
                  </svg>

                  <p className="qm-stage-note">
                    Giống hệt <b>ML01 &amp; ML25</b>: mỗi từ là 1 tọa độ vector. Từ hợp nghĩa (<code>{scenario.candidates[0].word}</code>) nằm sát chấm ★ nhất nên có tích vô hướng cao nhất!
                  </p>
                </>
              )}

              {tab === 'softmax' && (
                <>
                  <svg viewBox="0 0 640 275" className="qm-svg" role="img" aria-label="Biểu đồ xác suất Softmax theo Temperature">
                    {scenario.candidates.map((cand, i) => {
                      const p = softmaxProbs[i];
                      const barW = Math.max(6, p * 390);
                      const y = 32 + i * 48;
                      const isTop = i === topCandidateIdx;
                      return (
                        <g key={cand.word}>
                          <text x="16" y={y + 20} className="qm-pt-label">
                            {cand.word}
                          </text>
                          <text x="108" y={y + 20} className="qm-tick-label">
                            z={cand.baseLogit.toFixed(1)}
                          </text>
                          <rect
                            x="170"
                            y={y + 2}
                            width={barW}
                            height="26"
                            rx="7"
                            fill={isTop ? 'var(--ok)' : 'var(--brand)'}
                            opacity={isTop ? 0.95 : 0.72}
                          />
                          <text x={178 + barW} y={y + 20} className="qm-pt-label">
                            {(p * 100).toFixed(1)}%
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  <div className="qm-stat-row">
                    <div className="qm-stat-tile">
                      <small>Từ sáng giá nhất</small>
                      <strong>&quot;{scenario.candidates[topCandidateIdx].word}&quot;</strong>
                    </div>
                    <div className="qm-stat-tile">
                      <small>Xác suất top-1</small>
                      <strong>{(softmaxProbs[topCandidateIdx] * 100).toFixed(1)}%</strong>
                    </div>
                    <div className="qm-stat-tile">
                      <small>Độ tự tin (Temperature T)</small>
                      <strong>{temp.toFixed(2)}</strong>
                    </div>
                  </div>
                  <p className="qm-stage-note">
                    Tổng xác suất cả 5 từ luôn bằng <b>100%</b>. Hạ <b>T → 0.2</b> làm mô hình dồn hết vào đáp án an toàn nhất; tăng <b>T → 1.8</b> chia đều cơ hội để viết sáng tạo hơn!
                  </p>
                </>
              )}

              {tab === 'train' && (
                <>
                  <svg viewBox="0 0 640 250" className="qm-svg" role="img" aria-label="Đồ thị giảm Loss Cross-Entropy theo từng bước học">
                    <line x1="64" y1="205" x2="600" y2="205" stroke="var(--line)" strokeWidth="1.5" />
                    <line x1="64" y1="25" x2="64" y2="205" stroke="var(--line)" strokeWidth="1.5" />
                    <text x="10" y="34" className="qm-tick-label">Loss 3.5</text>
                    <text x="18" y="205" className="qm-tick-label">0.0</text>
                    <text x="480" y="230" className="qm-tick-label">Bước học (step)</text>

                    {history.length > 1 && (
                      <polyline
                        fill="none"
                        stroke="var(--brand)"
                        strokeWidth="3.5"
                        points={history
                          .map((pt, idx) => {
                            const x = 80 + (idx / Math.max(1, history.length - 1)) * 490;
                            const y = 205 - Math.min(3.5, pt.loss) * (175 / 3.5);
                            return `${x},${y}`;
                          })
                          .join(' ')}
                      />
                    )}
                    {history.map((pt, idx) => {
                      const x =
                        history.length === 1
                          ? 140
                          : 80 + (idx / Math.max(1, history.length - 1)) * 490;
                      const y = 205 - Math.min(3.5, pt.loss) * (175 / 3.5);
                      return (
                        <g key={pt.step}>
                          <circle cx={x} cy={y} r="6.5" fill={idx === history.length - 1 ? 'var(--ok)' : 'var(--brand)'} />
                          <text x={x - 10} y={y - 12} className="qm-tick-label">
                            {pt.loss.toFixed(2)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  <div className="qm-stat-row">
                    <div className="qm-stat-tile">
                      <small>P(từ đúng)</small>
                      <strong>{(trainMetrics.pTrue * 100).toFixed(1)}%</strong>
                    </div>
                    <div className="qm-stat-tile">
                      <small>Cross-Entropy Loss</small>
                      <strong>{trainMetrics.ceLoss.toFixed(3)}</strong>
                    </div>
                    <div className="qm-stat-tile">
                      <small>Gradient ∂L/∂w</small>
                      <strong>{trainMetrics.grad.toFixed(3)}</strong>
                    </div>
                    <div className="qm-stat-tile">
                      <small>Perplexity (độ bối rối)</small>
                      <strong>{trainMetrics.ppl.toFixed(2)}</strong>
                    </div>
                  </div>
                  <p className="qm-stage-note">
                    Bấm <b>&quot;⚡ Chạy 1 bước học (Backprop + GD)&quot;</b> bên phải để thấy trọng số tự dịch theo hướng ngược độ dốc <code>w ← w − α·grad</code> kéo Loss tụt dần về đáy!
                  </p>
                </>
              )}

              {tab === 'loop' && (
                <>
                  <div className="qm-token-row" style={{ marginBottom: 8 }}>
                    {BLUEPRINT.map((node) => (
                      <button
                        key={node.id}
                        type="button"
                        className={`qm-token-pill ${activeNode === node.id ? 'on' : ''}`}
                        onClick={() => setActiveNode(node.id)}
                      >
                        {node.title.split(':')[0]}
                      </button>
                    ))}
                  </div>

                  <div className="qm-teach-box">
                    <b>{selectedNode.title}</b>
                    <span>{selectedNode.plain}</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                      {selectedNode.lessons.map((lc) => (
                        <button
                          key={lc}
                          type="button"
                          className="qm-rev-btn"
                          onClick={() => onSelectLesson(lc)}
                        >
                          Ôn lại {lc.toUpperCase()} →
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="qm-formula-box">
                    <small>Dòng lệnh cốt lõi ở bước này</small>
                    <strong>{selectedNode.codeHint}</strong>
                  </div>

                  <p className="qm-stage-note">
                    <b>Kiểm tra nhanh trước khi code Mini-LLM:</b> Với 1 dự án Mini-LLM nhỏ của học sinh (như chatbot thơ lục bát hay giải thích SGK), bước nào PHẢI làm đầu tiên để đánh giá trung thực?
                  </p>
                  <div className="qm-options">
                    {[
                      'Tách Train / Validation ngay từ đầu, chỉ fit scaler & weights trên Train',
                      'Cho máy học hết 100% văn bản rồi lấy chính văn bản đó chấm điểm 10/10',
                      'Vặn Temperature = 5.0 lúc đang tính Gradient Backprop',
                    ].map((opt, i) => (
                      <button
                        key={i}
                        type="button"
                        className={`qm-option ${checkPicked !== null ? (i === 0 ? 'good' : checkPicked === i ? 'bad' : '') : ''}`}
                        aria-checked={checkPicked === i}
                        onClick={() => setCheckPicked(i)}
                      >
                        <span className="qm-letter">{'ABC'[i]}</span>
                        <span>{opt}</span>
                      </button>
                    ))}
                  </div>
                  {checkPicked !== null && (
                    <StepSolveCard
                      tone={checkPicked === 0 ? 'good' : 'info'}
                      badge={checkPicked === 0 ? '✓ Sẵn sàng build!' : '💡 Nhớ bài ML03 & ML28'}
                      title={checkPicked === 0 ? 'Chuẩn tư duy kỹ sư AI!' : 'Đáp án A: Tách Train/Val trước'}
                      summary="Tách riêng tập Validation/Test ngay từ đầu giúp bạn phát hiện **học vẹt (Overfitting)** thật sự thay vì tự lừa mình bằng điểm 10/10 giả tạo."
                    />
                  )}
                </>
              )}
            </div>
          </div>

          <aside className="qm-side">
            <div className="qm-talk" aria-live="polite">
              <div className="qm-bubble who-linh">
                <span className="qm-face">
                  <CharacterAvatar who="linh" mood="happy" />
                </span>
                <div className="qm-say">
                  <b className="qm-name">
                    {tab === 'tok' && 'Linh · Embedding = ML01 nhiều chiều'}
                    {tab === 'softmax' && 'Linh · Softmax biến điểm thô thành %'}
                    {tab === 'train' && 'Linh · Backprop + Gradient Descent = Tự học'}
                    {tab === 'loop' && 'Linh · Ghép 28 bài thành 1 Mini-LLM'}
                  </b>
                  <p>
                    <RichText
                      text={
                        tab === 'tok'
                          ? 'Máy không hiểu mặt chữ — ta đổi từng mảnh từ thành [[vector số|llm_token]] giống bài **ML01** rồi đo độ gần như **ML12**.'
                          : tab === 'softmax'
                            ? 'Hàm [[Softmax|softmax]] nâng cấp Sigmoid (**ML09**) cho hàng nghìn từ; chỉnh **Temperature `T`** để quyết định độ chắc chắn.'
                            : tab === 'train'
                              ? 'Lúc mới khởi tạo, trọng số ngẫu nhiên nên xác suất từ đúng rất thấp (`Loss` cao). Bấm nút học để xem [[Chain Rule|backprop]] và [[GD|gd]] sửa trọng số!'
                              : 'Bấm vào 6 khối kiến trúc bên trái để xem mỗi bước tương ứng bài **ML** nào và nhảy tới ôn lại ngay lập tức.'
                      }
                    />
                  </p>
                </div>
              </div>
            </div>

            <div className="qm-ctl">
              {(tab === 'tok' || tab === 'softmax') && (
                <div className="qm-teach-box">
                  <b>Chọn câu ví dụ (Prompt)</b>
                  <div className="qm-options">
                    {PROMPTS.map((pr, i) => (
                      <button
                        key={pr.id}
                        type="button"
                        className="qm-option"
                        aria-checked={promptIdx === i}
                        onClick={() => setPromptIdx(i)}
                      >
                        <span className="qm-letter">{i + 1}</span>
                        <span>{pr.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'softmax' && (
                <>
                  <div className="qm-slider-card">
                    <div className="qm-slider-head">
                      <span>Temperature T</span>
                      <output>{temp.toFixed(2)}</output>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={1.8}
                      step={0.1}
                      value={temp}
                      aria-label="Temperature T"
                      onChange={(e) => setTemp(Number(e.target.value))}
                    />
                  </div>
                  <div className="qm-subtabs">
                    <button type="button" className="qm-subtab" onClick={() => setTemp(0.2)}>
                      T = 0.2 (Chắc chắn)
                    </button>
                    <button type="button" className="qm-subtab" onClick={() => setTemp(1.6)}>
                      T = 1.6 (Sáng tạo)
                    </button>
                  </div>
                </>
              )}

              {tab === 'train' && (
                <>
                  <div className="qm-slider-card">
                    <div className="qm-slider-head">
                      <span>Learning rate α</span>
                      <output>{lr.toFixed(2)}</output>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={1.5}
                      step={0.1}
                      value={lr}
                      aria-label="Learning rate alpha"
                      onChange={(e) => setLr(Number(e.target.value))}
                    />
                  </div>

                  <div className="qm-slider-card">
                    <div className="qm-slider-head">
                      <span>Weight Decay λ (ML18)</span>
                      <output>{weightDecay.toFixed(2)}</output>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.2}
                      step={0.05}
                      value={weightDecay}
                      aria-label="Weight Decay lambda"
                      onChange={(e) => setWeightDecay(Number(e.target.value))}
                    />
                  </div>
                </>
              )}

              <div className="qm-teach-box">
                <b>🤖 Từ đây code Mini-LLM thật thế nào?</b>
                <span>
                  <RichText text="Chỉ cần ~120 dòng Python (`PyTorch` hoặc `NumPy`): `Tokenize → Embedding → MLP/Attention (ReLU) → Softmax → CrossEntropy (−ln p) → backward() → AdamW`. Mọi phần toán lõi bạn đã học đủ cả!" />
                </span>
              </div>
            </div>

            {tab === 'train' && (
              <div className="qm-acts">
                <button type="button" className="qm-btn primary" onClick={runTrainStep}>
                  ⚡ Chạy 1 bước học (Backprop + GD)
                </button>
                <button type="button" className="qm-btn ghost" onClick={resetTraining}>
                  ↺ Đặt lại trọng số ban đầu (w = −0.6)
                </button>
              </div>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
}
