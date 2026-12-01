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

const PREDICT_OPTIONS = [
  'Dừng ngay tại chỗ',
  'Bò chậm tới đáy',
  'Vọt lố qua đáy',
];

const CHOICE_CLOZE: ClozeSpec = {
  parts: [
    'Công thức cập nhật mỗi bước là `θ mới = θ cũ − ` ',
    { slot: 0 },
    ' `×` ',
    { slot: 1 },
    '. Khi viên bi dừng ngay đáy thì độ dốc bằng ',
    { slot: 2 },
    '.',
  ],
  bank: ['α (learning rate)', 'độ dốc gradient', 'nhãn y thật', '0', 'vô cực'],
  answers: ['α (learning rate)', 'độ dốc gradient', '0'],
};

const RECALL_PAIRS: RecallPair[] = [
  { id: 0, term: 'Gradient g', meaning: 'Chỉ hướng dốc lên của hàm mất mát tại điểm hiện tại' },
  { id: 1, term: 'Trừ đi α·g', meaning: 'Đi ngược hướng dốc lên để trượt xuống đáy thung lũng' },
  { id: 2, term: 'Learning rate α', meaning: 'Độ dài bước nhảy: quá nhỏ thì chậm, quá lớn dễ vọt lố' },
];

const loss = (t: number) => 0.5 * (t - 3) * (t - 3);
const grad = (t: number) => t - 3;

export default function ML05Story({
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

  const [alpha, setAlpha] = useState(0.45);
  const [trail, setTrail] = useState<number[]>([-1.0]);
  const [draggingBall, setDraggingBall] = useState(false);
  const valleyRef = useRef<SVGSVGElement | null>(null);
  const [sawDiverge, setSawDiverge] = useState(false);
  const [sawConverge, setSawConverge] = useState(false);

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

  const curTheta = trail[trail.length - 1];
  const curLoss = loss(curTheta);
  const curGrad = grad(curTheta);
  const nextPreview = Math.max(-4.8, Math.min(10.8, curTheta - alpha * curGrad));

  function goPhase(next: StoryPhase) {
    setPhase(next);
    setTalkOverride(null);
  }

  function stepOnce(steps = 1) {
    const nextTrail = [...trail];
    for (let k = 0; k < steps; k++) {
      const last = nextTrail[nextTrail.length - 1];
      const updated = Math.max(-4.8, Math.min(10.8, last - alpha * grad(last)));
      nextTrail.push(updated);
    }
    setTrail(nextTrail);
    const finalTheta = nextTrail[nextTrail.length - 1];

    if (alpha >= 2.0 && nextTrail.length >= 3) {
      setSawDiverge(true);
      setTalkOverride({
        who: 'linh',
        mood: 'worry',
        text: `Với \`α = ${alpha.toFixed(2)}\`, mỗi lần trừ đi \`α·g\` lại vọt lố qua đáy sang sườn cao hơn — gọi là **phân kỳ**!`,
      });
    } else if (Math.abs(finalTheta - 3) < 0.25) {
      setSawConverge(true);
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: `Chỉ sau ${nextTrail.length - 1} bước, viên bi đã hạ cánh gần sát đáy \`θ = 3.0\`, nơi độ dốc tiến về \`0\`!`,
      });
    } else if (alpha < 0.12 && nextTrail.length >= 4) {
      setTalkOverride({
        who: 'ban',
        mood: 'think',
        text: `\`α = ${alpha.toFixed(2)}\` an toàn nhưng nhích rất chậm. Thử đổi sang \`α = 0.45\` để hạ cánh nhanh hơn!`,
      });
    } else {
      setTalkOverride(null);
    }
  }

  function selectPresetAlpha(val: number) {
    setAlpha(val);
    setTrail([-1.0]);
    setTalkOverride({
      who: 'ban',
      mood: 'think',
      text:
        val >= 2.0
          ? `Đã chọn \`α = ${val.toFixed(2)}\` (rất lớn). Bấm **Đi 1 bước** hoặc **Chạy 5 bước** để xem bi vọt qua đáy!`
          : val < 0.12
            ? `Đã chọn \`α = ${val.toFixed(2)}\` (nhỏ). Bấm **Chạy 5 bước** để thấy bi bò từ từ.`
            : `Đã chọn \`α = ${val.toFixed(2)}\` (vừa đẹp). Bấm **Chạy 5 bước** để xem bi xuống thẳng đáy!`,
    });
  }

  function checkCloze() {
    const ok = CHOICE_CLOZE.answers.every((ans, i) => clozeVals[i] === ans);
    if (ok) {
      setClozeState('right');
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Đúng rồi! Đi ngược dấu đạo hàm (`− α·g`) sẽ trượt xuống đáy, nơi độ dốc bằng `0`.',
      });
    } else {
      setClozeState('wrong');
      setSlips((s) => s + 1);
      setClozeShake(true);
      window.setTimeout(() => setClozeShake(false), 300);
      setTalkOverride({
        who: 'linh',
        mood: 'worry',
        text: 'Quan sát công thức trên đồ thị: bước nhảy lấy tham số cũ trừ đi tích của 2 đại lượng nào?',
      });
    }
  }

  function resetAll() {
    setPhase('intro');
    setBeat(0);
    setGuess(null);
    setGuessChecked(false);
    setSlips(0);
    setAlpha(0.45);
    setTrail([-1.0]);
    setSawDiverge(false);
    setSawConverge(false);
    setClozeVals([null, null, null]);
    setClozeState('idle');
    setMatchedTerms([]);
    setCompleted(false);
    setTalkOverride(null);
  }

  const m1 = sawDiverge;
  const m2 = sawConverge;
  const doneCount = [m1, m2].filter(Boolean).length;
  const stars = slips === 0 ? 3 : slips <= 2 ? 2 : 1;

  // Expanded Valley coordinates: theta in [-5, 11], loss in [0, 34] so divergence stays cleanly inside SVG
  const W = 580;
  const H = 310;
  const sx = (t: number) => 52 + ((t + 5) / 16) * 476;
  const sy = (l: number) => 28 + (1 - Math.min(l, 34) / 34) * 222;

  const valleyPath = useMemo(() => {
    const pts: string[] = [];
    for (let t = -5; t <= 11.01; t += 0.2) {
      pts.push(`${pts.length ? 'L' : 'M'}${sx(t).toFixed(1)} ${sy(loss(t)).toFixed(1)}`);
    }
    return pts.join('');
  }, []);

  function dropBallFromPointer(clientX: number) {
    if (!valleyRef.current) return;
    const { x: px } = clientToSvg(valleyRef.current, clientX, 0, W, H);
    const rawTheta = -5 + ((px - 52) / 476) * 16;
    const snapped = Math.max(-4.6, Math.min(10.6, Math.round(rawTheta * 5) / 5));
    setTrail([snapped]);
    setTalkOverride(null);
  }

  const contextInfo = useMemo(() => {
    if (phase === 'intro') {
      return beat < 2
        ? { tag: 'CHUYỆN VỪA RỒI', text: 'Thay vì kéo thanh trượt thủ công, máy dò độ dốc để tự trượt xuống đáy thung lũng.' }
        : { tag: 'ĐOÁN TRƯỚC', text: 'Chọn đáp án rồi bấm Kiểm tra để xem chuyện gì xảy ra khi bước nhảy α quá lớn.' };
    }
    if (phase === 'play') {
      return { tag: 'VIỆC BÂY GIỜ', text: 'Chạy thử cả α = 2.10 (vọt lố) và α = 0.45 (hội tụ về θ = 3.0).' };
    }
    if (phase === 'choice') {
      return { tag: 'ĐẾN LƯỢT QUYẾT', text: 'Kéo thả thẻ từ để hoàn thiện quy tắc cập nhật Gradient Descent.' };
    }
    return { tag: 'VỪA XONG', text: completed ? 'Đã xong bài ML05 · Gradient Descent.' : 'Ghép 3 khái niệm vừa học.' };
  }, [phase, beat, completed]);

  const dialogue = useMemo((): { who: 'linh' | 'ban'; mood: Mood; text: string } => {
    if (talkOverride) return talkOverride;
    if (phase === 'intro') {
      if (beat === 0) {
        return {
          who: 'linh',
          mood: 'think',
          text: 'Ở bài trước ta biết đáy hàm mất mát nằm ở đáy chữ U. Nhưng không kéo tay từng tham số, máy tự tìm đáy kiểu gì?',
        };
      }
      if (beat === 1) {
        return {
          who: 'ban',
          mood: 'happy',
          text: 'Máy đo **độ dốc (gradient)** tại chỗ đang đứng rồi **bước ngược chiều dốc lên** một đoạn tỷ lệ với `α` (learning rate).',
        };
      }
      return {
        who: 'linh',
        mood: 'think',
        text: 'Đoán trước: nếu chọn bước nhảy **Learning Rate `α` quá lớn**, viên bi trên thung lũng sẽ ra sao?',
      };
    }
    if (phase === 'play') {
      return {
        who: 'linh',
        mood: 'think',
        text: 'Thử chọn `α = 2.10` rồi bấm **Chạy 5 bước** để thấy phân kỳ, sau đó chọn `α = 0.45` để đưa bi về đáy!',
      };
    }
    if (phase === 'choice') {
      return {
        who: 'linh',
        mood: 'think',
        text: 'Kéo thả thẻ từ để hoàn chỉnh công thức cập nhật tham số của Gradient Descent.',
      };
    }
    return completed
      ? { who: 'linh', mood: 'wow', text: 'Chuẩn rồi! Giờ bạn đã làm chủ độ dốc gradient và tốc độ học α.' }
      : { who: 'linh', mood: 'think', text: 'Ghép 3 cặp khái niệm bên trái trước khi hoàn thành bài nhé.' };
  }, [talkOverride, phase, beat, completed]);

  const ballLabelX = Math.max(85, Math.min(W - 85, sx(curTheta)));
  const ballLabelY = Math.max(22, sy(curLoss) - 18);

  const stageNode = (
    <>
      {(phase === 'intro' || phase === 'play' || phase === 'choice') && (
        <>
          <div className="qm-stage-top">
            <b>Thung lũng mất mát E(θ) · Đáy tại θ = 3.0</b>
            <span className="qm-shape-pill">
              Bước {trail.length - 1} · α = {alpha.toFixed(2)}
            </span>
          </div>

          {phase === 'play' && (
            <span className="qm-drag-hint">✋ Bấm hoặc kéo viên bi dọc theo thung lũng để đặt điểm xuất phát θ₀</span>
          )}

          <svg
            ref={valleyRef}
            className={`qm-chart-svg ${phase === 'play' ? 'is-interactive' : ''}`}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Thung lũng Gradient Descent"
            onPointerDown={
              phase === 'play'
                ? (e) => {
                    e.preventDefault();
                    try {
                      e.currentTarget.setPointerCapture(e.pointerId);
                    } catch {
                      /* ignore */
                    }
                    setDraggingBall(true);
                    dropBallFromPointer(e.clientX);
                  }
                : undefined
            }
            onPointerMove={(e) => {
              if (draggingBall && phase === 'play') {
                dropBallFromPointer(e.clientX);
              }
            }}
            onPointerUp={() => setDraggingBall(false)}
            onPointerCancel={() => setDraggingBall(false)}
          >
            <defs>
              <clipPath id="ml05-valley-clip">
                <rect x="44" y="14" width="492" height="242" />
              </clipPath>
            </defs>

            {/* Axes */}
            <line x1="52" y1="250" x2="528" y2="250" stroke="var(--ink-3)" strokeWidth="2" />
            {[-4, 0, 3, 6, 10].map((t) => (
              <g key={t}>
                <line x1={sx(t)} y1="28" x2={sx(t)} y2="250" stroke="var(--line)" strokeDasharray="4 4" />
                <text x={sx(t)} y="272" textAnchor="middle" className="qm-tick-label">
                  {t}
                </text>
              </g>
            ))}
            <text x={sx(3)} y="298" textAnchor="middle" className="qm-axis-label">
              Tham số θ (đáy tối ưu = 3)
            </text>

            <g clipPath="url(#ml05-valley-clip)">
              {/* Valley curve */}
              <path d={valleyPath} fill="none" stroke="var(--brand)" strokeWidth="4" strokeLinecap="round" />

              {/* Optimal bottom marker */}
              <circle cx={sx(3)} cy={sy(0)} r="5" fill="var(--ok)" />

              {/* Step jump trail */}
              {trail.slice(0, -1).map((t, i) => {
                const nxt = trail[i + 1];
                return (
                  <g key={i}>
                    <line
                      x1={sx(t)}
                      y1={sy(loss(t))}
                      x2={sx(nxt)}
                      y2={sy(loss(nxt))}
                      stroke="var(--accent)"
                      strokeWidth="2.8"
                      strokeDasharray="6 4"
                    />
                    <circle cx={sx(t)} cy={sy(loss(t))} r="5" fill="var(--ink-3)" />
                  </g>
                );
              })}

              {/* Tangent slope bar at current ball */}
              <line
                x1={sx(curTheta - 0.9)}
                y1={sy(curLoss - curGrad * 0.9)}
                x2={sx(curTheta + 0.9)}
                y2={sy(curLoss + curGrad * 0.9)}
                stroke="var(--purple)"
                strokeWidth="3"
                opacity="0.85"
              />
            </g>

            {/* Current rolling ball */}
            <circle
              cx={sx(curTheta)}
              cy={sy(curLoss)}
              r="11.5"
              fill={Math.abs(curTheta - 3) < 0.25 ? 'var(--ok)' : alpha >= 2.0 ? 'var(--bad)' : 'var(--accent)'}
              stroke="var(--surface)"
              strokeWidth="3"
            />
            <text x={ballLabelX} y={ballLabelY} textAnchor="middle" className="qm-pt-label">
              θ = {curTheta.toFixed(2)}
            </text>
          </svg>

          <div className="qm-slice-readout">
            Bước kế tiếp: <code>θ_mới</code> = <b>{curTheta.toFixed(2)}</b> − <b>{alpha.toFixed(2)}</b> × (
            <b>{curGrad.toFixed(2)}</b>) = <code>{nextPreview.toFixed(2)}</code>
          </div>

          <div className="qm-stat-row">
            <div className="qm-stat-tile">
              <small>Vị trí θ hiện tại</small>
              <b>{curTheta.toFixed(2)}</b>
            </div>
            <div className="qm-stat-tile">
              <small>Độ dốc (gradient)</small>
              <b>{curGrad.toFixed(2)}</b>
            </div>
            <div className={`qm-stat-tile ${curLoss < 0.05 ? 'good' : curLoss > 12 ? 'bad' : ''}`}>
              <small>Mất mát E(θ)</small>
              <b>{curLoss.toFixed(2)}</b>
            </div>
          </div>

          {phase === 'play' && doneCount === 2 && (
            <StepSolveCard
              tone="good"
              badge="✓ Thấy đủ 2 chế độ"
              title="So sánh xong hội tụ đẹp vs phân kỳ vọt lố"
              summary="Khi `α = 2.10`, bước nhảy vượt quá bên kia thung lũng nên mất mát tăng vọt. Khi `α = 0.45`, bi tiến thẳng về đáy `θ = 3.0`."
            />
          )}

          {phase === 'choice' && clozeState === 'right' && (
            <StepSolveCard
              tone="good"
              badge="✓ Đã chốt công thức"
              title="Tại đáy chữ U, độ dốc = 0 nên bi tự dừng"
              summary="Không cần biết trước vị trí đáy — chỉ cần đi ngược dấu gradient từng bước, đến nơi bằng phẳng thì `α × 0 = 0` và thuật toán tự dừng."
              visual={
                <div className="qm-vis-steps">
                  <span className="qm-vis-pill accent">Dốc dương (+) → lùi trái</span>
                  <span>|</span>
                  <span className="qm-vis-pill accent">Dốc âm (−) → tiến phải</span>
                  <span>|</span>
                  <span className="qm-vis-pill ok">Đáy: dốc = 0 → Dừng</span>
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
          <h2>Gradient Descent &amp; Learning Rate</h2>
          <VerdictBox
            guess={guess}
            correctGuess={2}
            pickedText={guess !== null ? PREDICT_OPTIONS[guess] : undefined}
            truthText="Khi α quá lớn, mỗi bước nhảy vọt qua đáy sang sườn đối diện cao hơn, khiến mất mát tăng vọt (phân kỳ)."
          />
          <ul className="qm-takeaways">
            <li>
              <b>Hướng đi:</b> luôn trừ đi gradient (đi ngược chiều dốc lên) để giảm hàm mất mát.
            </li>
            <li>
              <b>Learning rate α:</b> quá nhỏ thì hội tụ rất chậm; quá lớn thì vọt lố và phân kỳ.
            </li>
            <li>
              <b>Điểm dừng lý tưởng:</b> khi độ dốc tiến về 0 ở đáy thung lũng lồi.
            </li>
          </ul>
          <div className="qm-formula-box">
            <small>Quy tắc cập nhật Gradient Descent</small>
            <strong>θ mới = θ cũ − α · gradient</strong>
          </div>
          <div className="qm-teach-box">
            <b>🤖 Ứng dụng vào Mini-LLM của bạn</b>
            <span>
              <RichText text="Trái tim huấn luyện mọi **Mini-LLM** (SGD hay AdamW) đều chính là [[Gradient Descent|gd]]: lặp đi lặp lại bước chỉnh trọng số để tụt xuống đáy hàm Loss." />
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
            <RichText text="Đứng bịt mắt trên sườn parabol: thấy dốc nghiêng bên phải (`+`) thì bước sang **trái** (`−`), và chọn độ dài bước `α` vừa phải để khỏi nhảy vọt sang bờ kia!" />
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
          correctIndex={2}
          truthSummary="Bước nhảy quá dài đẩy viên bi **vọt lố qua đáy** sang sườn bên kia cao hơn, khiến sai số ngày càng phình to (phân kỳ)."
          onSelect={setGuess}
        />
      )}

      {phase === 'play' && (
        <div className="qm-seg" role="radiogroup" aria-label="Chọn Learning Rate alpha">
          <span className="qm-lane-h">Chọn tốc độ học α (bấm để đặt lại từ θ = −1):</span>
          {[
            { v: 0.08, label: '1. α = 0.08 (Rất nhỏ · bò chậm)' },
            { v: 0.45, label: '2. α = 0.45 (Vừa đẹp · xuống nhanh)' },
            { v: 2.1, label: '3. α = 2.10 (Quá lớn · vọt lố)' },
          ].map((opt) => (
            <button
              key={opt.v}
              type="button"
              role="radio"
              aria-checked={Math.abs(alpha - opt.v) < 0.01}
              onClick={() => selectPresetAlpha(opt.v)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {phase === 'choice' && (
        <>
          <div className="qm-teach-box">
            <b>Gợi ý từ chuyển động viên bi</b>
            <span>
              • Công thức ngay dưới biểu đồ cho biết: bước nhảy bằng kích thước bước nhân với độ dốc tại chỗ.
              <br />• Nhìn thanh tiếp tuyến màu tím khi bi nằm đúng đáy nằm ngang — lúc đó độ dốc là bao nhiêu?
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
          <button type="button" className="qm-btn primary" onClick={() => stepOnce(1)}>
            ▶ Đi 1 bước
          </button>
          <button type="button" className="qm-btn" onClick={() => stepOnce(5)}>
            ▶▶ Chạy 5 bước
          </button>
          <button type="button" className="qm-btn ghost" onClick={() => setTrail([-1.0])}>
            ↺ Đặt lại
          </button>
          {doneCount === 2 && (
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
          <button type="button" className="qm-btn primary" onClick={() => onSelectLesson('ml06')}>
            Bài tiếp: ML06 →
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
      lessonCode="ml05"
      lessonTitle="Gradient Descent & Learning Rate"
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
              { ok: m1, label: 'Thử α = 2.10 để quan sát viên bi vọt lố' },
              { ok: m2, label: 'Dùng α = 0.45 đưa θ về sát đáy (gần 3.0)' },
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
