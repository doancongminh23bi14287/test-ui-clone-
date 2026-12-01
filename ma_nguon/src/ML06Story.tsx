import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mood } from './ML01Iso';
import {
  ClozeChallenge,
  ClozeSpec,
  LessonCode,
  PredictActions,
  PredictCheckControls,
  RecallMatch,
  RecallPair,
  RichText,
  StepSolveCard,
  StoryFrame,
  StoryPhase,
  VerdictBox,
} from './StoryShell';

type OptMode = 'batch' | 'mini' | 'sgd';

const HOUSES = [
  { id: 1, name: 'Nhà #1', spec: '30m² · 2.4tỷ' },
  { id: 2, name: 'Nhà #2', spec: '45m² · 3.5tỷ' },
  { id: 3, name: 'Nhà #3', spec: '55m² · 4.6tỷ' },
  { id: 4, name: 'Nhà #4', spec: '70m² · 5.4tỷ' },
  { id: 5, name: 'Nhà #5', spec: '80m² · 6.5tỷ' },
  { id: 6, name: 'Nhà #6', spec: '95m² · 7.5tỷ' },
];

const PREDICT_OPTIONS = [
  'SGD từng mẫu lẻ',
  'Batch toàn bộ mẫu',
  'Mini-batch cỡ vừa',
];

const CHOICE_CLOZE: ClozeSpec = {
  parts: [
    'Trước khi chia mini-batch, ta cần ',
    { slot: 0 },
    ' dữ liệu để tránh lặp thứ tự; đọc toàn bộ mẫu mỗi bước là ',
    { slot: 1 },
    ', còn đọc 1 mẫu mỗi bước là ',
    { slot: 2 },
    '.',
  ],
  bank: ['xáo trộn ngẫu nhiên', 'giữ nguyên thứ tự', 'Batch GD', 'SGD', 'K-Means'],
  answers: ['xáo trộn ngẫu nhiên', 'Batch GD', 'SGD'],
};

const RECALL_PAIRS: RecallPair[] = [
  { id: 0, term: 'Batch GD', meaning: 'Tính gradient trên toàn bộ tập train cho mỗi bước đi' },
  { id: 1, term: 'SGD', meaning: 'Cập nhật ngay sau từng mẫu, nhanh nhưng đường đi nhiễu' },
  { id: 2, term: 'Mini-batch + Permutation', meaning: 'Xáo trộn rồi chia lô nhỏ để cân bằng tốc độ và độ mượt' },
];

const TRAJECTORY_POINTS: Record<OptMode, { x: number; y: number; loss: number }[]> = {
  batch: [
    { x: 95, y: 155, loss: 4.8 },
    { x: 185, y: 132, loss: 2.3 },
    { x: 265, y: 112, loss: 0.9 },
    { x: 340, y: 98, loss: 0.2 },
  ],
  mini: [
    { x: 95, y: 155, loss: 4.8 },
    { x: 148, y: 122, loss: 3.1 },
    { x: 196, y: 138, loss: 2.1 },
    { x: 252, y: 106, loss: 1.1 },
    { x: 298, y: 114, loss: 0.5 },
    { x: 340, y: 98, loss: 0.2 },
  ],
  sgd: [
    { x: 95, y: 155, loss: 4.8 },
    { x: 128, y: 98, loss: 3.9 },
    { x: 168, y: 166, loss: 3.2 },
    { x: 214, y: 86, loss: 2.2 },
    { x: 258, y: 142, loss: 1.5 },
    { x: 298, y: 78, loss: 1.1 },
    { x: 334, y: 108, loss: 0.6 },
  ],
};

function shuffledIds(): number[] {
  const arr = [1, 2, 3, 4, 5, 6];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function ML06Story({
  back,
  onSelectLesson,
}: {
  back: () => void;
  onSelectLesson: (code: LessonCode) => void;
}) {
  const [phase, setPhase] = useState<StoryPhase>('intro');
  const [slips, setSlips] = useState(0);
  const [beat, setBeat] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const [guessChecked, setGuessChecked] = useState(false);

  const [mode, setMode] = useState<OptMode>('batch');
  const [order, setOrder] = useState<number[]>([1, 2, 3, 4, 5, 6]);
  const [activeGroup, setActiveGroup] = useState<number[]>([]);
  const [bufferIds, setBufferIds] = useState<number[]>([]);
  const [trajStep, setTrajStep] = useState(1);
  const [ranModes, setRanModes] = useState<Record<OptMode, boolean>>({
    batch: false,
    mini: false,
    sgd: false,
  });

  const [clozeVals, setClozeVals] = useState<(string | null)[]>([null, null, null]);
  const [clozeState, setClozeState] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [clozeShake, setClozeShake] = useState(false);

  const [matchedTerms, setMatchedTerms] = useState<number[]>([]);
  const [completed, setCompleted] = useState(false);
  const [talkOverride, setTalkOverride] = useState<{
    who: 'linh' | 'ban';
    mood: Mood;
    text: string;
  } | null>(null);

  const timersRef = useRef<number[]>([]);
  function clearTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }
  useEffect(() => () => clearTimers(), []);

  function goPhase(next: StoryPhase) {
    setPhase(next);
    setTalkOverride(null);
  }

  const batchSizeOf = (m: OptMode) => (m === 'batch' ? 6 : m === 'mini' ? 2 : 1);

  function runEpoch() {
    clearTimers();
    setBufferIds([]);
    const perm = mode === 'batch' ? [1, 2, 3, 4, 5, 6] : shuffledIds();
    setOrder(perm);
    const batchSize = batchSizeOf(mode);
    const chunks: number[][] = [];
    for (let i = 0; i < perm.length; i += batchSize) {
      chunks.push(perm.slice(i, i + batchSize));
    }

    setTrajStep(1);
    setActiveGroup(chunks[0]);
    const totalPts = TRAJECTORY_POINTS[mode].length;

    chunks.forEach((chunk, idx) => {
      const tid = window.setTimeout(() => {
        setActiveGroup(chunk);
        setTrajStep(Math.min(totalPts, idx + 2));
        if (idx === chunks.length - 1) {
          setRanModes((prev) => ({ ...prev, [mode]: true }));
          if (mode === 'batch') {
            setTalkOverride({
              who: 'linh',
              mood: 'happy',
              text: '**Batch GD:** đọc đủ **6/6 nhà** mới nhích **1 bước** thẳng tắp — cực mượt nhưng chờ lâu nếu dữ liệu lớn!',
            });
          } else if (mode === 'sgd') {
            setTalkOverride({
              who: 'linh',
              mood: 'wow',
              text: '**SGD:** xáo trộn rồi cập nhật ngay sau **từng 1 nhà** (`6 bước / lượt`) — cực nhanh nhưng đường đi zíc-zắc nhiễu mạnh!',
            });
          } else {
            setTalkOverride({
              who: 'linh',
              mood: 'wow',
              text: '**Mini-batch (cỡ 2):** xáo trộn ngẫu nhiên rồi chia **3 lô** — cân bằng hoàn hảo giữa tốc độ và độ ổn định!',
            });
          }
        }
      }, (idx + 1) * 260);
      timersRef.current.push(tid);
    });
  }

  function tapHouseCard(id: number) {
    if (phase !== 'play') return;
    clearTimers();
    const needed = batchSizeOf(mode);
    const nextBuf = bufferIds.includes(id) ? bufferIds : [...bufferIds, id];
    if (nextBuf.length < needed) {
      setBufferIds(nextBuf);
      setActiveGroup(nextBuf);
      setTalkOverride({
        who: 'ban',
        mood: 'think',
        text: `Đã gom **${nextBuf.length}/${needed} mẫu** vào lô hiện tại — cần đủ **${needed} mẫu** mới cập nhật trọng số 1 bước!`,
      });
      return;
    }

    // Batch reached! Trigger one step
    setActiveGroup(nextBuf);
    setBufferIds([]);
    const maxPts = TRAJECTORY_POINTS[mode].length;
    setTrajStep((s) => (s >= maxPts ? 2 : s + 1));
    setRanModes((prev) => ({ ...prev, [mode]: true }));
    setTalkOverride({
      who: 'linh',
      mood: 'happy',
      text: `Đủ **${needed}/${needed} mẫu**! Máy tính trung bình gradient của lô rồi nhích **1 bước** về đáy ★.`,
    });
  }

  function checkCloze() {
    const ok = CHOICE_CLOZE.answers.every((ans, i) => clozeVals[i] === ans);
    if (ok) {
      setClozeState('right');
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Chuẩn luôn! Xáo trộn trước khi cắt mini-batch giúp mọi lô đều phản ánh khách quan toàn tập dữ liệu.',
      });
    } else {
      setClozeState('wrong');
      setSlips((s) => s + 1);
      setClozeShake(true);
      window.setTimeout(() => setClozeShake(false), 300);
      setTalkOverride({
        who: 'linh',
        mood: 'worry',
        text: 'Nghĩ lại: tại sao mỗi epoch ta phải đảo thứ tự mẫu trước khi chia nhóm, và tên của cách đọc 100% mẫu vs 1 mẫu là gì?',
      });
    }
  }

  function resetAll() {
    clearTimers();
    setPhase('intro');
    setBeat(0);
    setGuess(null);
    setGuessChecked(false);
    setSlips(0);
    setMode('batch');
    setOrder([1, 2, 3, 4, 5, 6]);
    setActiveGroup([]);
    setBufferIds([]);
    setTrajStep(1);
    setRanModes({ batch: false, mini: false, sgd: false });
    setClozeVals([null, null, null]);
    setClozeState('idle');
    setMatchedTerms([]);
    setCompleted(false);
    setTalkOverride(null);
  }

  const doneCount = [ranModes.batch, ranModes.sgd, ranModes.mini].filter(Boolean).length;
  const stars = slips === 0 ? 3 : slips <= 2 ? 2 : 1;
  const pts = TRAJECTORY_POINTS[mode].slice(0, trajStep);
  const currentPt = pts[pts.length - 1] || TRAJECTORY_POINTS[mode][0];

  const contextInfo = useMemo(() => {
    if (phase === 'intro') {
      return beat < 2
        ? { tag: 'CHUYỆN VỪA RỒI', text: 'Với 500.000 căn nhà, đọc toàn bộ dữ liệu cho mỗi bước đi sẽ rất chậm.' }
        : { tag: 'ĐOÁN TRƯỚC', text: 'Chọn đáp án rồi bấm Kiểm tra xem cách nào làm đường đi dao động mạnh nhất.' };
    }
    if (phase === 'play') {
      return { tag: 'VIỆC BÂY GIỜ', text: 'Chạy đủ 3 chế độ Batch, SGD và Mini-batch để so sánh số bước & độ mượt.' };
    }
    if (phase === 'choice') {
      return { tag: 'ĐẾN LƯỢT QUYẾT', text: 'Kéo thả thẻ từ để chốt cách chia batch đúng chuẩn.' };
    }
    return { tag: 'VỪA XONG', text: completed ? 'Đã xong bài ML06 · Batch, SGD & Mini-batch.' : 'Ghép 3 khái niệm vừa dùng.' };
  }, [phase, beat, completed]);

  const dialogue = useMemo((): { who: 'linh' | 'ban'; mood: Mood; text: string } => {
    if (talkOverride) return talkOverride;
    if (phase === 'intro') {
      if (beat === 0) {
        return {
          who: 'linh',
          mood: 'worry',
          text: 'Dữ liệu lên tới **500.000 căn nhà**! Nếu mỗi bước Gradient Descent phải đọc hết nửa triệu mẫu thì chờ mỏi cổ mới nhích 1 bước.',
        };
      }
      if (beat === 1) {
        return {
          who: 'ban',
          mood: 'happy',
          text: 'Thay vì chờ đọc hết (**Batch**), ta có thể cập nhật sau **từng 1 mẫu** (**SGD**) hoặc từng nhóm nhỏ (**Mini-batch**)!',
        };
      }
      return {
        who: 'linh',
        mood: 'think',
        text: 'Đoán trước: cách nào làm đường đi xuống đáy thung lũng **zíc-zắc và nhiễu nhất**?',
      };
    }
    if (phase === 'play') {
      return {
        who: 'linh',
        mood: 'think',
        text: 'Chọn lần lượt **Batch**, **SGD**, **Mini-batch** rồi bấm **▶ Chạy 1 lượt** (hoặc bấm gom đủ thẻ Nhà) để so sánh!',
      };
    }
    if (phase === 'choice') {
      return {
        who: 'linh',
        mood: 'think',
        text: 'Kéo thả thẻ từ để hoàn chỉnh quy tắc chia lô khi huấn luyện.',
      };
    }
    return completed
      ? { who: 'linh', mood: 'wow', text: 'Tuyệt! Mini-batch kèm xáo trộn là lựa chọn tiêu chuẩn trong hầu hết bài toán thực tế.' }
      : { who: 'linh', mood: 'think', text: 'Ghép 3 khái niệm vừa dùng trước khi chốt bài nhé.' };
  }, [talkOverride, phase, beat, completed]);

  const stageNode = (
    <>
      {(phase === 'intro' || phase === 'play' || phase === 'choice') && (
        <>
          <div className="qm-stage-top">
            <b>
              {mode === 'batch'
                ? 'Batch GD (cần đủ 6/6 mẫu mới đi 1 bước)'
                : mode === 'mini'
                  ? 'Mini-batch (2 mẫu / bước · đã xáo trộn)'
                  : 'SGD (1 mẫu lẻ / bước · đã xáo trộn)'}
            </b>
            <span className="qm-shape-pill">
              {mode === 'batch' ? '1 bước / lượt' : mode === 'mini' ? '3 bước / lượt' : '6 bước / lượt'}
            </span>
          </div>

          {phase === 'play' && (
            <span className="qm-drag-hint">
              ✋ Bấm ▶ Chạy 1 lượt, hoặc tự bấm gom đủ {batchSizeOf(mode)} thẻ Nhà bên dưới
            </span>
          )}

          {/* 6 House Samples Grid with real sample numbers */}
          <div className="qm-buckets" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 7 }}>
            {order.map((id) => {
              const h = HOUSES.find((x) => x.id === id)!;
              const isOn = activeGroup.includes(id);
              const isBuf = bufferIds.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  className={`qm-bucket ${isOn ? 'is-unique' : ''}`}
                  style={{
                    textAlign: 'left',
                    padding: '7px 10px',
                    gap: 4,
                    borderColor: isBuf ? 'var(--accent)' : undefined,
                  }}
                  onClick={() => tapHouseCard(id)}
                >
                  <code>{h.name}</code>
                  <div className="qm-bucket-rooms">
                    <span>{h.spec}</span>
                  </div>
                  <small>{isBuf ? '⏳ Đang đợi đủ lô' : isOn ? '● Đã tính gradient' : 'Bấm để đọc mẫu'}</small>
                </button>
              );
            })}
          </div>

          {/* Contour Loss Trajectory Map (cleanly framed in 540x188) */}
          <svg className="qm-chart-svg" viewBox="0 0 540 188" role="img" aria-label="Đường đi tới tâm tối ưu">
            <ellipse cx="340" cy="92" rx="175" ry="76" fill="none" stroke="var(--line)" strokeWidth="1.5" />
            <ellipse cx="340" cy="92" rx="115" ry="50" fill="none" stroke="var(--line)" strokeWidth="1.5" />
            <ellipse cx="340" cy="92" rx="58" ry="26" fill="var(--brand-soft)" stroke="var(--brand)" strokeDasharray="4 3" />
            <circle cx="340" cy="92" r="7" fill="var(--ok)" />
            <text x="340" y="77" textAnchor="middle" className="qm-pt-label">
              Đáy tối ưu ★
            </text>

            {pts.length > 1 && (
              <polyline
                fill="none"
                stroke={mode === 'sgd' ? 'var(--accent)' : 'var(--brand)'}
                strokeWidth="3.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={pts.map((p) => `${p.x},${p.y - 6}`).join(' ')}
              />
            )}
            {TRAJECTORY_POINTS[mode].map((pt, i) => {
              const active = i < trajStep;
              const isCurrent = i === trajStep - 1;
              return (
                <g
                  key={i}
                  style={{ cursor: phase === 'play' ? 'pointer' : 'default' }}
                  onClick={() => phase === 'play' && setTrajStep(i + 1)}
                >
                  <circle cx={pt.x} cy={pt.y - 6} r="13" fill="transparent" />
                  <circle
                    cx={pt.x}
                    cy={pt.y - 6}
                    r={isCurrent ? 8 : 4.5}
                    fill={isCurrent ? 'var(--accent)' : active ? 'var(--ink-2)' : 'var(--line)'}
                    stroke="var(--surface)"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
            <text x="95" y="172" textAnchor="middle" className="qm-tick-label">
              Xuất phát (E=4.8)
            </text>
          </svg>

          <div className="qm-stat-row">
            <div className="qm-stat-tile">
              <small>Kích thước mỗi lô</small>
              <b>{batchSizeOf(mode)} mẫu / bước</b>
            </div>
            <div className="qm-stat-tile">
              <small>Số bước đã đi</small>
              <b>{Math.max(0, trajStep - 1)} bước</b>
            </div>
            <div className={`qm-stat-tile ${currentPt.loss <= 0.5 ? 'good' : ''}`}>
              <small>Mất mát E hiện tại</small>
              <b>{currentPt.loss.toFixed(1)}</b>
            </div>
          </div>

          {phase === 'play' && doneCount === 3 && (
            <StepSolveCard
              tone="good"
              badge="✓ Đã so sánh đủ 3 chế độ"
              title="Mini-batch dung hòa được tốc độ và độ mượt"
              summary="Bạn đã tự chạy cả 3 phương pháp: **Batch** mượt nhưng chậm, **SGD** nhanh nhưng nhiễu mạnh, còn **Mini-batch** giữ đường đi ổn định với chi phí thấp."
              visual={
                <div className="qm-vis-steps">
                  <span className="qm-vis-pill">Batch: 6/6 mẫu · Thẳng</span>
                  <span className="qm-vis-pill warn">SGD: 1/6 mẫu · Zíc-zắc</span>
                  <span className="qm-vis-pill ok">Mini-batch: 2/6 mẫu · Cân bằng ✓</span>
                </div>
              }
            />
          )}

          {phase === 'choice' && clozeState === 'right' && (
            <StepSolveCard
              tone="good"
              badge="✓ Đã chốt quy trình"
              title="Xáo trộn → Chia Mini-batch → Cập nhật"
              summary="Đảo thứ tự mẫu ở đầu mỗi lượt (epoch) giúp các lô nhỏ luôn đại diện đều cho toàn bộ dữ liệu."
              visual={
                <div className="qm-vis-steps">
                  <span className="qm-vis-pill ok">1. Xáo trộn ngẫu nhiên</span>
                  <span>→</span>
                  <span className="qm-vis-pill ok">2. Chia lô nhỏ (Mini-batch)</span>
                  <span>→</span>
                  <span className="qm-vis-pill ok">3. Cập nhật đều đặn</span>
                </div>
              }
            />
          )}
        </>
      )}

      {phase === 'debrief' && !completed && (
        <RecallMatch
          pairs={RECALL_PAIRS}
          matched={matchedTerms}
          onMatch={(id) => setMatchedTerms((prev) => [...prev, id])}
          onMiss={(term) => {
            setSlips((s) => s + 1);
            setTalkOverride({
              who: 'linh',
              mood: 'think',
              text: term ? `Nghĩa đó chưa khớp **${term}**.` : 'Chọn một khái niệm ở cột bên trái trước.',
            });
          }}
        />
      )}

      {phase === 'debrief' && completed && (
        <div className="qm-debrief">
          <span className="qm-eyebrow">Bạn vừa nắm được</span>
          <h2>Batch GD, SGD &amp; Mini-batch</h2>
          <VerdictBox
            guess={guess}
            correctGuess={0}
            pickedText={guess !== null ? PREDICT_OPTIONS[guess] : undefined}
            truthText="Vì chỉ ước lượng hướng đi từ một mẫu lẻ duy nhất, SGD chạy rất nhanh nhưng đường đi dao động zíc-zắc mạnh nhất."
          />
          <ul className="qm-takeaways">
            <li>
              <b>Batch GD:</b> đường đi mượt nhất nhưng chậm vì mỗi bước phải đọc toàn bộ dữ liệu.
            </li>
            <li>
              <b>SGD:</b> cập nhật theo 1 mẫu, cực nhanh nhưng nhiễu mạnh quanh đáy.
            </li>
            <li>
              <b>Mini-batch + Permutation:</b> xáo trộn trước rồi chia lô nhỏ giúp cân bằng tốc độ và độ ổn định.
            </li>
          </ul>
          <div className="qm-formula-box">
            <small>Số bước trong 1 lượt (epoch)</small>
            <strong>Số bước = làm tròn lên (N / kích thước batch)</strong>
          </div>
          <div className="qm-teach-box">
            <b>🤖 Ứng dụng vào Mini-LLM của bạn</b>
            <span>
              <RichText text="Khi train **Mini-LLM**, tham số `batch_size` (ví dụ 16 hay 64 câu/lần) và bước **xáo trộn dữ liệu (`shuffle`)** mỗi lượt đọc sách xuất phát trực tiếp từ đây." />
            </span>
          </div>
        </div>
      )}
    </>
  );

  const controlsNode = (
    <>
      {phase === 'intro' && (
        <div className="qm-teach-box">
          <b>💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3)</b>
          <span>
            <RichText text="Chờ đọc hết cả thư viện 10.000 câu mới sửa lỗi 1 lần thì quá ì ạch (`Batch`); đọc 1 câu sửa 1 lần lại dễ lắc lư (`SGD`) — học theo **từng xấp nhỏ (`Mini-batch`)** là cân bằng nhất." />
          </span>
        </div>
      )}

      {phase === 'intro' && beat < 2 && (
        <div className="qm-beatdots" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <i key={i} className={i <= beat ? 'on' : ''} />
          ))}
        </div>
      )}

      {phase === 'intro' && beat === 2 && (
        <PredictCheckControls
          options={PREDICT_OPTIONS}
          selected={guess}
          checked={guessChecked}
          correctIndex={0}
          truthSummary="**SGD** chỉ nhìn **1 căn nhà lẻ** mỗi lần bước — một căn ngoại lai có thể kéo lệch hướng, tạo đường đi **zíc-zắc** mạnh nhất."
          onSelect={setGuess}
        />
      )}

      {phase === 'play' && (
        <div className="qm-seg" role="radiogroup" aria-label="Chọn chế độ lấy mẫu">
          <span className="qm-lane-h">Chọn phương pháp cập nhật:</span>
          {(
            [
              ['batch', `1. Batch GD (6/6 mẫu mỗi bước) ${ranModes.batch ? '✓' : ''}`],
              ['sgd', `2. SGD (1/6 mẫu mỗi bước) ${ranModes.sgd ? '✓' : ''}`],
              ['mini', `3. Mini-batch (2/6 mẫu mỗi bước) ${ranModes.mini ? '✓' : ''}`],
            ] as [OptMode, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => {
                clearTimers();
                setMode(m);
                setActiveGroup([]);
                setBufferIds([]);
                setTrajStep(1);
                setTalkOverride(null);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {phase === 'choice' && (
        <>
          <div className="qm-teach-box">
            <b>Gợi ý tư duy chia lô</b>
            <span>
              • Nếu giữ nguyên dữ liệu đã sắp sẵn (ví dụ toàn nhà rẻ ở đầu, nhà đắt ở cuối), từng lô nhỏ sẽ bị thiên lệch — ta cần làm gì trước?
              <br />• Phân biệt 2 cực: đọc 100% mẫu mỗi bước vs đọc đúng 1 mẫu mỗi bước.
            </span>
          </div>
          <ClozeChallenge
            spec={CHOICE_CLOZE}
            values={clozeVals}
            onChange={(v) => {
              setClozeVals(v);
              if (clozeState !== 'right') setClozeState('idle');
            }}
            checkedState={clozeState}
            shaking={clozeShake}
          />
        </>
      )}

      {phase === 'debrief' && completed && (
        <div className="qm-stars">
          <b>{'★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars)}</b>
          <span>{stars === 3 ? 'Không sai lần nào' : `Số lần nhầm: ${slips}`}</span>
        </div>
      )}
    </>
  );

  const actionsNode = (
    <>
      {phase === 'intro' && (
        <PredictActions
          beat={beat}
          predictBeat={2}
          guess={guess}
          guessChecked={guessChecked}
          onNextBeat={() => setBeat((k) => k + 1)}
          onJumpPredict={() => setBeat(2)}
          onCheckGuess={() => setGuessChecked(true)}
          onEnterPlay={() => goPhase('play')}
          onReplay={() => {
            setBeat(0);
            setGuessChecked(false);
          }}
        />
      )}
      {phase === 'play' && (
        <>
          <button type="button" className="qm-btn primary" onClick={runEpoch}>
            ▶ Chạy 1 lượt (epoch)
          </button>
          {doneCount === 3 && (
            <button type="button" className="qm-btn primary" onClick={() => goPhase('choice')}>
              Linh hỏi thêm →
            </button>
          )}
        </>
      )}
      {phase === 'choice' && (
        <>
          {clozeState !== 'right' ? (
            <button
              type="button"
              className="qm-btn primary"
              disabled={clozeVals.some((v) => v === null)}
              onClick={checkCloze}
            >
              ✓ Kiểm tra câu ghép
            </button>
          ) : (
            <button type="button" className="qm-btn primary" onClick={() => goPhase('debrief')}>
              Xem mình vừa học gì →
            </button>
          )}
        </>
      )}
      {phase === 'debrief' && !completed && matchedTerms.length === RECALL_PAIRS.length && (
        <button type="button" className="qm-btn primary" onClick={() => setCompleted(true)}>
          Hoàn thành bài học ✓
        </button>
      )}
      {phase === 'debrief' && completed && (
        <>
          <button type="button" className="qm-btn primary" onClick={() => onSelectLesson('ml23')}>
            Bài tiếp: ML23 →
          </button>
          <button type="button" className="qm-btn ghost" onClick={resetAll}>
            Học lại ↻
          </button>
        </>
      )}
    </>
  );

  return (
    <StoryFrame
      lessonCode="ml06"
      lessonTitle="Batch, SGD & Mini-batch"
      phase={phase}
      onPhaseChange={goPhase}
      onSelectLesson={onSelectLesson}
      onBack={back}
      slips={slips}
      missionsCompleted={doneCount}
      missionsTotal={3}
      contextTag={contextInfo.tag}
      contextText={contextInfo.text}
      missions={
        phase === 'play'
          ? [
              { ok: ranModes.batch, label: 'Chạy thử Batch GD' },
              { ok: ranModes.sgd, label: 'Chạy thử SGD' },
              { ok: ranModes.mini, label: 'Chạy thử Mini-batch' },
            ]
          : undefined
      }
      dialogue={dialogue}
      stage={stageNode}
      controls={controlsNode}
      actions={actionsNode}
    />
  );
}
