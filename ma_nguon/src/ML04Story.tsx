import React, { useMemo, useRef, useState } from 'react';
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
  clientToSvg,
} from './StoryShell';

const DATA = [
  { id: 'A', x: 20, y: 1.6 },
  { id: 'B', x: 40, y: 3.2 },
  { id: 'C', x: 60, y: 4.8 },
];

const PREDICT_OPTIONS = [
  'Đổi sang đơn vị mới',
  'Rút gọn khi đạo hàm',
  'Giữ sai số luôn âm',
];

const CHOICE_CLOZE: ClozeSpec = {
  parts: [
    'Độ lệch `ŷ − y` tại mỗi nhà gọi là ',
    { slot: 0 },
    '. Vì bình phương luôn tạo ',
    { slot: 1 },
    ', nên hàm mất mát MSE chỉ có ',
    { slot: 2 },
    ' đáy duy nhất.',
  ],
  bank: ['residual', 'hệ số góc', 'hình parabol lồi', 'đường gãy khúc', 'một', 'nhiều'],
  answers: ['residual', 'hình parabol lồi', 'một'],
};

const RECALL_PAIRS: RecallPair[] = [
  { id: 0, term: 'Residual e = ŷ − y', meaning: 'Độ lệch giữa giá dự đoán và giá thật' },
  { id: 1, term: 'MSE = mean(e²) / 2', meaning: 'Trung bình bình phương sai số để phạt lỗi lớn' },
  { id: 2, term: 'Hàm lồi (Convex)', meaning: 'Đồ thị dạng chữ U nên chỉ có một cực tiểu toàn cục' },
];

export default function ML04Story({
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

  const [a, setA] = useState(0.04);
  const [b, setB] = useState(0.5);
  const [dragHandle, setDragHandle] = useState<'left' | 'right' | 'curve' | null>(null);
  const scatterRef = useRef<SVGSVGElement | null>(null);
  const curveRef = useRef<SVGSVGElement | null>(null);
  const [sawLargeErr, setSawLargeErr] = useState(false);
  const [foundZero, setFoundZero] = useState(false);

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

  const lossOf = (slope: number, bias: number) =>
    DATA.reduce((s, d) => {
      const e = slope * d.x + bias - d.y;
      return s + e * e;
    }, 0) /
    (2 * DATA.length);

  const currentLoss = lossOf(a, b);
  // Exact minimum slope a*(b) for current bias b: sum(x*(y-b))/sum(x^2) = (448 - 120*b)/5600
  const optA = Math.max(0.01, Math.min(0.15, (448 - 120 * b) / 5600));
  const sqErrors = DATA.map((d) => {
    const e = a * d.x + b - d.y;
    return { id: d.id, e, sq: e * e };
  });
  const maxSq = Math.max(1, ...sqErrors.map((x) => x.sq));

  function goPhase(next: StoryPhase) {
    setPhase(next);
    setTalkOverride(null);
  }

  function updateParams(nextA: number, nextB: number) {
    setA(nextA);
    setB(nextB);
    const loss = lossOf(nextA, nextB);
    if (loss > 1.0) setSawLargeErr(true);
    if (loss < 0.005) {
      setFoundZero(true);
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Đường thẳng xuyên qua cả 3 điểm, các ô vuông sai số biến mất — **`E = 0.000`** ngay đáy parabol!',
      });
    } else if (loss > 1.0) {
      setTalkOverride({
        who: 'ban',
        mood: 'worry',
        text: `Khi lệch xa, hình vuông sai số phình rất nhanh (\`E = ${loss.toFixed(2)}\`) vì sai số bị **bình phương**! Giờ kéo về \`a = 0.08, b = 0.0\` xem nó biến mất.`,
      });
    } else {
      setTalkOverride(null);
    }
  }

  function checkCloze() {
    const ok = CHOICE_CLOZE.answers.every((ans, i) => clozeVals[i] === ans);
    if (ok) {
      setClozeState('right');
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Chính xác! Vì đồ thị `E` là parabol lồi nên chỉ có một đáy duy nhất, không lo kẹt đáy giả.',
      });
    } else {
      setClozeState('wrong');
      setSlips((s) => s + 1);
      setClozeShake(true);
      window.setTimeout(() => setClozeShake(false), 300);
      setTalkOverride({
        who: 'linh',
        mood: 'worry',
        text: 'Quan sát lại tên gọi độ lệch `ŷ − y` và hình dạng đồ thị chữ U bên trái nhé.',
      });
    }
  }

  function resetAll() {
    setPhase('intro');
    setBeat(0);
    setGuess(null);
    setGuessChecked(false);
    setSlips(0);
    setA(0.04);
    setB(0.5);
    setSawLargeErr(false);
    setFoundZero(false);
    setClozeVals([null, null, null]);
    setClozeState('idle');
    setMatchedTerms([]);
    setCompleted(false);
    setTalkOverride(null);
  }

  const m1 = sawLargeErr;
  const m2 = foundZero;
  const doneCount = [m1, m2].filter(Boolean).length;
  const stars = slips === 0 ? 3 : slips <= 2 ? 2 : 1;

  // Compact Scatter chart geometry (580 x 250) with internal clipPath
  const W = 580;
  const H = 250;
  const P = { l: 64, r: 32, t: 22, b: 42 };
  const sx = (v: number) => P.l + ((v - 10) / 60) * (W - P.l - P.r);
  const sy = (v: number) => P.t + (1 - v / 7) * (H - P.t - P.b);

  // Convex Loss curve E(a) with current b (580 x 155)
  const CW = 580;
  const CH = 155;
  const cx = (av: number) => 64 + ((av - 0.01) / 0.14) * 484;
  const cy = (lv: number) => 24 + (1 - Math.min(lv, 6) / 6) * 98;
  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let av = 0.01; av <= 0.151; av += 0.005) {
      pts.push(`${pts.length ? 'L' : 'M'}${cx(av).toFixed(1)} ${cy(lossOf(av, b)).toFixed(1)}`);
    }
    return pts.join('');
  }, [b]);

  function handleScatterDrag(handle: 'left' | 'right', clientY: number) {
    if (!scatterRef.current) return;
    const { y: py } = clientToSvg(scatterRef.current, 0, clientY, W, H);
    const valY = (1 - (py - P.t) / (H - P.t - P.b)) * 7;
    const clampedY = Math.max(-0.5, Math.min(6.8, valY));
    const y20 = a * 20 + b;
    const y60 = a * 60 + b;
    const rawA = handle === 'left' ? (y60 - clampedY) / 40 : (clampedY - y20) / 40;
    const nextA = Math.max(0.01, Math.min(0.15, Math.round(rawA * 100) / 100));
    const rawB = handle === 'left' ? y60 - nextA * 60 : y20 - nextA * 20;
    const nextB = Math.max(-1.0, Math.min(1.5, Math.round(rawB * 10) / 10));
    updateParams(nextA, nextB);
  }

  function handleCurveDrag(clientX: number) {
    if (!curveRef.current) return;
    const { x: px } = clientToSvg(curveRef.current, clientX, 0, CW, CH);
    const rawA = 0.01 + ((px - 64) / 484) * 0.14;
    const nextA = Math.max(0.01, Math.min(0.15, Math.round(rawA * 100) / 100));
    updateParams(nextA, b);
  }

  const contextInfo = useMemo(() => {
    if (phase === 'intro') {
      return beat < 2
        ? { tag: 'CHUYỆN VỪA RỒI', text: 'Linh kẻ đường thẳng dự đoán giá nhà và đo độ sai lệch bằng diện tích các hình vuông.' }
        : { tag: 'ĐOÁN TRƯỚC', text: 'Chọn đáp án rồi bấm Kiểm tra để biết lý do có hệ số 1/2 trước MSE.' };
    }
    if (phase === 'play') {
      return {
        tag: 'VIỆC BÂY GIỜ',
        text: 'Kéo lệch đường thẳng để thấy e² phình to (E > 1), rồi đưa về a = 0.08, b = 0.0 cho E = 0.',
      };
    }
    if (phase === 'choice') {
      return { tag: 'ĐẾN LƯỢT QUYẾT', text: 'Kéo thả thẻ từ để chốt tính chất của residual và hàm mất mát lồi.' };
    }
    return { tag: 'VỪA XONG', text: completed ? 'Đã xong bài ML04 · Hồi quy & MSE.' : 'Ghép 3 khái niệm vừa dùng.' };
  }, [phase, beat, completed]);

  const dialogue = useMemo((): { who: 'linh' | 'ban'; mood: Mood; text: string } => {
    if (talkOverride) return talkOverride;
    if (phase === 'intro') {
      if (beat === 0) {
        return {
          who: 'linh',
          mood: 'think',
          text: 'Mình đoán giá nhà bằng đường thẳng **`ŷ = a·x + b`**. Nhưng làm sao biết đường nào khớp dữ liệu nhất?',
        };
      }
      if (beat === 1) {
        return {
          who: 'ban',
          mood: 'happy',
          text: 'Tại mỗi nhà, đo độ lệch `e = ŷ − y` (**residual**), bình phương thành **ô vuông màu cam** rồi lấy trung bình: **`E = (1 / 2m) Σ e²`**.',
        };
      }
      return {
        who: 'linh',
        mood: 'think',
        text: 'Đoán trước: vì sao người ta hay nhân thêm **`1/2`** vào trước tổng bình phương sai số?',
      };
    }
    if (phase === 'play') {
      return {
        who: 'linh',
        mood: 'think',
        text: 'Kéo hai tay cầm trên đường thẳng (hoặc dùng thanh trượt) để thấy **hình vuông sai số** phình to, rồi kéo về **`a = 0.08, b = 0`**!',
      };
    }
    if (phase === 'choice') {
      return {
        who: 'linh',
        mood: 'think',
        text: 'Nhìn hai đồ thị bên trái rồi kéo thả thẻ từ để chốt tính chất hình học của MSE.',
      };
    }
    return completed
      ? { who: 'linh', mood: 'wow', text: 'Tuyệt vời! Bạn đã nắm vững ý nghĩa hình vuông sai số và tính lồi của MSE.' }
      : { who: 'linh', mood: 'think', text: 'Ghép 3 cặp khái niệm bên trái trước khi kết thúc bài nhé.' };
  }, [talkOverride, phase, beat, completed]);

  const stageNode = (
    <>
      {(phase === 'intro' || phase === 'play' || phase === 'choice') && (
        <>
          <div className="qm-stage-top">
            <b>
              Đường dự đoán ŷ = {a.toFixed(2)}x {b >= 0 ? `+ ${b.toFixed(1)}` : `− ${Math.abs(b).toFixed(1)}`}
            </b>
            <span className="qm-shape-pill">MSE (E) = {currentLoss.toFixed(3)}</span>
          </div>

          {phase === 'play' && (
            <span className="qm-drag-hint">✋ Kéo 2 tay cầm cam trên đường thẳng (hoặc kéo chấm trên đồ thị U)</span>
          )}

          <svg
            ref={scatterRef}
            className={`qm-chart-svg ${phase === 'play' ? 'is-interactive' : ''}`}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Đường hồi quy và hình vuông sai số"
            onPointerMove={(e) => {
              if ((dragHandle === 'left' || dragHandle === 'right') && phase === 'play') {
                handleScatterDrag(dragHandle, e.clientY);
              }
            }}
            onPointerUp={() => setDragHandle(null)}
            onPointerCancel={() => setDragHandle(null)}
          >
            <defs>
              <clipPath id="ml04-plot-clip">
                <rect x={P.l} y={P.t} width={W - P.l - P.r} height={H - P.t - P.b} />
              </clipPath>
            </defs>

            {/* Grid */}
            {[2, 4, 6].map((yv) => (
              <g key={yv}>
                <line x1={P.l} y1={sy(yv)} x2={W - P.r} y2={sy(yv)} stroke="var(--line)" strokeDasharray="3 4" />
                <text x={P.l - 10} y={sy(yv) + 5} textAnchor="end" className="qm-tick-label">
                  {yv} tỷ
                </text>
              </g>
            ))}
            {[20, 40, 60].map((xv) => (
              <g key={xv}>
                <line x1={sx(xv)} y1={P.t} x2={sx(xv)} y2={H - P.b} stroke="var(--line)" strokeDasharray="3 4" />
                <text x={sx(xv)} y={H - P.b + 20} textAnchor="middle" className="qm-tick-label">
                  {xv} m²
                </text>
              </g>
            ))}
            <line x1={P.l} y1={H - P.b} x2={W - P.r} y2={H - P.b} stroke="var(--ink-3)" strokeWidth="1.5" />
            <line x1={P.l} y1={P.t} x2={P.l} y2={H - P.b} stroke="var(--ink-3)" strokeWidth="1.5" />

            {/* Clipped Residual Squares & Regression Line so nothing bleeds outside plot */}
            <g clipPath="url(#ml04-plot-clip)">
              {DATA.map((d) => {
                const yPred = a * d.x + b;
                const pyReal = sy(d.y);
                const pyPred = sy(yPred);
                const side = Math.abs(pyPred - pyReal);
                const topY = Math.min(pyReal, pyPred);
                const px = sx(d.x);
                const drawLeft = px + side > W - P.r - 4;
                return (
                  <g key={d.id}>
                    {side > 1 && (
                      <rect
                        x={drawLeft ? px - side : px}
                        y={topY}
                        width={side}
                        height={side}
                        fill="var(--accent)"
                        opacity="0.22"
                        stroke="var(--accent)"
                        strokeWidth="1.5"
                      />
                    )}
                    <line x1={px} y1={pyReal} x2={px} y2={pyPred} stroke="var(--accent)" strokeWidth="3" />
                  </g>
                );
              })}

              <line
                x1={sx(12)}
                y1={sy(a * 12 + b)}
                x2={sx(68)}
                y2={sy(a * 68 + b)}
                stroke="var(--brand)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>

            {/* Data points */}
            {DATA.map((d) => (
              <g key={d.id}>
                <circle cx={sx(d.x)} cy={sy(d.y)} r="7.5" fill="var(--brand)" stroke="var(--surface)" strokeWidth="2.5" />
                <text x={sx(d.x) - 14} y={sy(d.y) - 10} className="qm-pt-label">
                  {d.id}
                </text>
              </g>
            ))}

            {/* Direct line grab handles in Play phase (clamped visually inside frame) */}
            {phase === 'play' &&
              ([
                ['left', 20],
                ['right', 60],
              ] as ['left' | 'right', number][]).map(([side, hx]) => {
                const hy = a * hx + b;
                const cyPos = Math.max(P.t + 8, Math.min(H - P.b - 8, sy(hy)));
                const isDrag = dragHandle === side;
                return (
                  <g
                    key={side}
                    className={`qm-drag-pt ${isDrag ? 'is-dragging' : ''}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      try {
                        e.currentTarget.setPointerCapture(e.pointerId);
                      } catch {
                        /* ignore */
                      }
                      setDragHandle(side);
                    }}
                  >
                    <circle cx={sx(hx)} cy={cyPos} r="20" fill="transparent" />
                    <circle
                      cx={sx(hx)}
                      cy={cyPos}
                      r={isDrag ? 10 : 8}
                      fill="var(--surface)"
                      stroke="var(--accent)"
                      strokeWidth="3.2"
                    />
                  </g>
                );
              })}
          </svg>

          {/* Convex Parabola E(a) with dynamic minimum marker */}
          <svg
            ref={curveRef}
            className={`qm-chart-svg is-secondary ${phase === 'play' ? 'is-interactive' : ''}`}
            viewBox={`0 0 ${CW} ${CH}`}
            role="img"
            aria-label="Đồ thị lồi hàm mất mát"
            onPointerDown={
              phase === 'play'
                ? (e) => {
                    e.preventDefault();
                    try {
                      e.currentTarget.setPointerCapture(e.pointerId);
                    } catch {
                      /* ignore */
                    }
                    setDragHandle('curve');
                    handleCurveDrag(e.clientX);
                  }
                : undefined
            }
            onPointerMove={(e) => {
              if (dragHandle === 'curve' && phase === 'play') {
                handleCurveDrag(e.clientX);
              }
            }}
            onPointerUp={() => setDragHandle(null)}
            onPointerCancel={() => setDragHandle(null)}
          >
            <line x1="64" y1="122" x2="548" y2="122" stroke="var(--ink-3)" strokeWidth="1.5" />
            <line
              x1={cx(optA)}
              y1="26"
              x2={cx(optA)}
              y2="122"
              stroke="var(--ok)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <path d={curvePath} fill="none" stroke="var(--purple)" strokeWidth="3.8" strokeLinecap="round" />
            <circle
              cx={cx(a)}
              cy={cy(currentLoss)}
              r="9.5"
              fill={currentLoss < 0.005 ? 'var(--ok)' : 'var(--accent)'}
              stroke="var(--surface)"
              strokeWidth="3"
            />
            <text x="64" y="144" className="qm-tick-label">
              a = 0.01
            </text>
            <text x={Math.max(165, Math.min(440, cx(optA)))} y="144" textAnchor="middle" className="qm-tick-label" fill="var(--ok)">
              đáy a* = {optA.toFixed(2)}
            </text>
            <text x="548" y="144" textAnchor="end" className="qm-tick-label">
              a = 0.15
            </text>
            <text x="64" y="18" className="qm-axis-label">
              Đường cong hàm mất mát E(a) với b = {b.toFixed(1)} — luôn có 1 đáy
            </text>
          </svg>

          {/* Visual breakdown of each point's squared residual */}
          <div className="qm-loss-bars">
            {sqErrors.map((item) => (
              <div key={item.id} className="qm-loss-bar-row">
                <span>Nhà {item.id}</span>
                <div className="qm-loss-bar-track">
                  <div
                    className={`qm-loss-bar-fill ${item.sq < 0.02 ? 'is-ok' : ''}`}
                    style={{ width: `${Math.min(100, (item.sq / maxSq) * 100)}%` }}
                  />
                </div>
                <code>e²={item.sq.toFixed(2)}</code>
              </div>
            ))}
          </div>

          {phase === 'play' && doneCount === 2 && (
            <StepSolveCard
              tone="good"
              badge="✓ Đã hoàn tất thực hành"
              title="Tìm ra đúng đáy hàm mất mát E = 0.000"
              summary="Bạn vừa thấy hình vuông sai số phình to khi lệch và biến mất hoàn toàn tại đáy duy nhất `a = 0.08, b = 0.0`."
            />
          )}

          {phase === 'choice' && clozeState === 'right' && (
            <StepSolveCard
              tone="good"
              badge="✓ Đã giải thích xong"
              title="Residual bình phương tạo hàm lồi 1 đáy"
              summary="Nhờ đồ thị `E` luôn cong dạng chữ U, bài toán hồi quy tuyến tính có cực tiểu toàn cục duy nhất."
              visual={
                <div className="qm-vis-steps">
                  <span className="qm-vis-pill accent">e = ŷ − y (residual)</span>
                  <span>→</span>
                  <span className="qm-vis-pill ok">e² tạo parabol lồi</span>
                  <span>→</span>
                  <span className="qm-vis-pill ok">Chỉ 1 đáy duy nhất</span>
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
              text: term ? `Nghĩa đó chưa phải của **${term}**.` : 'Chọn một khái niệm ở cột bên trái trước.',
            });
          }}
        />
      )}

      {phase === 'debrief' && completed && (
        <div className="qm-debrief">
          <span className="qm-eyebrow">Bạn vừa nắm được</span>
          <h2>Hồi quy tuyến tính &amp; Hàm mất mát bình phương</h2>
          <VerdictBox
            guess={guess}
            correctGuess={1}
            pickedText={guess !== null ? PREDICT_OPTIONS[guess] : undefined}
            truthText="Khi lấy đạo hàm của e², số mũ 2 rơi xuống triệt tiêu vừa khít với 1/2, làm công thức đạo hàm rất gọn."
          />
          <ul className="qm-takeaways">
            <li>
              <b>Residual e = ŷ − y:</b> sai số dương hoặc âm tại mỗi điểm; bình phương e² phạt nặng các điểm lệch xa.
            </li>
            <li>
              <b>Hệ số 1/2:</b> triệt tiêu số 2 khi lấy đạo hàm của bình phương.
            </li>
            <li>
              <b>Tính lồi (Convex):</b> đồ thị MSE có dạng parabol chữ U nên chỉ có một đáy toàn cục.
            </li>
          </ul>
          <div className="qm-formula-box">
            <small>Hàm mất mát bình phương</small>
            <strong>E = (1 / 2m) Σ (ŷᵢ − yᵢ)²</strong>
          </div>
          <div className="qm-teach-box">
            <b>🤖 Ứng dụng vào Mini-LLM của bạn</b>
            <span>
              <RichText text="Dù Mini-LLM dùng `Cross-Entropy` thay cho MSE, tư duy y hệt: gom toàn bộ sai số đoán từ tiếp theo thành **1 điểm Loss duy nhất** để mô hình biết mình giỏi hay dở." />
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
            <RichText text="Độ lệch `đoán − thật` lúc âm lúc dương dễ triệt tiêu nhau. Bình phương `e²` vừa biến mọi lỗi thành số **dương**, vừa phạt rất nặng cú đoán trượt xa." />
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
          correctIndex={1}
          truthSummary="Đạo hàm của `e²` là `2e`. Nhân thêm **`1/2`** giúp triệt tiêu số `2`, nên công thức gradient chỉ còn gọn là `e`!"
          onSelect={setGuess}
        />
      )}

      {phase === 'play' && (
        <>
          <div className="qm-slider-card">
            <div className="qm-slider-head">
              <span>Hệ số góc a (độ dốc)</span>
              <output>{a.toFixed(2)}</output>
            </div>
            <input
              type="range"
              min="0.01"
              max="0.15"
              step="0.01"
              value={a}
              onChange={(e) => updateParams(+e.target.value, b)}
            />
          </div>

          <div className="qm-slider-card">
            <div className="qm-slider-head">
              <span>Hệ số tự do b (dịch lên/xuống)</span>
              <output>{b.toFixed(1)}</output>
            </div>
            <input
              type="range"
              min="-1.0"
              max="1.5"
              step="0.1"
              value={b}
              onChange={(e) => updateParams(a, +e.target.value)}
            />
          </div>

          <div className="qm-acts">
            <button type="button" className="qm-btn ghost" onClick={() => updateParams(0.14, 1.0)}>
              Thử lệch lớn (E &gt; 1)
            </button>
            <button type="button" className="qm-btn ghost" onClick={() => updateParams(0.08, 0.0)}>
              Đưa về đáy (E = 0)
            </button>
          </div>
        </>
      )}

      {phase === 'choice' && (
        <>
          <div className="qm-teach-box">
            <b>Gợi ý từ đồ thị bên trái</b>
            <span>
              • Trong thống kê/ML, độ lệch dự đoán trừ thực tế có một thuật ngữ tiếng Anh riêng.
              <br />• Quan sát hình dạng đường cong tím ở dưới: đồ thị bậc hai có thể có mấy điểm thấp nhất?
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
      {phase === 'play' && doneCount === 2 && (
        <button type="button" className="qm-btn primary" onClick={() => goPhase('choice')}>
          Linh hỏi thêm →
        </button>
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
          <button type="button" className="qm-btn primary" onClick={() => onSelectLesson('ml05')}>
            Bài tiếp: ML05 →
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
      lessonCode="ml04"
      lessonTitle="Hồi quy & Hàm mất mát MSE"
      phase={phase}
      onPhaseChange={goPhase}
      onSelectLesson={onSelectLesson}
      onBack={back}
      slips={slips}
      missionsCompleted={doneCount}
      missionsTotal={2}
      contextTag={contextInfo.tag}
      contextText={contextInfo.text}
      missions={
        phase === 'play'
          ? [
              { ok: m1, label: 'Thử kéo lệch để thấy hình vuông sai số lớn (E > 1)' },
              { ok: m2, label: 'Chỉnh đúng a = 0.08, b = 0.0 để E về 0' },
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
