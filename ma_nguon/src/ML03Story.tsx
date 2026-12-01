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

type LabTab = 0 | 1 | 2 | 3;
type ScaleMode = 'minmax' | 'zscore';

const PREDICT_OPTIONS = [
  'Đưa về cùng thang đo',
  'Xóa cột có số nhỏ',
  'Tăng số lượng mẫu',
];

const CHOICE_CLOZE: ClozeSpec = {
  parts: [
    'Để tránh rò rỉ dữ liệu, ta phải: (1) ',
    { slot: 0 },
    ' thành Train và Test, (2) chỉ tính min/max/mean từ ',
    { slot: 1 },
    ', rồi (3) dùng bộ số đó biến đổi cho ',
    { slot: 2 },
    '.',
  ],
  bank: ['Chia tách trước', 'Gộp chung lại', 'Tập Train', 'Tập Test', 'Cả Train và Test'],
  answers: ['Chia tách trước', 'Tập Train', 'Cả Train và Test'],
};

const RECALL_PAIRS: RecallPair[] = [
  { id: 0, term: 'Chuẩn hóa [0, 1]', meaning: 'Đưa các cột lệch cỡ về cùng thang đo cho công bằng' },
  { id: 1, term: 'Data Leakage', meaning: 'Để thông tin của tập Test lọt vào bước chuẩn bị Train' },
  { id: 2, term: 'Quy tắc 3 bước', meaning: 'Chia trước → Fit chỉ từ Train → Transform cả hai' },
];

export default function ML03Story({
  back,
  onSelectLesson,
}: {
  back: () => void;
  onSelectLesson: (code: LessonCode) => void;
}) {
  const [phase, setPhase] = useState<StoryPhase>('intro');
  const [slips, setSlips] = useState(0);
  const [beat, setBeat] = useState(0); // 0: raw unfair, 1: normalized fair, 2: predict normalization
  const [guess, setGuess] = useState<number | null>(null);
  const [guessChecked, setGuessChecked] = useState(false);

  const [tab, setTab] = useState<LabTab>(0);

  // Tab 0: 2-House Fair Score Comparison
  const [h1, setH1] = useState({ area: 80, rooms: 1 });
  const [h2, setH2] = useState({ area: 70, rooms: 5 });
  const [normOn, setNormOn] = useState(false);
  const [triedCompare, setTriedCompare] = useState(false);

  // Tab 1: Ruler (Min-Max vs Z-score + Outlier + 3-step Brilliant Morph)
  const [scaleMode, setScaleMode] = useState<ScaleMode>('minmax');
  const [hasOutlier, setHasOutlier] = useState(false);
  const [morphStep, setMorphStep] = useState<0 | 1 | 2>(2);
  const [probeX, setProbeX] = useState(60);
  const [dragProbe, setDragProbe] = useState(false);
  const rulerRef = useRef<SVGSVGElement | null>(null);
  const [triedRuler, setTriedRuler] = useState(false);

  // Tab 2: Explicitly teach Train vs Test Split first!
  const [splitDone, setSplitDone] = useState(false);

  // Tab 3: Experiment Data Leakage + 3-Step Workflow
  const [leakMode, setLeakMode] = useState<'none' | 'leaked' | 'clean'>('none');
  const [sawLeak, setSawLeak] = useState(false);
  const [wfStep, setWfStep] = useState(0);
  const [wfError, setWfError] = useState<string | null>(null);

  // Phase 3 Cloze
  const [clozeVals, setClozeVals] = useState<(string | null)[]>([null, null, null]);
  const [clozeState, setClozeState] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [clozeShake, setClozeShake] = useState(false);

  // Phase 4
  const [matchedTerms, setMatchedTerms] = useState<number[]>([]);
  const [completed, setCompleted] = useState(false);
  const [talkOverride, setTalkOverride] = useState<{
    who: 'linh' | 'ban';
    mood: Mood;
    text: string;
  } | null>(null);

  const isNormView = phase === 'intro' ? beat >= 1 : normOn;

  const normArea = (a: number) => (a - 20) / 80;
  const normRoom = (r: number) => (r - 1) / 4;

  const h1Score = isNormView ? normArea(h1.area) + normRoom(h1.rooms) : h1.area + h1.rooms;
  const h2Score = isNormView ? normArea(h2.area) + normRoom(h2.rooms) : h2.area + h2.rooms;
  const h1Wins = h1Score > h2Score + 1e-9;
  const h2Wins = h2Score > h1Score + 1e-9;

  // Tab 1 ruler numbers
  const trainPts = hasOutlier ? [20, 40, 60, 80, 400] : [20, 40, 60, 80, 100];
  const minT = 20;
  const maxT = hasOutlier ? 400 : 100;
  const meanT = hasOutlier ? 120 : 60;
  const stdT = hasOutlier ? 141.4 : 28.3;
  const calcScaled = (x: number) => {
    if (scaleMode === 'zscore') return (x - meanT) / stdT;
    if (morphStep === 0) return x;
    if (morphStep === 1) return x - minT;
    return (x - minT) / (maxT - minT);
  };

  // Tab 3 Leakage math
  const isLeaked = leakMode === 'leaked';
  const examTrainMax = isLeaked ? 140 : 100;
  const scaleExam = (x: number) => (x - 20) / (examTrainMax - 20);

  const m1 = triedCompare;
  const m2 = triedRuler;
  const m3 = splitDone;
  const m4 = sawLeak && wfStep === 3;
  const doneCount = [m1, m2, m3, m4].filter(Boolean).length;
  const stars = slips === 0 ? 3 : slips <= 2 ? 2 : 1;

  function goPhase(next: StoryPhase) {
    setPhase(next);
    setTalkOverride(null);
    if (next === 'intro' && beat > 2) setBeat(0);
  }

  function toggleNorm(next: boolean) {
    setNormOn(next);
    setTriedCompare(true);
    setTalkOverride(
      next
        ? {
            who: 'ban',
            mood: 'wow',
            text: 'Cả 2 thanh giờ nằm trên cùng thang **`0 → 1`**! Số phòng (`5 phòng → 1.00`) không còn bị Diện tích (`70 m² → 0.63`) đè bẹp nữa.',
          }
        : {
            who: 'linh',
            mood: 'worry',
            text: 'Chưa chuẩn hóa thì thanh Diện tích (`20..100`) dài gấp 20 lần thanh Số phòng (`1..5`) nên Diện tích **nuốt chửng** Số phòng!',
          },
    );
  }

  function doSplitTest() {
    setSplitDone(true);
    setTalkOverride({
      who: 'linh',
      mood: 'happy',
      text: 'Chuẩn rồi! Giờ **4 căn `[20, 60, 80, 100]`** nằm ở **Tập Train** để học; căn mới **`140 m²`** được khóa riêng trong **Tập Test 🔒** để chấm thi cuối cùng.',
    });
  }

  function triggerLeakExperiment(mode: 'leaked' | 'clean') {
    setLeakMode(mode);
    if (mode === 'leaked') {
      setSawLeak(true);
      setTalkOverride({
        who: 'linh',
        mood: 'worry',
        text: 'Nhìn kìa! Khi gộp căn Test `140 m²` vào đo `max`, thước đo bị kéo thành `140` làm căn **`100 m²` của Train tụt từ `1.00` xuống `0.67`** — đó chính là **Data Leakage**!',
      });
    } else {
      setWfStep(1);
      setWfError(null);
      setTalkOverride({
        who: 'ban',
        mood: 'happy',
        text: 'Giờ Test được giữ kín! Bấm tiếp **Bước 2** rồi **Bước 3** bên dưới để chạy trọn Quy tắc 3 bước chuẩn.',
      });
    }
  }

  function handleWfClick(stepNum: 1 | 2 | 3) {
    if (stepNum === wfStep + 1) {
      if (stepNum >= 1) setLeakMode('clean');
      setWfStep(stepNum);
      setWfError(null);
      if (stepNum === 1) {
        setTalkOverride({
          who: 'linh',
          mood: 'happy',
          text: 'Xong Bước 1! Đã tách **Tập Train** và khóa kín **Tập Test 🔒**.',
        });
      } else if (stepNum === 2) {
        setTalkOverride({
          who: 'linh',
          mood: 'happy',
          text: 'Xong Bước 2! Chỉ đo trên **Train** nên thước có `min = 20, max = 100`.',
        });
      } else {
        setTalkOverride({
          who: 'linh',
          mood: 'wow',
          text: 'Hoàn tất 3 bước! Dùng nguyên `min=20, max=100` đó để đổi cả Train và Test (`140 → 1.50`), **không hề rò rỉ đề thi**!',
        });
      }
    } else if (stepNum > wfStep + 1) {
      setSlips((s) => s + 1);
      setWfError(
        wfStep === 0
          ? '⚠ Phải làm Bước 1 (Chia tách Train / Test) trước khi đo min/max!'
          : '⚠ Phải đo min/max ở Bước 2 xong mới được biến đổi ở Bước 3!',
      );
      setTalkOverride({
        who: 'linh',
        mood: 'worry',
        text: 'Sai thứ tự rồi! Bắt buộc đi tuần tự **1 → 2 → 3**.',
      });
    }
  }

  function checkCloze() {
    const ok = CHOICE_CLOZE.answers.every((ans, i) => clozeVals[i] === ans);
    if (ok) {
      setClozeState('right');
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Chính xác! Tách trước → fit chỉ trên Train → transform cả hai là quy tắc sống còn của mọi pipeline ML.',
      });
    } else {
      setClozeState('wrong');
      setSlips((s) => s + 1);
      setClozeShake(true);
      window.setTimeout(() => setClozeShake(false), 300);
      setTalkOverride({
        who: 'linh',
        mood: 'worry',
        text: 'Nhớ lại Bước 4/4 bạn vừa chạy: làm gì trước tiên với tập dữ liệu gốc, rồi chỉ đo tham số từ đâu?',
      });
    }
  }

  function resetAll() {
    setPhase('intro');
    setBeat(0);
    setGuess(null);
    setGuessChecked(false);
    setSlips(0);
    setTab(0);
    setH1({ area: 80, rooms: 1 });
    setH2({ area: 70, rooms: 5 });
    setNormOn(false);
    setTriedCompare(false);
    setScaleMode('minmax');
    setHasOutlier(false);
    setProbeX(60);
    setTriedRuler(false);
    setSplitDone(false);
    setLeakMode('none');
    setSawLeak(false);
    setWfStep(0);
    setWfError(null);
    setClozeVals([null, null, null]);
    setClozeState('idle');
    setMatchedTerms([]);
    setCompleted(false);
    setTalkOverride(null);
  }

  // Spacious SVG ruler geometry (600 x 265)
  const RW = 600;
  const RH = 265;
  const rxRaw = (v: number) => 60 + ((v - 20) / (maxT - 20)) * 480;
  const rxScaled = (s: number) => {
    const [lo, hi] =
      scaleMode === 'zscore'
        ? [-1.8, 2.2]
        : morphStep === 0
          ? [minT, maxT]
          : morphStep === 1
            ? [0, maxT - minT]
            : [0, 1];
    const cl = Math.max(lo, Math.min(hi, s));
    return 60 + ((cl - lo) / (hi - lo)) * 480;
  };
  const probeRawX = rxRaw(probeX);
  const probeScaledVal = calcScaled(probeX);
  const probeScaledX = rxScaled(probeScaledVal);
  const clampedReadoutX = Math.max(108, Math.min(RW - 108, probeScaledX));

  function dragFromPointer(clientX: number) {
    if (!rulerRef.current) return;
    const { x: px } = clientToSvg(rulerRef.current, clientX, 0, RW, RH);
    const raw = 20 + ((px - 60) / 480) * (maxT - 20);
    const step = hasOutlier ? 10 : 5;
    const clamped = Math.max(20, Math.min(maxT, Math.round(raw / step) * step));
    setProbeX(clamped);
    setTriedRuler(true);
  }

  const contextInfo = useMemo(() => {
    if (phase === 'intro') {
      if (beat === 0) return { tag: 'CHUYỆN VỪA RỒI', text: 'Khi chưa chuẩn hóa, Diện tích (20..100) đè bẹp Số phòng (1..5).' };
      if (beat === 1) return { tag: 'SAU CHUẨN HÓA', text: 'Co cả hai về cùng thang 0 → 1 để hai tiêu chí đóng góp công bằng.' };
      return { tag: 'KIỂM TRA Ý VỪA HỌC', text: 'Trả lời câu hỏi về vai trò của chuẩn hóa [0, 1] trước khi vào bài thực hành 4 bước.' };
    }
    if (phase === 'play') {
      if (tab === 0) return { tag: 'BƯỚC 1/4 · THANG ĐO CÔNG BẰNG', text: 'Chỉnh +/- và gạt Chuẩn hóa để thấy tỷ lệ đóng góp thay đổi.' };
      if (tab === 1) return { tag: 'BƯỚC 2/4 · MIN–MAX & NGOẠI LAI', text: 'Kéo chấm x và bật biệt thự 400 m² để thấy khi nào Min–Max bị nén và Z-score cứu nguy.' };
      if (tab === 2) return { tag: 'BƯỚC 3/4 · LÀM QUEN TRAIN & TEST', text: 'Tách dữ liệu thành Tập học (Train) và Tập đề thi giấu kín (Test 🔒).' };
      return { tag: 'BƯỚC 4/4 · THÍ NGHIỆM DATA LEAKAGE', text: 'Thử "Gộp Test vào đo min/max" để tự chứng kiến lỗi, rồi chạy Quy tắc 3 bước chuẩn.' };
    }
    if (phase === 'choice') return { tag: 'ĐẾN LƯỢT QUYẾT', text: 'Ghép lại Quy tắc 3 bước bạn vừa thực hành ở Bước 4/4.' };
    return { tag: 'VỪA XONG', text: completed ? 'Đã hoàn thành ML03 · Chuẩn hóa & Data Leakage.' : 'Ghép 3 khái niệm vừa học.' };
  }, [phase, beat, tab, completed]);

  const dialogue = useMemo((): { who: 'linh' | 'ban'; mood: Mood; text: string } => {
    if (talkOverride) return talkOverride;
    if (phase === 'intro') {
      if (beat === 0) {
        return {
          who: 'linh',
          mood: 'worry',
          text: 'Nhìn 2 căn nhà bên trái: **Nhà 2 rộng rãi tới 5 phòng** hẳn phải hơn **Nhà 1 chỉ 1 phòng**. Vậy mà cộng thô `80 + 1 = 81` lại thắng `70 + 5 = 75`!',
        };
      }
      if (beat === 1) {
        return {
          who: 'ban',
          mood: 'happy',
          text: 'Vì Diện tích chạy tới `100` còn Số phòng chỉ chạy `1..5`! Chỉ cần **Chuẩn hóa** cả hai về cùng thang **`0 → 1`** thì Nhà 2 thắng ngay (`1.63 > 0.75`)!',
        };
      }
      return {
        who: 'linh',
        mood: 'think',
        text: 'Chốt lại ý vừa thấy: khi đưa các đặc trưng khác đơn vị về `[0, 1]`, việc **chuẩn hóa** giúp làm gì?',
      };
    }
    if (phase === 'play') {
      if (tab === 0) {
        return {
          who: 'linh',
          mood: 'think',
          text: 'Bấm **`+ / −`** đổi số liệu và gạt nút **🟢 Bật chuẩn hóa [0, 1]** để kiểm chứng sự công bằng giữa 2 thanh màu.',
        };
      }
      if (tab === 1) {
        return {
          who: 'ban',
          mood: 'think',
          text: 'Kéo chấm **`x`**, bật thử **biệt thự 400 m²** xem Min–Max nén các nhà khác ra sao, rồi đổi sang **Z-score**!',
        };
      }
      if (tab === 2) {
        return {
          who: 'linh',
          mood: 'think',
          text: 'Giờ sang phần quan trọng thứ hai: trước khi chuẩn hóa cả bảng dữ liệu, ta phải **tách riêng dữ liệu ôn tập (Train) và đề thi thật (Test)**! Bấm nút tách bên dưới nhé.',
        };
      }
      return {
        who: 'linh',
        mood: 'think',
        text: 'Hãy thử bấm **❌ Gộp cả Test (140 m²) vào đo min/max** trước để tự thấy dữ liệu Train bị biến dạng ra sao, rồi làm đúng 3 bước!',
      };
    }
    if (phase === 'choice') {
      return {
        who: 'linh',
        mood: 'think',
        text: 'Sau thí nghiệm ở Bước 4/4, hãy kéo 3 thẻ từ để chốt **Quy tắc 3 bước** chống Data Leakage!',
      };
    }
    return completed
      ? { who: 'linh', mood: 'wow', text: 'Quá chuẩn! Giờ bạn hiểu rõ từ gốc: chuẩn hóa thang đo, bẫy ngoại lai lẫn cách giấu kín Test để tránh Data Leakage.' }
      : { who: 'linh', mood: 'think', text: 'Ghép 3 khái niệm bên trái trước khi chốt bài nhé.' };
  }, [talkOverride, phase, beat, tab, completed]);

  // Tab 0 Visual
  const houseCompareVisual = (
    <>
      <div className="qm-stage-top">
        <b>
          {isNormView
            ? '🟢 Đã chuẩn hóa: Hai thanh cùng thang 0 → 1 (Công bằng!)'
            : '🔴 Chưa chuẩn hóa: Diện tích (20..100) đè bẹp Số phòng (1..5)!'}
        </b>
        <span className="qm-shape-pill">{isNormView ? 'Thang [0, 1]' : 'Cộng thô'}</span>
      </div>

      <div className="qm-compare-cards">
        {[
          { key: 'h1', title: '🏠 Nhà 1', sub: `${h1.rooms} phòng`, data: h1, set: setH1, score: h1Score, win: h1Wins },
          { key: 'h2', title: '🏡 Nhà 2', sub: `${h2.rooms} phòng`, data: h2, set: setH2, score: h2Score, win: h2Wins },
        ].map((card) => {
          const aVal = isNormView ? normArea(card.data.area) : card.data.area;
          const rVal = isNormView ? normRoom(card.data.rooms) : card.data.rooms;
          const areaWidth = isNormView ? aVal * 100 : card.data.area;
          const roomWidth = isNormView ? rVal * 100 : card.data.rooms;
          const totalSafe = Math.max(0.01, aVal + rVal);
          const shareArea = (aVal / totalSafe) * 100;
          const shareRoom = (rVal / totalSafe) * 100;
          const otherRooms = card.key === 'h1' ? h2.rooms : h1.rooms;
          const falseWin = !isNormView && card.win && card.data.rooms < otherRooms;
          const cardCls = !card.win ? '' : falseWin ? 'is-false-win' : 'is-winner';

          return (
            <div key={card.key} className={`qm-house-card ${cardCls}`}>
              <div className="qm-house-head">
                <b>
                  {card.title} <small style={{ fontWeight: 500, color: 'var(--ink-2)' }}>({card.sub})</small>
                </b>
                {card.win && <span className="qm-house-badge">{falseWin ? 'Thắng ảo ❌' : 'Thắng 🏆'}</span>}
              </div>

              <div className="qm-bar-group">
                <div className="qm-bar-meta">
                  <span>Diện tích ({card.data.area} m²)</span>
                  <code>{isNormView ? aVal.toFixed(2) : card.data.area}</code>
                </div>
                <div className="qm-bar-track">
                  <div className="qm-bar-fill area" style={{ width: `${Math.max(4, Math.min(100, areaWidth))}%` }} />
                </div>
                {phase === 'play' && (
                  <div className="qm-mini-nudge">
                    <button
                      type="button"
                      aria-label={`Giảm diện tích ${card.title}`}
                      onClick={() => {
                        setTriedCompare(true);
                        card.set({ ...card.data, area: Math.max(20, card.data.area - 10) });
                      }}
                    >
                      −
                    </button>
                    <button
                      type="button"
                      aria-label={`Tăng diện tích ${card.title}`}
                      onClick={() => {
                        setTriedCompare(true);
                        card.set({ ...card.data, area: Math.min(100, card.data.area + 10) });
                      }}
                    >
                      +
                    </button>
                  </div>
                )}
              </div>

              <div className="qm-bar-group">
                <div className="qm-bar-meta">
                  <span>Số phòng ({card.data.rooms} phòng)</span>
                  <code>{isNormView ? rVal.toFixed(2) : card.data.rooms}</code>
                </div>
                <div className="qm-bar-track">
                  <div className="qm-bar-fill room" style={{ width: `${Math.max(2, Math.min(100, roomWidth))}%` }} />
                </div>
                {phase === 'play' && (
                  <div className="qm-mini-nudge">
                    <button
                      type="button"
                      aria-label={`Giảm số phòng ${card.title}`}
                      onClick={() => {
                        setTriedCompare(true);
                        card.set({ ...card.data, rooms: Math.max(1, card.data.rooms - 1) });
                      }}
                    >
                      −
                    </button>
                    <button
                      type="button"
                      aria-label={`Tăng số phòng ${card.title}`}
                      onClick={() => {
                        setTriedCompare(true);
                        card.set({ ...card.data, rooms: Math.min(5, card.data.rooms + 1) });
                      }}
                    >
                      +
                    </button>
                  </div>
                )}
              </div>

              <div className="qm-bar-group">
                <div className="qm-bar-meta" style={{ fontSize: 13, color: 'var(--ink-2)' }}>
                  <span>Tỷ lệ đóng góp vào tổng điểm</span>
                  <code>{Math.round(shareArea)}% / {Math.round(shareRoom)}%</code>
                </div>
                <div className="qm-house-stack" aria-hidden="true">
                  <span className="seg-area" style={{ width: `${shareArea}%` }} />
                  <span className="seg-room" style={{ width: `${shareRoom}%` }} />
                </div>
              </div>

              <div className="qm-house-total">
                <span>Tổng điểm ({isNormView ? aVal.toFixed(2) : aVal} + {isNormView ? rVal.toFixed(2) : rVal}):</span>
                <b>{isNormView ? card.score.toFixed(2) : card.score}</b>
              </div>
            </div>
          );
        })}
      </div>

      {phase === 'play' && triedCompare && (
        <StepSolveCard
          tone={isNormView ? 'good' : 'warn'}
          badge={isNormView ? '✓ Xong Bước 1/4' : '⚠ Thấy sự lệch pha'}
          title={
            isNormView
              ? 'Chuẩn hóa [0, 1] cân bằng quyền lực giữa các đặc trưng'
              : 'Đơn vị lớn (m²) đang lấn át đơn vị nhỏ (số phòng)'
          }
          summary={
            isNormView
              ? `Cả hai đặc trưng đều nằm trong [0, 1]. Nhà 1: **${h1Score.toFixed(2)}** vs Nhà 2: **${h2Score.toFixed(2)}**. Bấm sang Bước 2/4 để xem công thức co giãn!`
              : 'Thử gạt công tắc sang **🟢 Đã chuẩn hóa [0, 1]** để thấy hai thanh đóng góp cân bằng lại.'
          }
        />
      )}
    </>
  );

  // Tab 1 Visual: Clean Ruler
  const rawTicks = hasOutlier ? [20, 80, 400] : [20, 40, 60, 80, 100];
  const scaledTicks =
    scaleMode === 'zscore'
      ? [-1.5, -0.5, 0, 1, 2]
      : morphStep === 0
        ? hasOutlier
          ? [20, 200, 400]
          : [20, 40, 60, 80, 100]
        : morphStep === 1
          ? hasOutlier
            ? [0, 190, 380]
            : [0, 20, 40, 60, 80]
          : [0, 0.25, 0.5, 0.75, 1];

  const rulerVisual = (
    <>
      <div className="qm-stage-top">
        <b>
          {scaleMode === 'minmax'
            ? 'Thước Min–Max: Tự dựng công thức trong 2 bước'
            : 'Thước Z-score: Đưa về trung bình μ = 0, độ lệch chuẩn σ = 1'}
        </b>
        <span className="qm-shape-pill">{hasOutlier ? '⚠ Có ngoại lai 400 m²' : '20 .. 100 m²'}</span>
      </div>

      {scaleMode === 'minmax' && (
        <div className="qm-morph-bar" role="group" aria-label="Các bước biến đổi Min-Max">
          <div className="qm-morph-dots">
            {[
              { s: 0 as const, label: '1. Dữ liệu gốc x' },
              { s: 1 as const, label: '2. Trừ min (x − min)' },
              { s: 2 as const, label: '3. Chia độ rộng → [0, 1]' },
            ].map((it) => (
              <button
                key={it.s}
                type="button"
                className={`qm-morph-step ${morphStep === it.s ? 'on' : ''}`}
                onClick={() => {
                  setMorphStep(it.s);
                  setTriedRuler(true);
                }}
              >
                {it.label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            <button
              type="button"
              className="qm-ep-pill"
              disabled={morphStep === 0}
              onClick={() => setMorphStep((s) => (s > 0 ? ((s - 1) as 0 | 1 | 2) : 0))}
            >
              ◀
            </button>
            <button
              type="button"
              className="qm-ep-pill"
              disabled={morphStep === 2}
              onClick={() => {
                setMorphStep((s) => (s < 2 ? ((s + 1) as 0 | 1 | 2) : 2));
                setTriedRuler(true);
              }}
            >
              ▶
            </button>
          </div>
        </div>
      )}

      {phase === 'play' && (
        <span className="qm-drag-hint">✋ Kéo chấm cam x trên thước để xem điểm số co giãn trực tiếp</span>
      )}

      <svg
        ref={rulerRef}
        className="qm-chart-svg is-interactive"
        viewBox={`0 0 ${RW} ${RH}`}
        role="img"
        aria-label="Thước đổi số chuẩn hóa"
        onPointerDown={(e) => {
          e.preventDefault();
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            /* ignore */
          }
          setDragProbe(true);
          dragFromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragProbe) dragFromPointer(e.clientX);
        }}
        onPointerUp={() => setDragProbe(false)}
        onPointerCancel={() => setDragProbe(false)}
      >
        <text x="60" y="24" className="qm-axis-label">
          1. Số đo gốc (m²): min = {minT}, max = {maxT}
        </text>
        <line x1="60" y1="54" x2="540" y2="54" stroke="var(--ink-3)" strokeWidth="3.5" strokeLinecap="round" />

        {trainPts.map((v, idx) => {
          const xPos = rxRaw(v);
          const showTick = rawTicks.includes(v);
          return (
            <g key={idx}>
              <circle cx={xPos} cy="54" r={v === 400 ? 7.5 : 5} fill={v === 400 ? 'var(--bad)' : 'var(--brand)'} />
              {showTick && (
                <text x={xPos} y="79" textAnchor="middle" className="qm-tick-label">
                  {v}
                </text>
              )}
            </g>
          );
        })}

        <line x1={probeRawX} y1="62" x2={probeRawX} y2="92" stroke="var(--accent)" strokeWidth="2.5" strokeDasharray="4 3" />
        <rect x="85" y="92" width="430" height="32" rx="10" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
        <text x="300" y="113" textAnchor="middle" className="qm-tick-label">
          {scaleMode === 'zscore'
            ? `(${probeX} − ${meanT}) / ${stdT} = ${probeScaledVal.toFixed(2)}`
            : morphStep === 0
              ? `Giá trị gốc x = ${probeX} m² (chưa co giãn)`
              : morphStep === 1
                ? `Trừ min để mốc nhỏ về 0: ${probeX} − ${minT} = ${probeScaledVal.toFixed(0)}`
                : `(${probeX} − ${minT}) / (${maxT} − ${minT}) = ${probeScaledVal.toFixed(2)}`}
        </text>
        <line x1={probeScaledX} y1="124" x2={probeScaledX} y2="168" stroke="var(--accent)" strokeWidth="2.5" strokeDasharray="4 3" />

        <text x="60" y="148" className="qm-axis-label">
          {scaleMode === 'zscore'
            ? '2. Thước Z-score'
            : morphStep === 0
              ? '2. Trước biến đổi (còn ở [20..max])'
              : morphStep === 1
                ? `2. Sau bước trừ min: [0 .. ${maxT - minT}]`
                : '2. Sau chia độ rộng: gọn trong [0 .. 1]'}
        </text>

        {hasOutlier && scaleMode === 'minmax' && morphStep === 2 && (
          <g>
            <rect
              x={rxScaled(0) - 4}
              y="165"
              width={rxScaled(0.16) - rxScaled(0) + 8}
              height="22"
              rx="8"
              fill="var(--bad-soft)"
              stroke="var(--bad)"
              strokeWidth="1.5"
            />
            <text x="540" y="150" textAnchor="end" fill="var(--bad)" fontSize="13" fontWeight="700">
              ⚠ 4 nhà thường dồn sát [0..0.16]!
            </text>
          </g>
        )}

        <line x1="60" y1="176" x2="540" y2="176" stroke="var(--ink-3)" strokeWidth="3.5" strokeLinecap="round" />
        {scaledTicks.map((t) => (
          <g key={t}>
            <line x1={rxScaled(t)} y1="168" x2={rxScaled(t)} y2="184" stroke="var(--ink-2)" strokeWidth="2" />
            <text x={rxScaled(t)} y="204" textAnchor="middle" className="qm-tick-label">
              {t}
            </text>
          </g>
        ))}

        {trainPts.map((v, idx) => {
          const sx = rxScaled(calcScaled(v));
          return <circle key={idx} cx={sx} cy="176" r={v === 400 ? 7.5 : 5} fill={v === 400 ? 'var(--bad)' : 'var(--brand)'} />;
        })}

        <circle cx={probeRawX} cy="54" r="10.5" fill="var(--accent)" stroke="var(--surface)" strokeWidth="3" />
        <circle cx={probeScaledX} cy="176" r="10.5" fill="var(--accent)" stroke="var(--surface)" strokeWidth="3" />

        <rect x={clampedReadoutX - 96} y="220" width="192" height="28" rx="14" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
        <text x={clampedReadoutX} y="239" textAnchor="middle" className="qm-pt-label">
          x = {probeX} → {probeScaledVal.toFixed(2)}
        </text>
      </svg>

      {phase === 'play' && triedRuler && (
        <StepSolveCard
          tone={hasOutlier && scaleMode === 'minmax' ? 'warn' : 'good'}
          badge={hasOutlier && scaleMode === 'minmax' ? '⚠ Bẫy ngoại lai' : '✓ Xong Bước 2/4'}
          title={
            hasOutlier && scaleMode === 'minmax'
              ? 'Ngoại lai 400 m² nén bẹp các nhà thường'
              : 'Hiểu rõ khác biệt giữa Min–Max và Z-score'
          }
          summary={
            hasOutlier && scaleMode === 'minmax'
              ? 'Biệt thự 400 m² đẩy `max` lên quá lớn khiến nhà thường bị dồn vào `[0..0.16]`. Đổi sang **2. Z-score** để xem cách khắc phục!'
              : 'Min–Max đưa dữ liệu gọn về `[0, 1]`; còn Z-score `(x − μ)/σ` ít bị bóp méo hơn khi có giá trị ngoại lai lớn.'
          }
        />
      )}
    </>
  );

  // Tab 2 Visual: Teach Train vs Test Split BEFORE introducing Data Leakage
  const trainTestTeachVisual = (
    <>
      <div className="qm-stage-top">
        <b>Dữ liệu học (Train) vs Dữ liệu thi thật (Test 🔒)</b>
        <span className="qm-shape-pill">{splitDone ? '✓ Đã tách 4 Train | 1 Test 🔒' : '5 căn nhà ban đầu'}</span>
      </div>

      {!splitDone ? (
        <div className="qm-exam-box" style={{ gap: 12 }}>
          <b>📦 Tất cả 5 căn nhà ban đầu (chưa chia tập):</b>
          <div className="qm-pill-row">
            {[20, 60, 80, 100].map((v) => (
              <span key={v} className="qm-data-pill">
                🏠 {v} m²
              </span>
            ))}
            <span className="qm-data-pill" style={{ borderColor: 'var(--accent)', background: 'var(--accent-soft)' }}>
              🆕 Nhà mới: 140 m² (dùng để kiểm tra cuối cùng)
            </span>
          </div>
          <p className="qm-stage-note" style={{ margin: 0 }}>
            Nếu cho mô hình học luôn cả 5 căn rồi lấy chính 5 căn đó ra chấm điểm, nó chỉ đang <b>học vẹt</b>! Vì vậy trước khi tính toán bất cứ thứ gì (kể cả chuẩn hóa), ta phải <b>tách riêng phần thi thật (Test)</b> ra cất kín.
          </p>
          <button type="button" className="qm-btn primary" onClick={doSplitTest}>
            🔒 Tách &amp; Khóa 140 m² vào Tập Test
          </button>
        </div>
      ) : (
        <>
          <div className="qm-exam-grid">
            <div className="qm-exam-box is-train">
              <b>📚 Sách ôn luyện (Tập Train)</b>
              <div className="qm-pill-row">
                {[20, 60, 80, 100].map((v) => (
                  <span key={v} className="qm-data-pill">
                    {v} m²
                  </span>
                ))}
              </div>
              <small>Dùng để mô hình học quy luật và đo các mốc chuẩn hóa (`min=20, max=100`).</small>
            </div>

            <div className="qm-exam-arrow" aria-hidden="true">
              🔒
            </div>

            <div className="qm-exam-box is-test-locked">
              <b>🔒 Đề thi giấu kín (Tập Test)</b>
              <div className="qm-pill-row">
                <span className="qm-data-pill">🆕 Nhà mới: 140 m²</span>
              </div>
              <small>Mô hình chưa từng thấy căn này. Cất kín cho tới bước đánh giá cuối cùng!</small>
            </div>
          </div>

          <StepSolveCard
            tone="good"
            badge="✓ Xong Bước 3/4"
            title="Vì sao phải khóa Tập Test trước khi chuẩn hóa?"
            summary="Tập Test đại diện cho **dữ liệu tương lai chưa gặp**. Ta chỉ được phép rút trích thông tin (`min, max, mean`) từ Tập Train. Sang **Bước 4/4** để thử xem chuyện gì xảy ra nếu lỡ nhìn trộm Tập Test!"
          />
        </>
      )}
    </>
  );

  // Tab 3 Visual: Data Leakage Experiment + 3 Golden Steps
  const examAndWorkflowVisual = (
    <>
      <div className="qm-stage-top">
        <b>Thí nghiệm Data Leakage ("Lộ đề thi") &amp; Quy tắc 3 bước</b>
        <span className="qm-shape-pill">
          {isLeaked ? '❌ Đang bị Data Leakage!' : wfStep === 3 ? '✓ 3/3 bước an toàn' : 'So sánh kết quả'}
        </span>
      </div>

      <div className="qm-exam-grid">
        <div className="qm-exam-box is-train">
          <b>📚 Tập Train (20..100 m²)</b>
          <div className="qm-pill-row">
            {[20, 60, 100].map((v) => (
              <span key={v} className="qm-data-pill">
                {v} m² → {scaleExam(v).toFixed(2)}
              </span>
            ))}
          </div>
          <small>
            Mốc đo được: <code>min = 20</code>, <code>max = {examTrainMax}</code>
          </small>
        </div>

        <div className="qm-exam-arrow" aria-hidden="true">
          {isLeaked ? '⬅ ⚠' : '🔒'}
        </div>

        <div className={`qm-exam-box ${isLeaked ? 'is-test-leaked' : 'is-test-locked'}`}>
          <b>{isLeaked ? '🔓 Lọt đề thi Test sang Train!' : '🔒 Đề thi giấu kín (Test)'}</b>
          <div className="qm-pill-row">
            <span className="qm-data-pill">140 m² → {scaleExam(140).toFixed(2)}</span>
          </div>
          <small>
            {isLeaked
              ? 'Số 140 lọt sang làm max nhảy thành 140! Kết quả căn 100 m² của Train bị méo từ 1.00 xuống 0.67!'
              : 'Chỉ dùng min=20, max=100 của Train để chấm (ra 1.50 > 1 là hoàn toàn bình thường).'}
          </small>
        </div>
      </div>

      {phase === 'play' && (
        <div className="qm-wf-list">
          <span className="qm-drag-hint">✋ Bấm đúng thứ tự 1 → 2 → 3 để chạy Quy tắc Vàng chống Leakage</span>
          {[
            { n: 1 as const, title: 'Chia tách trước → Tách riêng [Train] và khóa kín [Test 🔒]' },
            { n: 2 as const, title: 'Học tham số (fit) → Chỉ đo min / max / mean từ [Train]' },
            { n: 3 as const, title: 'Áp dụng (transform) → Đổi số cho CẢ [Train] và [Test]' },
          ].map((s) => {
            const done = wfStep >= s.n;
            const isNext = wfStep + 1 === s.n;
            return (
              <button
                key={s.n}
                type="button"
                className={`qm-wf-btn ${done ? 'is-done' : isNext ? 'is-next' : ''}`}
                onClick={() => handleWfClick(s.n)}
              >
                <span className="qm-wf-num">{done ? '✓' : s.n}</span>
                <span>{s.title}</span>
              </button>
            );
          })}
        </div>
      )}

      {wfError && (
        <div className="qm-verdict no">
          <b>{wfError}</b>
        </div>
      )}

      {phase === 'play' && m4 && (
        <StepSolveCard
          tone="good"
          badge="✓ Xong Bước 4/4"
          title="Hiểu rõ Data Leakage & Quy tắc 3 bước"
          summary="Bạn đã thấy tận mắt lỗi khi gộp Test vào đo `max`, và hoàn thành 3 bước tách → fit trên Train → transform cả hai. Giờ bấm **Linh hỏi thêm →** để tự ghép lại quy tắc này!"
          visual={
            <div className="qm-vis-steps">
              <span className="qm-vis-pill ok">1. Chia Train | Test 🔒</span>
              <span>→</span>
              <span className="qm-vis-pill ok">2. fit(Train): 20..100</span>
              <span>→</span>
              <span className="qm-vis-pill ok">3. transform(Train &amp; Test)</span>
            </div>
          }
        />
      )}
    </>
  );

  const stageNode = (
    <>
      {phase === 'intro' && houseCompareVisual}

      {phase === 'play' && (
        <>
          <div className="qm-subtabs" role="tablist" aria-label="Chọn phần thực hành">
            {[
              { id: 0 as LabTab, label: `1. Công bằng ${m1 ? '✓' : ''}` },
              { id: 1 as LabTab, label: `2. Thước & Ngoại lai ${m2 ? '✓' : ''}` },
              { id: 2 as LabTab, label: `3. Train vs Test ${m3 ? '✓' : ''}` },
              { id: 3 as LabTab, label: `4. Data Leakage ${m4 ? '✓' : ''}` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={`qm-subtab ${tab === t.id ? 'on' : ''}`}
                onClick={() => {
                  setTab(t.id);
                  setTalkOverride(null);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 0 && houseCompareVisual}
          {tab === 1 && rulerVisual}
          {tab === 2 && trainTestTeachVisual}
          {tab === 3 && examAndWorkflowVisual}
        </>
      )}

      {phase === 'choice' && (
        <>
          {examAndWorkflowVisual}
          {clozeState === 'right' && (
            <StepSolveCard
              tone="good"
              badge="✓ Đã chốt quy trình"
              title="Đề thi Test được bảo vệ tuyệt đối"
              summary="Bạn đã nắm vững chuỗi từ **Chuẩn hóa** tới **Chống Data Leakage**: không bao giờ để thông tin tập Test lọt vào bước đo tham số!"
              visual={
                <div className="qm-vis-steps">
                  <span className="qm-vis-pill ok">Chia tách trước</span>
                  <span>→</span>
                  <span className="qm-vis-pill ok">Fit từ Tập Train</span>
                  <span>→</span>
                  <span className="qm-vis-pill ok">Transform Cả Train và Test</span>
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
          <span className="qm-eyebrow">Tổng kết dễ nhớ ML03</span>
          <h2>Chuẩn hóa dữ liệu &amp; Tránh Data Leakage</h2>
          <VerdictBox
            guess={guess}
            correctGuess={0}
            pickedText={guess !== null ? PREDICT_OPTIONS[guess] : undefined}
            truthText="Chuẩn hóa đưa các đặc trưng lệch đơn vị (như diện tích 20..100 và số phòng 1..5) về cùng thang đo [0, 1] để máy đánh giá công bằng."
          />
          <ul className="qm-takeaways">
            <li>
              <b>Chuẩn hóa để công bằng:</b> co các đặc trưng về cùng thang đo (Min–Max <code>[0, 1]</code> hoặc Z-score <code>(x−μ)/σ</code> chịu ngoại lai tốt hơn).
            </li>
            <li>
              <b>Data Leakage:</b> để thông tin tập Test lọt vào bước chuẩn bị dữ liệu Train (làm sai lệch thước đo và đánh giá ảo).
            </li>
            <li>
              <b>Quy tắc Vàng:</b> (1) Chia Train/Test trước → (2) Chỉ <code>fit()</code> từ Train → (3) <code>transform()</code> cả Train và Test.
            </li>
          </ul>
          <div className="qm-formula-box">
            <small>Công thức &amp; Quy tắc cốt lõi</small>
            <strong>x′ = (x − min_train) / (max_train − min_train) · Chỉ fit() trên Train!</strong>
          </div>
          <div className="qm-teach-box">
            <b>🤖 Ứng dụng vào Mini-LLM của bạn</b>
            <span>
              <RichText text="Khi bạn dạy Mini-LLM tự luyện đề kiểm tra: không bao giờ để [[đề thi (Test)|leakage]] lọt vào tập ôn (Train) hay dùng thống kê tập Test để chuẩn hóa trước!" />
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
            <RichText text="Hãy tưởng tượng 1 cột đo bằng **cm (20..100)** và cột kia đo bằng **số phòng (1..5)** — không quy về [[cùng thang [0, 1]|minmax]] thì con số to sẽ nuốt chửng số nhỏ." />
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
          truthSummary="Chuẩn hóa đưa cả Diện tích (`20..100`) và Số phòng (`1..5`) **về cùng thang đo `[0, 1]`**, tránh việc số to lấn át số nhỏ."
          onSelect={setGuess}
        />
      )}

      {phase === 'play' && tab === 0 && (
        <div className="qm-seg" role="radiogroup" aria-label="Bật tắt chuẩn hóa">
          <span className="qm-lane-h">Gạt để xem 2 thanh điểm đổi độ dài:</span>
          <button type="button" role="radio" aria-checked={!normOn} onClick={() => toggleNorm(false)}>
            🔴 Chưa chuẩn hóa (cộng số gốc)
          </button>
          <button type="button" role="radio" aria-checked={normOn} onClick={() => toggleNorm(true)}>
            🟢 Đã chuẩn hóa (cùng thang 0 → 1)
          </button>
        </div>
      )}

      {phase === 'play' && tab === 1 && (
        <>
          <div className="qm-seg" role="radiogroup" aria-label="Chọn công thức">
            <span className="qm-lane-h">Chọn cách đổi số trên thước:</span>
            <button
              type="button"
              role="radio"
              aria-checked={scaleMode === 'minmax'}
              onClick={() => {
                setScaleMode('minmax');
                setTriedRuler(true);
              }}
            >
              1. Min–Max: (x − min) / (max − min)
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={scaleMode === 'zscore'}
              onClick={() => {
                setScaleMode('zscore');
                setTriedRuler(true);
              }}
            >
              2. Z-score: (x − mean) / std
            </button>
          </div>

          <button
            type="button"
            className={`qm-feat-btn ${hasOutlier ? 'on' : ''}`}
            onClick={() => {
              setHasOutlier((o) => !o);
              setTriedRuler(true);
              setProbeX(60);
            }}
          >
            <span className="qm-feat-ic">🏰</span>
            <span>
              <b>Thêm 1 biệt thự 400 m²</b>
              <small>Xem Min–Max bị dồn góc vs Z-score</small>
            </span>
            <strong className="qm-bit">{hasOutlier ? 'Đang bật' : 'Thử ngay'}</strong>
          </button>
        </>
      )}

      {phase === 'play' && tab === 2 && (
        <div className="qm-panel-note">
          <b>Khái niệm mới:</b>
          <br />• <b>Train (Sách ôn):</b> dữ liệu để học và đo mốc chuẩn hóa.
          <br />• <b>Test (Đề thi 🔒):</b> dữ liệu giữ kín để đánh giá thật ở cuối cùng.
        </div>
      )}

      {phase === 'play' && tab === 3 && (
        <div className="qm-seg" role="radiogroup" aria-label="Thí nghiệm rò rỉ dữ liệu">
          <span className="qm-lane-h">Thử nghiệm tác động của Đề thi (140 m²):</span>
          <button type="button" role="radio" aria-checked={leakMode === 'leaked'} onClick={() => triggerLeakExperiment('leaked')}>
            ❌ Gộp cả Test (140 m²) vào đo min/max
          </button>
          <button type="button" role="radio" aria-checked={leakMode === 'clean'} onClick={() => triggerLeakExperiment('clean')}>
            ✓ Giấu kín Test (chỉ đo min/max từ Train)
          </button>
        </div>
      )}

      {phase === 'choice' && (
        <>
          <div className="qm-teach-box">
            <b>Gợi ý từ thí nghiệm Bước 4/4</b>
            <span>
              Nhớ lại 3 bước bạn vừa bấm để ngăn dữ liệu `140 m²` làm méo `100 m²`: làm bước nào trước, lấy thống kê từ tập nào, rồi áp dụng cho ai?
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
      {phase === 'play' && (
        <>
          {tab < 3 && (
            <button
              type="button"
              className="qm-btn"
              onClick={() => {
                setTab((tab + 1) as LabTab);
                setTalkOverride(null);
              }}
            >
              Sang Bước {tab + 2}/4 →
            </button>
          )}
          {doneCount === 4 && (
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
          <button type="button" className="qm-btn primary" onClick={() => onSelectLesson('ml04')}>
            Bài tiếp: ML04 →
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
      lessonCode="ml03"
      lessonTitle="Chuẩn hóa & Data Leakage"
      phase={phase}
      onPhaseChange={goPhase}
      onSelectLesson={onSelectLesson}
      onBack={back}
      slips={slips}
      missionsCompleted={doneCount}
      missionsTotal={4}
      contextTag={contextInfo.tag}
      contextText={contextInfo.text}
      missions={
        phase === 'play'
          ? [
              { ok: m1, label: 'Thử công tắc Chuẩn hóa [0, 1] trên 2 ngôi nhà' },
              { ok: m2, label: 'Kéo thước & bật ngoại lai 400 m²' },
              { ok: m3, label: 'Tách dữ liệu thành Tập Train và Tập Test 🔒' },
              { ok: m4, label: 'Thử lỗi Data Leakage & chạy đúng 3 bước Vàng' },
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
