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

interface HousePt {
  id: string;
  x: number; // area (30..80)
  y: number; // rooms (1..5)
}

const PRESETS: Record<'pos' | 'neg' | 'zero', HousePt[]> = {
  pos: [
    { id: 'A', x: 35, y: 1.5 },
    { id: 'B', x: 48, y: 2.5 },
    { id: 'C', x: 60, y: 3.5 },
    { id: 'D', x: 73, y: 4.5 },
  ],
  neg: [
    { id: 'A', x: 35, y: 4.5 },
    { id: 'B', x: 48, y: 3.5 },
    { id: 'C', x: 60, y: 2.5 },
    { id: 'D', x: 73, y: 1.5 },
  ],
  zero: [
    { id: 'A', x: 36, y: 1.5 },
    { id: 'B', x: 36, y: 4.5 },
    { id: 'C', x: 72, y: 1.5 },
    { id: 'D', x: 72, y: 4.5 },
  ],
};

// Balanced 4-word options
const PREDICT_OPTIONS = [
  'Mang dấu dương (+)',
  'Luôn bằng số không',
  'Mang dấu âm (−)',
];

const CHOICE_CLOZE: ClozeSpec = {
  parts: [
    'Đường chéo `C[j, j]` chính là ',
    { slot: 0 },
    ' của cột đó; công thức mẫu chia cho ',
    { slot: 1 },
    ' và giá trị hiệp phương sai ',
    { slot: 2 },
    ' trong `[-1, 1]`.',
  ],
  bank: [
    'phương sai mẫu',
    'trung bình cột',
    'n − 1',
    'n + 1',
    'không bị giới hạn',
    'luôn bị giới hạn',
  ],
  answers: ['phương sai mẫu', 'n − 1', 'không bị giới hạn'],
};

const RECALL_PAIRS: RecallPair[] = [
  { id: 0, term: 'Trừ tâm (X − μ)', meaning: 'Đưa gốc tọa độ về đúng điểm trung bình dữ liệu' },
  { id: 1, term: 'Đường chéo C[j, j]', meaning: 'Đo độ phân tán (phương sai) của riêng một cột' },
  { id: 2, term: 'Cov(x, y) > 0', meaning: 'Hai đặc trưng có xu hướng tăng giảm cùng chiều' },
];

function computeStats(pts: HousePt[]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let vx = 0;
  let vy = 0;
  let cov = 0;
  pts.forEach((p) => {
    const dx = p.x - mx;
    const dy = p.y - my;
    vx += dx * dx;
    vy += dy * dy;
    cov += dx * dy;
  });
  return {
    mx,
    my,
    vx: vx / (n - 1),
    vy: vy / (n - 1),
    cov: cov / (n - 1),
  };
}

export default function ML02Story({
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

  const [pts, setPts] = useState<HousePt[]>(PRESETS.pos);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [centered, setCentered] = useState(false);
  const [sawNegative, setSawNegative] = useState(false);
  const [sawZero, setSawZero] = useState(false);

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

  const stats = useMemo(() => computeStats(pts), [pts]);

  // SVG coordinate mapping
  const W = 560;
  const H = 360;
  const PAD = { l: 64, r: 34, t: 28, b: 54 };
  const X = (v: number) => PAD.l + ((v - 30) / 50) * (W - PAD.l - PAD.r);
  const Y = (v: number) => PAD.t + (1 - (v - 1) / 4) * (H - PAD.t - PAD.b);

  function movePointFromPointer(id: string, clientX: number, clientY: number) {
    if (!svgRef.current) return;
    const { x: px, y: py } = clientToSvg(svgRef.current, clientX, clientY, W, H);
    const rawX = 30 + ((px - PAD.l) / (W - PAD.l - PAD.r)) * 50;
    const rawY = 1 + (1 - (py - PAD.t) / (H - PAD.t - PAD.b)) * 4;
    const clampedX = Math.max(30, Math.min(80, Math.round(rawX)));
    const clampedY = Math.max(1, Math.min(5, Math.round(rawY * 4) / 4));

    setPts((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, x: clampedX, y: clampedY } : p));
      const st = computeStats(next);
      if (st.cov < -0.5) setSawNegative(true);
      if (Math.abs(st.cov) < 0.8) setSawZero(true);
      return next;
    });
  }

  function goPhase(next: StoryPhase) {
    setPhase(next);
    setTalkOverride(null);
  }

  function applyPreset(kind: 'pos' | 'neg' | 'zero') {
    setPts(PRESETS[kind].map((p) => ({ ...p })));
    setTalkOverride(null);
    if (kind === 'neg') {
      setSawNegative(true);
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Các điểm nhảy vào hai góc **trái-trên** và **phải-dưới** → tích `(x−μₓ)(y−μᵧ)` âm nên **Cov < 0**!',
      });
    } else if (kind === 'zero') {
      setSawZero(true);
      setTalkOverride({
        who: 'ban',
        mood: 'think',
        text: 'Bốn điểm chia đều 4 góc đối xứng: phần dương triệt tiêu hết phần âm → **Cov = 0**!',
      });
    }
  }

  function updateHouseD(newY: number) {
    const next = pts.map((p) => (p.id === 'D' ? { ...p, y: newY } : p));
    setPts(next);
    const st = computeStats(next);
    if (st.cov < -0.5) setSawNegative(true);
    if (Math.abs(st.cov) < 0.8) setSawZero(true);
  }

  function toggleCenter() {
    setCentered((c) => !c);
    setTalkOverride({
      who: 'ban',
      mood: 'happy',
      text: 'Khi trừ tâm `(x − μ)`, tâm tọa độ nằm ngay giữa đám mây điểm. Góc **xanh** mang dấu `(+)`, góc **cam** mang dấu `(−)`!',
    });
  }

  function checkCloze() {
    const ok = CHOICE_CLOZE.answers.every((a, i) => clozeVals[i] === a);
    if (ok) {
      setClozeState('right');
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Chuẩn luôn! Ví dụ vừa nãy `Cov = +18.9` — rõ ràng hiệp phương sai **không bị giới hạn** trong `[-1, 1]`.',
      });
    } else {
      setClozeState('wrong');
      setSlips((s) => s + 1);
      setClozeShake(true);
      window.setTimeout(() => setClozeShake(false), 300);
      setTalkOverride({
        who: 'linh',
        mood: 'worry',
        text: 'Xem lại số đo bên trái: `Cov` có thể lớn hơn 1 rất nhiều, và đường chéo là phương sai riêng của từng cột.',
      });
    }
  }

  function resetAll() {
    setPhase('intro');
    setBeat(0);
    setGuess(null);
    setGuessChecked(false);
    setSlips(0);
    setPts(PRESETS.pos);
    setCentered(false);
    setSawNegative(false);
    setSawZero(false);
    setClozeVals([null, null, null]);
    setClozeState('idle');
    setMatchedTerms([]);
    setCompleted(false);
    setTalkOverride(null);
  }

  const m1 = centered;
  const m2 = sawNegative;
  const m3 = sawZero;
  const doneCount = [m1, m2, m3].filter(Boolean).length;
  const stars = slips === 0 ? 3 : slips <= 2 ? 2 : 1;

  const contextInfo = useMemo(() => {
    if (phase === 'intro') {
      return beat < 2
        ? { tag: 'CHUYỆN VỪA RỒI', text: 'Linh muốn đo xem Diện tích và Số phòng có đi cùng chiều với nhau không.' }
        : { tag: 'ĐOÁN TRƯỚC', text: 'Đoán dấu của hiệp phương sai trước khi kéo thử trên biểu đồ.' };
    }
    if (phase === 'play') {
      return {
        tag: 'VIỆC BÂY GIỜ',
        text: 'Bật trừ tâm (x − μ) và kéo nhà D hoặc đổi mẫu để thấy Cov đổi dấu (+ / 0 / −).',
      };
    }
    if (phase === 'choice') {
      return {
        tag: 'ĐẾN LƯỢT QUYẾT',
        text: 'Kéo thả thẻ từ để hoàn thiện tính chất của ma trận hiệp phương sai C.',
      };
    }
    return {
      tag: 'VỪA XONG',
      text: completed ? 'Đã xong bài ML02 · Hiệp phương sai.' : 'Ghép 3 khái niệm vừa học.',
    };
  }, [phase, beat, completed]);

  const dialogue = useMemo((): { who: 'linh' | 'ban'; mood: Mood; text: string } => {
    if (talkOverride) return talkOverride;
    if (phase === 'intro') {
      if (beat === 0) {
        return {
          who: 'linh',
          mood: 'think',
          text: 'Mình có bảng diện tích và số phòng của 4 căn nhà. Làm sao máy tính đo được hai đặc trưng này **có biến thiên cùng chiều** không?',
        };
      }
      if (beat === 1) {
        return {
          who: 'ban',
          mood: 'happy',
          text: 'Ta **trừ trung bình** (`X − μ`), nhân độ lệch rồi chia cho **`n − 1`** để tính **hiệp phương sai (Cov)**. Trên bảng 2×2 bên trái, **đường chéo** là phương sai từng cột, còn **Cov** có thể vượt quá `1` (không bị bó trong `[-1, 1]`)!',
        };
      }
      return {
        who: 'linh',
        mood: 'think',
        text: 'Đoán trước: nhìn biểu đồ bên cạnh — khi nhà càng rộng thì càng nhiều phòng, hiệp phương sai mang dấu gì?',
      };
    }
    if (phase === 'play') {
      return {
        who: 'linh',
        mood: 'think',
        text: 'Thử **Bật trừ tâm** rồi kéo thanh **Số phòng nhà D** hoặc chọn 3 mẫu dữ liệu xem 4 góc phần tư đổi màu ra sao!',
      };
    }
    if (phase === 'choice') {
      return {
        who: 'linh',
        mood: 'think',
        text: 'Nhìn ma trận `C` 2×2 bên trái: kéo các thẻ từ bên dưới để chốt đúng tính chất của đường chéo và giá trị `Cov`.',
      };
    }
    return completed
      ? { who: 'linh', mood: 'wow', text: 'Quá rõ ràng! Đường chéo là phương sai, ngoài đường chéo là độ đồng biến giữa các cặp cột.' }
      : { who: 'linh', mood: 'think', text: 'Ghép đúng 3 cặp ý bên trái để kết thúc bài ML02.' };
  }, [talkOverride, phase, beat, completed]);

  const cx = X(stats.mx);
  const cy = Y(stats.my);

  const stageNode = (
    <>
      {(phase === 'intro' || phase === 'play' || phase === 'choice') && (
        <>
          <div className="qm-stage-top">
            <b>Biểu đồ 4 góc phần tư quanh trung bình (μₓ, μᵧ)</b>
            <span className="qm-count">
              Cov = {stats.cov >= 0 ? '+' : ''}
              {stats.cov.toFixed(1)}
            </span>
          </div>

          {phase === 'play' && (
            <span className="qm-drag-hint">✋ Kéo trực tiếp các điểm A, B, C, D trên hình để xem số bên dưới đổi theo</span>
          )}

          <svg
            ref={svgRef}
            className={`qm-chart-svg ${phase === 'play' ? 'is-interactive' : ''}`}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Biểu đồ hiệp phương sai"
            onPointerMove={(e) => {
              if (draggingId && phase === 'play') {
                movePointFromPointer(draggingId, e.clientX, e.clientY);
              }
            }}
            onPointerUp={() => setDraggingId(null)}
            onPointerCancel={() => setDraggingId(null)}
          >
            {/* Shaded Quadrants around (mx, my) when centered or in play */}
            {(centered || phase === 'play') && (
              <>
                <rect x={cx} y={PAD.t} width={W - PAD.r - cx} height={cy - PAD.t} fill="#176b43" opacity="0.11" />
                <rect x={PAD.l} y={cy} width={cx - PAD.l} height={H - PAD.b - cy} fill="#176b43" opacity="0.11" />
                <rect x={PAD.l} y={PAD.t} width={cx - PAD.l} height={cy - PAD.t} fill="#d65a22" opacity="0.10" />
                <rect x={cx} y={cy} width={W - PAD.r - cx} height={H - PAD.b - cy} fill="#d65a22" opacity="0.10" />
                <text x={W - PAD.r - 8} y={PAD.t + 18} textAnchor="end" className="qm-tick-label">
                  (+)(+) = +
                </text>
                <text x={PAD.l + 8} y={H - PAD.b - 8} className="qm-tick-label">
                  (−)(−) = +
                </text>
                <text x={PAD.l + 8} y={PAD.t + 18} className="qm-tick-label">
                  (−)(+) = −
                </text>
                <text x={W - PAD.r - 8} y={H - PAD.b - 8} textAnchor="end" className="qm-tick-label">
                  (+)(−) = −
                </text>
              </>
            )}

            {/* Axes */}
            <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="var(--ink-3)" strokeWidth="1.5" />
            <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="var(--ink-3)" strokeWidth="1.5" />

            {[30, 40, 50, 60, 70, 80].map((v) => (
              <g key={v}>
                <line x1={X(v)} y1={PAD.t} x2={X(v)} y2={H - PAD.b} stroke="var(--line)" strokeDasharray="3 4" />
                <text x={X(v)} y={H - PAD.b + 20} textAnchor="middle" className="qm-tick-label">
                  {centered ? `${v - Math.round(stats.mx) >= 0 ? '+' : ''}${Math.round(v - stats.mx)}` : v}
                </text>
              </g>
            ))}
            {[1, 2, 3, 4, 5].map((v) => (
              <g key={v}>
                <line x1={PAD.l} y1={Y(v)} x2={W - PAD.r} y2={Y(v)} stroke="var(--line)" strokeDasharray="3 4" />
                <text x={PAD.l - 10} y={Y(v) + 5} textAnchor="end" className="qm-tick-label">
                  {centered ? `${v - stats.my >= 0 ? '+' : ''}${(v - stats.my).toFixed(1)}` : v}
                </text>
              </g>
            ))}

            <text x={(PAD.l + W - PAD.r) / 2} y={H - 5} textAnchor="middle" className="qm-axis-label">
              {centered ? 'Độ lệch diện tích (x − μₓ)' : 'Diện tích (m²)'}
            </text>
            <text x={14} y={PAD.t + 12} className="qm-axis-label">
              Phòng
            </text>

            {/* Mean Crosshair */}
            <line x1={cx} y1={PAD.t} x2={cx} y2={H - PAD.b} stroke="var(--brand)" strokeWidth="2" strokeDasharray="6 4" />
            <line x1={PAD.l} y1={cy} x2={W - PAD.r} y2={cy} stroke="var(--brand)" strokeWidth="2" strokeDasharray="6 4" />
            <circle cx={cx} cy={cy} r="5" fill="var(--brand)" />

            {/* House points */}
            {pts.map((p) => {
              const prod = (p.x - stats.mx) * (p.y - stats.my);
              const color = Math.abs(prod) < 0.2 ? 'var(--ink-2)' : prod > 0 ? 'var(--ok)' : 'var(--accent)';
              const isDrag = draggingId === p.id;
              return (
                <g
                  key={p.id}
                  className={phase === 'play' ? `qm-drag-pt ${isDrag ? 'is-dragging' : ''}` : undefined}
                  onPointerDown={
                    phase === 'play'
                      ? (e) => {
                          e.preventDefault();
                          try {
                            e.currentTarget.setPointerCapture(e.pointerId);
                          } catch {
                            /* ignore synthetic pointer */
                          }
                          setDraggingId(p.id);
                        }
                      : undefined
                  }
                >
                  {(centered || phase === 'play') && (
                    <line
                      x1={cx}
                      y1={Y(p.y)}
                      x2={X(p.x)}
                      y2={Y(p.y)}
                      stroke={color}
                      strokeDasharray="3 3"
                      opacity="0.7"
                    />
                  )}
                  {isDrag && (
                    <circle cx={X(p.x)} cy={Y(p.y)} r="16" fill="none" stroke={color} strokeWidth="2.5" strokeDasharray="3 3" />
                  )}
                  <circle cx={X(p.x)} cy={Y(p.y)} r="20" fill="transparent" />
                  <circle cx={X(p.x)} cy={Y(p.y)} r={isDrag ? 11 : 9.5} fill={color} stroke="var(--surface)" strokeWidth="2.5" />
                  <text x={X(p.x) + 13} y={Y(p.y) - 11} className="qm-pt-label">
                    {p.id} ({p.x}, {p.y.toFixed(1)})
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="qm-stat-row">
            <div className="qm-stat-tile">
              <small>Trung bình diện tích μₓ</small>
              <b>{stats.mx.toFixed(1)} m²</b>
            </div>
            <div className="qm-stat-tile">
              <small>Trung bình số phòng μᵧ</small>
              <b>{stats.my.toFixed(2)}</b>
            </div>
            <div className={`qm-stat-tile ${stats.cov > 1 ? 'good' : stats.cov < -1 ? 'bad' : ''}`}>
              <small>Hiệp phương sai Cov</small>
              <b>{stats.cov >= 0 ? '+' : ''}{stats.cov.toFixed(1)}</b>
            </div>
          </div>

          {/* 2x2 Covariance Matrix */}
          <div className="qm-matrix-box">
            <div className="qm-matrix-top">
              <div>
                <b>Ma trận hiệp phương sai C (2×2)</b>
                <small>Đối xứng C[0,1] = C[1,0] · Đường chéo là phương sai</small>
              </div>
              <span className="qm-shape-pill">
                {stats.cov > 1 ? 'Đồng biến (+)' : stats.cov < -1 ? 'Nghịch biến (−)' : 'Gần độc lập (≈ 0)'}
              </span>
            </div>
            <table className="qm-matrix">
              <thead>
                <tr>
                  <th>C</th>
                  <th>Diện tích</th>
                  <th>Số phòng</th>
                </tr>
              </thead>
              <tbody>
                <tr className={phase === 'choice' ? 'is-row-on' : ''}>
                  <th>Diện tích</th>
                  <td className="is-one">{stats.vx.toFixed(1)}</td>
                  <td>{stats.cov.toFixed(1)}</td>
                </tr>
                <tr>
                  <th>Số phòng</th>
                  <td>{stats.cov.toFixed(1)}</td>
                  <td className="is-one">{stats.vy.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {phase === 'play' && doneCount === 3 && (
            <StepSolveCard
              tone="good"
              badge="✓ Đã kiểm chứng đủ 3 mẫu"
              title="Trực quan hóa 4 góc phần tư giải thích trọn vẹn dấu của Cov"
              summary="Khi phần lớn điểm rơi vào góc `(+)(+)` hoặc `(−)(−)`, `Cov > 0`. Khi rơi sang góc trái-trên / phải-dưới, `Cov < 0`. Khi đối xứng đều 4 góc, `Cov ≈ 0`."
            />
          )}

          {phase === 'choice' && clozeState === 'right' && (
            <StepSolveCard
              tone="good"
              badge="✓ Chốt tính chất ma trận C"
              title="Đường chéo là phương sai, ngoài đường chéo là hiệp phương sai"
              summary="Ma trận `C` đối xứng quanh đường chéo chính, chia cho `n − 1` và độ lớn của `Cov` phụ thuộc vào đơn vị đo (không bị bó trong `[-1, 1]`)."
            />
          )}
        </>
      )}

      {phase === 'debrief' && !completed && (
        <RecallMatch
          pairs={RECALL_PAIRS}
          matched={matchedTerms}
          onMatch={(id) => {
            const next = [...matchedTerms, id];
            setMatchedTerms(next);
          }}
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
          <h2>Trung bình, Trừ tâm &amp; Ma trận Hiệp phương sai</h2>
          <VerdictBox
            guess={guess}
            correctGuess={0}
            pickedText={guess !== null ? PREDICT_OPTIONS[guess] : undefined}
            truthText="Khi nhà càng rộng càng nhiều phòng, phần lớn điểm nằm ở góc (+)(+) và (−)(−) quanh trung bình, nên Cov mang dấu dương (+)."
          />
          <ul className="qm-takeaways">
            <li>
              <b>Trừ tâm (X − μ):</b> đưa mốc so sánh về giá trị trung bình của từng cột.
            </li>
            <li>
              <b>Đường chéo C[j, j]:</b> là phương sai mẫu của cột j (độ phân tán của riêng biến đó).
            </li>
            <li>
              <b>Ngoài đường chéo:</b> C là ma trận đối xứng; Cov đo chiều đồng biến và <b>không bị bó trong [-1, 1]</b>.
            </li>
          </ul>
          <div className="qm-formula-box">
            <small>Công thức hiệp phương sai mẫu</small>
            <strong>Cov(x, y) = Σ(xᵢ − μₓ)(yᵢ − μᵧ) / (n − 1)</strong>
          </div>
          <div className="qm-teach-box">
            <b>🤖 Ứng dụng vào Mini-LLM của bạn</b>
            <span>
              <RichText text="Cơ chế **Attention** trong Mini-LLM cũng đo xem 2 [[vector từ|llm_token]] có liên quan cùng chiều với nhau không bằng phép nhân từng cặp tọa độ tương tự như vậy." />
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
            <RichText text="Lấy từng điểm trừ đi **trung bình** để xem ai đang trên (`+`) hay dưới (`−`) mức trung bình. Hai cột cùng tăng thì tích `(+)×(+)` mang dấu dương!" />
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
          truthSummary="Khi nhà rộng hơn đi kèm nhiều phòng hơn, các điểm nằm ở góc `(+)(+)` và `(−)(−)` nên tích độ lệch mang **dấu dương (+)**."
          onSelect={setGuess}
        />
      )}

      {phase === 'play' && (
        <>
          <button
            type="button"
            className={`qm-feat-btn ${centered ? 'on' : ''}`}
            onClick={toggleCenter}
          >
            <span className="qm-feat-ic">⊕</span>
            <span>
              <b>Trừ tâm dữ liệu (X − μ)</b>
              <small>Chuyển trục số thành độ lệch quanh μ</small>
            </span>
            <strong className="qm-bit">{centered ? 'Đang bật' : 'Bấm bật'}</strong>
          </button>

          <div className="qm-slider-card">
            <div className="qm-slider-head">
              <span>Kéo số phòng nhà D (73 m²)</span>
              <output>{pts[3].y.toFixed(1)} phòng</output>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              step="0.5"
              value={pts[3].y}
              onChange={(e) => updateHouseD(+e.target.value)}
            />
          </div>

          <div className="qm-seg">
            <span className="qm-lane-h">Hoặc nạp nhanh mẫu dữ liệu:</span>
            <button type="button" onClick={() => applyPreset('pos')}>
              1. Nhà rộng nhiều phòng (Cov &gt; 0)
            </button>
            <button type="button" onClick={() => applyPreset('neg')}>
              2. Đảo chiều hoàn toàn (Cov &lt; 0)
            </button>
            <button type="button" onClick={() => applyPreset('zero')}>
              3. Độc lập đối xứng (Cov ≈ 0)
            </button>
          </div>
        </>
      )}

      {phase === 'choice' && (
        <>
          <div className="qm-teach-box">
            <b>Gợi ý từ bảng C bên trái</b>
            <span>
              • Ô trên đường chéo `C[j, j]` là tích độ lệch của một cột với chính nó `(x−μ)² / (n−1)`.
              <br />• Nhìn con số `Cov = +18.9` ở bảng trên: giá trị này có bị khóa nằm trong khoảng `[-1, 1]` như hệ số tương quan không?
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
          onNextBeat={() => setBeat((b) => b + 1)}
          onJumpPredict={() => setBeat(2)}
          onCheckGuess={() => setGuessChecked(true)}
          onEnterPlay={() => goPhase('play')}
          onReplay={() => {
            setBeat(0);
            setGuessChecked(false);
          }}
        />
      )}
      {phase === 'play' && doneCount >= 3 && (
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
          <button type="button" className="qm-btn primary" onClick={() => onSelectLesson('ml03')}>
            Bài tiếp: ML03 →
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
      lessonCode="ml02"
      lessonTitle="Trung bình & Hiệp phương sai"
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
              { ok: m1, label: 'Bật trừ tâm (X − μ)' },
              { ok: m2, label: 'Thử mẫu tạo hiệp phương sai âm (Cov < 0)' },
              { ok: m3, label: 'Thử mẫu hiệp phương sai gần 0' },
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
