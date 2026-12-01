import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Features, IsoRoom, Mood } from './ML01Iso';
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

type EncoderMode = 'bed' | 'count' | 'vector';

interface RoomSample {
  id: string;
  label: string;
  features: Features;
  summary: string;
}

const ROOMS: RoomSample[] = [
  { id: 'A', label: 'Phòng A', features: [true, false, true], summary: 'Giường + Tủ' },
  { id: 'B', label: 'Phòng B', features: [false, true, false], summary: 'Chỉ Bàn' },
  { id: 'C', label: 'Phòng C', features: [true, true, false], summary: 'Giường + Bàn' },
  { id: 'D', label: 'Phòng D', features: [false, false, false], summary: 'Phòng trống' },
];

const FEATURE_META: { idx: 0 | 1 | 2; name: string; short: string; icon: string; tone: string }[] = [
  { idx: 0, name: 'Giường', short: 'x[0]', icon: '🛏️', tone: 'coral' },
  { idx: 1, name: 'Bàn làm việc', short: 'x[1]', icon: '💻', tone: 'blue' },
  { idx: 2, name: 'Tủ quần áo', short: 'x[2]', icon: '🚪', tone: 'teal' },
];

// All MCQ options kept <= 5 words with balanced length
const PREDICT_OPTIONS = [
  'Mỗi phòng một số riêng',
  'A và C trùng số',
  'Máy biết từng món đồ',
];

const CHOICE_CLOZE: ClozeSpec = {
  parts: [
    'Phòng E chỉ có **Tủ**. Để ghép vào bảng `X`, ta phải giữ đúng thứ tự cột ',
    { slot: 0 },
    ', ghi vector là ',
    { slot: 1 },
    ' và bảng mới có shape ',
    { slot: 2 },
    '.',
  ],
  bank: ['[Giường, Bàn, Tủ]', '[Tủ, Bàn, Giường]', '[0, 0, 1]', '[1, 0, 0]', '(5, 3)', '(3, 5)'],
  answers: ['[Giường, Bàn, Tủ]', '[0, 0, 1]', '(5, 3)'],
};

const RECALL_PAIRS: RecallPair[] = [
  { id: 0, term: 'Vector đặc trưng x', meaning: 'Dãy số cố định thứ tự mô tả một căn phòng' },
  { id: 1, term: 'Ma trận X shape (n, d)', meaning: 'Xếp n mẫu theo hàng và d đặc trưng theo cột' },
  { id: 2, term: 'Cắt cột X[:, 1]', meaning: 'Xem đặc trưng thứ 2 của tất cả các phòng' },
];

function formatVec(f: Features): string {
  return `[${f.map((v) => (v ? 1 : 0)).join(', ')}]`;
}

function classifyRoom(f: Features): string {
  const [bed, desk, closet] = f;
  if (bed && !desk && closet) return 'Phòng ngủ đầy đủ';
  if (bed && desk && !closet) return 'Phòng ngủ + làm việc';
  if (bed && desk && closet) return 'Studio đa năng';
  if (bed && !desk && !closet) return 'Chỗ ngả lưng tối giản';
  if (!bed && desk && !closet) return 'Phòng làm việc thuần';
  if (!bed && desk && closet) return 'Phòng làm việc có tủ';
  if (!bed && !desk && closet) return 'Kho chứa đồ';
  return 'Phòng trống';
}

function encodeRoom(f: Features, mode: EncoderMode): string {
  const nums = f.map((v) => (v ? 1 : 0));
  if (mode === 'bed') return String(nums[0]);
  if (mode === 'count') return String(nums[0] + nums[1] + nums[2]);
  return `[${nums.join(', ')}]`;
}

export default function ML01Story({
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

  const [level, setLevel] = useState<0 | 1 | 2>(0);
  const [talkOverride, setTalkOverride] = useState<{
    who: 'linh' | 'ban';
    mood: Mood;
    text: string;
  } | null>(null);

  // Level 1
  const [labFeatures, setLabFeatures] = useState<Features>([false, false, false]);
  const [hoverFeat, setHoverFeat] = useState<0 | 1 | 2 | null>(null);
  const [lv1PartA, setLv1PartA] = useState(false);
  const [lv1PartB, setLv1PartB] = useState(false);

  // Level 2
  const [encMode, setEncMode] = useState<EncoderMode>('count');
  const [scanTick, setScanTick] = useState(4);
  const [scannedMode, setScannedMode] = useState<EncoderMode | null>(null);
  const [sawVectorSep, setSawVectorSep] = useState(false);

  // Level 3
  const [rowCInput, setRowCInput] = useState<(0 | 1 | null)[]>([null, null, null]);
  const [matrixFilled, setMatrixFilled] = useState(false);
  const [sliceTarget, setSliceTarget] = useState<
    { kind: 'row'; idx: number } | { kind: 'col'; idx: 0 | 1 | 2 } | null
  >(null);
  const [slicedCol1, setSlicedCol1] = useState(false);

  // Phase 3 Cloze
  const [clozeVals, setClozeVals] = useState<(string | null)[]>([null, null, null]);
  const [clozeState, setClozeState] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [clozeShake, setClozeShake] = useState(false);

  // Phase 4
  const [matchedTerms, setMatchedTerms] = useState<number[]>([]);
  const [completed, setCompleted] = useState(false);

  const scanTimersRef = useRef<number[]>([]);
  function clearScanTimers() {
    scanTimersRef.current.forEach((id) => window.clearTimeout(id));
    scanTimersRef.current = [];
  }
  useEffect(() => () => clearScanTimers(), []);

  const m1Done = lv1PartA && lv1PartB;
  const m2Done = sawVectorSep;
  const m3Done = matrixFilled && slicedCol1;
  const completedMissions = [m1Done, m2Done, m3Done].filter(Boolean).length;

  function goPhase(next: StoryPhase) {
    setPhase(next);
    setTalkOverride(null);
    if (next === 'intro' && beat > 3) setBeat(0);
  }

  function resetAll() {
    clearScanTimers();
    setPhase('intro');
    setBeat(0);
    setGuess(null);
    setGuessChecked(false);
    setSlips(0);
    setLevel(0);
    setTalkOverride(null);
    setLabFeatures([false, false, false]);
    setHoverFeat(null);
    setLv1PartA(false);
    setLv1PartB(false);
    setEncMode('count');
    setScanTick(4);
    setScannedMode(null);
    setSawVectorSep(false);
    setRowCInput([null, null, null]);
    setMatrixFilled(false);
    setSliceTarget(null);
    setSlicedCol1(false);
    setClozeVals([null, null, null]);
    setClozeState('idle');
    setMatchedTerms([]);
    setCompleted(false);
  }

  function handleToggleLab(idx: 0 | 1 | 2) {
    const next: Features = [...labFeatures] as Features;
    next[idx] = !next[idx];
    setLabFeatures(next);
    setHoverFeat(idx);

    if (!lv1PartA && !next[0] && next[1] && !next[2]) {
      setLv1PartA(true);
      setTalkOverride({
        who: 'linh',
        mood: 'happy',
        text: 'Chuẩn! Chỉ bật Bàn → **`x = [0, 1, 0]`**. Giờ làm ngược lại: dựng phòng khớp đúng **`x = [1, 0, 1]`**!',
      });
    } else if (lv1PartA && !lv1PartB && next[0] && !next[1] && next[2]) {
      setLv1PartB(true);
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Khớp cả hai chiều **Phòng ↔ Vector**! Sang **Máy quét 4 phòng** để xem vì sao thứ tự cột quan trọng.',
      });
    } else {
      setTalkOverride(null);
    }
  }

  function runScanner() {
    clearScanTimers();
    const activeMode = encMode;
    setScannedMode(activeMode);
    setScanTick(0);
    setTalkOverride(null);

    [1, 2, 3, 4].forEach((stepIdx) => {
      const tid = window.setTimeout(() => {
        setScanTick(stepIdx);
        if (stepIdx === 4) {
          if (activeMode === 'vector') {
            setSawVectorSep(true);
            setTalkOverride({
              who: 'linh',
              mood: 'wow',
              text: '**4/4 phòng tách biệt hoàn toàn!** Giữ đúng thứ tự `[Giường, Bàn, Tủ]` giúp máy không nhầm phòng nào.',
            });
          } else if (activeMode === 'count') {
            setTalkOverride({
              who: 'linh',
              mood: 'worry',
              text: 'Thấy rồi chứ? **Phòng A** và **Phòng C** đều ra **`2`**! Chỉ đếm tổng số làm mất thông tin loại đồ.',
            });
          } else {
            setTalkOverride({
              who: 'ban',
              mood: 'think',
              text: 'Chỉ hỏi mỗi Giường làm **A trùng C** (`1`) và **B trùng D** (`0`). Máy mù tịt về chiếc bàn ở Phòng B!',
            });
          }
        }
      }, stepIdx * 160);
      scanTimersRef.current.push(tid);
    });
  }

  function toggleRowCCell(col: 0 | 1 | 2) {
    if (matrixFilled) return;
    const next = [...rowCInput];
    next[col] = next[col] === 1 ? 0 : 1;
    setRowCInput(next);
    setSliceTarget({ kind: 'col', idx: col });
    setTalkOverride(null);
  }

  function verifyRowC() {
    if (rowCInput[0] === 1 && rowCInput[1] === 1 && rowCInput[2] === 0) {
      setMatrixFilled(true);
      setSliceTarget({ kind: 'row', idx: 2 });
      setTalkOverride({
        who: 'linh',
        mood: 'happy',
        text: 'Đúng rồi! **`X[2] = [1, 1, 0]`** là Phòng C. Giờ bấm tiêu đề cột **`X[:, 1]` (Bàn)** trên ma trận!',
      });
    } else {
      setSlips((s) => s + 1);
      setTalkOverride({
        who: 'linh',
        mood: 'worry',
        text: 'Chưa khớp **Phòng C** ở trên! Phòng C có **Giường**, có **Bàn**, và **không có Tủ**.',
      });
    }
  }

  function handleSlice(target: { kind: 'row'; idx: number } | { kind: 'col'; idx: 0 | 1 | 2 }) {
    setSliceTarget(target);
    if (matrixFilled && target.kind === 'col' && target.idx === 1) {
      setSlicedCol1(true);
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Nhìn kìa! **`X[:, 1] = [0, 1, 1, 0]`** lọc ra đúng mọi phòng có **Bàn làm việc**!',
      });
    } else if (target.kind === 'row') {
      const r = ROOMS[target.idx];
      setTalkOverride({
        who: 'ban',
        mood: 'think',
        text: `Đang chọn **hàng \`X[${target.idx}]\`** — vector của **${r.label}** (${r.summary}).`,
      });
    } else {
      const f = FEATURE_META[target.idx];
      setTalkOverride({
        who: 'ban',
        mood: 'think',
        text: `Đang cắt **cột \`X[:, ${target.idx}]\`** — xem **${f.name}** trên cả 4 phòng.`,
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
        text: 'Quá chuẩn! Giữ đúng thứ tự cột `[Giường, Bàn, Tủ]` giúp **`[0, 0, 1]`** nối vào ma trận thành shape **`(5, 3)`**.',
      });
    } else {
      setClozeState('wrong');
      setSlips((s) => s + 1);
      setClozeShake(true);
      window.setTimeout(() => setClozeShake(false), 300);
      setTalkOverride({
        who: 'linh',
        mood: 'worry',
        text: 'Nhìn bảng bên trái kìa: nếu xếp sai cột hoặc đảo shape `(3, 5)`, Phòng E sẽ bị hiểu sai ngay!',
      });
    }
  }

  const scanBuckets = useMemo(() => {
    const active = scannedMode || encMode;
    const map = new Map<string, RoomSample[]>();
    ROOMS.slice(0, scanTick).forEach((r) => {
      const code = encodeRoom(r.features, active);
      const arr = map.get(code) || [];
      arr.push(r);
      map.set(code, arr);
    });
    return [...map.entries()];
  }, [scannedMode, encMode, scanTick]);

  const contextInfo = useMemo(() => {
    if (phase === 'intro') {
      return beat < 3
        ? {
            tag: 'CHUYỆN VỪA RỒI',
            text: 'Linh có hàng trăm phòng cần phân loại. Ta đổi căn phòng thành con số để máy đọc được.',
          }
        : {
            tag: 'ĐOÁN TRƯỚC',
            text: 'Thử đoán điều gì xảy ra nếu chỉ đếm tổng đồ vật. Đáp án mở ở cuối bài.',
          };
    }
    if (phase === 'play') {
      if (level === 0) {
        return {
          tag: 'VIỆC BÂY GIỜ (1/3)',
          text: !lv1PartA
            ? 'Nhấp đồ vật trong phòng để tạo Phòng làm việc thuần [0, 1, 0].'
            : !lv1PartB
              ? 'Xếp phòng khớp đúng vector x = [1, 0, 1].'
              : 'Xong bước 1! Chuyển sang Máy quét 4 phòng.',
        };
      }
      if (level === 1) {
        return {
          tag: 'VIỆC BÂY GIỜ (2/3)',
          text: 'Chạy máy quét để xem cách ghi nào làm các phòng đụng độ nhau.',
        };
      }
      return {
        tag: 'VIỆC BÂY GIỜ (3/3)',
        text: !matrixFilled
          ? 'Điền vector cho Phòng C ở hàng X[2].'
          : !slicedCol1
            ? 'Bấm tiêu đề cột X[:, 1] (Bàn) trên bảng ma trận.'
            : 'Đã hoàn thành ma trận X! Sẵn sàng cho bước Quyết định.',
      };
    }
    if (phase === 'choice') {
      return {
        tag: 'ĐẾN LƯỢT QUYẾT',
        text: 'Kéo thả thẻ vào chỗ trống để sửa quy ước cho Phòng E và xem bảng X cập nhật.',
      };
    }
    return {
      tag: 'VỪA XONG',
      text: completed ? 'Đã hoàn thành ML01 · Dữ liệu & Vector.' : 'Ghép ba khái niệm vừa dùng để chốt bài.',
    };
  }, [phase, beat, level, lv1PartA, lv1PartB, matrixFilled, slicedCol1, completed]);

  const dialogue = useMemo((): { who: 'linh' | 'ban'; mood: Mood; text: string } => {
    if (talkOverride) return talkOverride;
    if (phase === 'intro') {
      if (beat === 0) {
        return {
          who: 'linh',
          mood: 'worry',
          text: 'Mình quản lý dãy phòng trọ gần trường. Mắt nhìn là biết **Giường + Tủ** để ngủ, **Bàn** để làm việc — nhưng ghi tay hàng trăm phòng thì chịu!',
        };
      }
      if (beat === 1) {
        return {
          who: 'ban',
          mood: 'think',
          text: 'Ta chọn 3 đặc điểm cố định **`[Giường, Bàn, Tủ]`**, dùng **`1`** (có) và **`0`** (không) để biến mỗi phòng thành một **vector đặc trưng**.',
        };
      }
      if (beat === 2) {
        return {
          who: 'linh',
          mood: 'happy',
          text: 'Nghe gọn ghê! Trước khi chạm máy quét, đố bạn một câu để thử trực giác nhé.',
        };
      }
      return {
        who: 'linh',
        mood: 'think',
        text: 'Đoán trước: nhìn 4 phòng bên cạnh, nếu ta chỉ **đếm tổng số đồ vật** trong mỗi phòng, chuyện gì sẽ xảy ra?',
      };
    }
    if (phase === 'play') {
      if (level === 0) {
        return !lv1PartA
          ? {
              who: 'linh',
              mood: 'think',
              text: 'Nhấp thẳng vào khung nét đứt trong phòng để đặt chỉ **Bàn làm việc** (`[0, 1, 0]`).',
            }
          : !lv1PartB
            ? {
                who: 'linh',
                mood: 'happy',
                text: 'Giờ làm chiều ngược lại: nhìn vector **`x = [1, 0, 1]`** và dựng phòng tương ứng!',
              }
            : {
                who: 'linh',
                mood: 'wow',
                text: 'Chuẩn 1–1 cả hai chiều! Tự do bấm thêm hoặc sang **Máy quét 4 phòng**.',
              };
      }
      if (level === 1) {
        return {
          who: 'linh',
          mood: 'think',
          text: 'Chọn một cách mã hóa bên dưới rồi bấm **Chạy máy quét** để xem máy phân biệt 4 phòng ra sao.',
        };
      }
      if (!matrixFilled) {
        return {
          who: 'linh',
          mood: 'think',
          text: 'Xếp các vector thành hàng tạo **ma trận `X`**. Nhìn hình **Phòng C** rồi điền hàng `X[2]` còn thiếu!',
        };
      }
      if (!slicedCol1) {
        return {
          who: 'linh',
          mood: 'happy',
          text: 'Giờ bấm vào tiêu đề cột **`X[:, 1]` (Bàn)** trên ma trận để soi đồng loạt cả 4 phòng!',
        };
      }
      return {
        who: 'linh',
        mood: 'wow',
        text: 'Bấm bất kỳ hàng `X[i]` hay cột `X[:, j]` để soi tiếp, hoặc sang phần **Quyết định**.',
      };
    }
    if (phase === 'choice') {
      return {
        who: 'linh',
        mood: 'think',
        text: 'Có thêm **Phòng E** (chỉ có Tủ), nhưng nhân viên mới ghi nhầm thành `[Tủ, Bàn, Giường]`. Kéo thẻ vào chỗ trống để chốt quy tắc ghép vào `X`!',
      };
    }
    return completed
      ? {
          who: 'linh',
          mood: 'happy',
          text: 'Xong bài ML01! Giờ dữ liệu phòng đã sạch sẽ dạng ma trận `X` sẵn sàng cho thống kê và học máy.',
        }
      : {
          who: 'linh',
          mood: 'think',
          text: 'Ghép 3 khái niệm vừa dùng trước khi chốt bài học nhé.',
        };
  }, [talkOverride, phase, beat, level, lv1PartA, lv1PartB, matrixFilled, slicedCol1, completed]);

  const stars = slips === 0 ? 3 : slips <= 2 ? 2 : 1;

  const stageNode = (
    <>
      {phase === 'intro' && (
        <>
          <div className="qm-stage-top">
            <b>Dãy 4 phòng mẫu của Linh</b>
            <span className="qm-count">{beat < 3 ? `Cảnh ${beat + 1}/3` : 'Đoán trước'}</span>
          </div>
          <div className="qm-room-grid-4">
            {ROOMS.map((r) => {
              const hi = beat === 3 && (r.id === 'A' || r.id === 'C');
              return (
                <div key={r.id} className={`qm-mini-card ${hi ? 'is-focus' : ''}`}>
                  <div className="qm-mini-head">
                    <b>{r.label}</b>
                    <span>{r.summary}</span>
                  </div>
                  <IsoRoom
                    features={r.features}
                    compact
                    badge={beat === 0 ? '?' : beat >= 1 ? formatVec(r.features) : undefined}
                    badgeTone={hi ? 'warm' : beat >= 1 ? 'good' : 'plain'}
                    statusRing={hi ? 'scan' : 'none'}
                    label={`${r.label}: ${r.summary}`}
                  />
                </div>
              );
            })}
          </div>
          <p className="qm-stage-note">
            {beat === 0
              ? 'Mắt người nhìn ra công dụng từng phòng ngay, còn máy tính cần các con số.'
              : beat === 1
                ? 'Quy ước [Giường, Bàn, Tủ]: 1 = có, 0 = không.'
                : 'Chú ý Phòng A (Giường + Tủ) và Phòng C (Giường + Bàn): cả hai đều có 2 món đồ!'}
          </p>
        </>
      )}

      {phase === 'play' && (
        <>
          <div className="qm-stage-top">
            <b>
              {level === 0
                ? '1/3 · Phòng thí nghiệm Vector'
                : level === 1
                  ? '2/3 · Máy quét 4 phòng'
                  : '3/3 · Ma trận dữ liệu X'}
            </b>
            <div className="qm-subtabs" role="tablist">
              {[0, 1, 2].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  role="tab"
                  aria-selected={level === lv}
                  className={`qm-subtab ${level === lv ? 'on' : ''}`}
                  onClick={() => {
                    setLevel(lv as 0 | 1 | 2);
                    setTalkOverride(null);
                  }}
                >
                  {lv + 1}
                </button>
              ))}
            </div>
          </div>

          {level === 0 && (
            <div className="qm-lab1">
              <div className="qm-lab1-room">
                <IsoRoom
                  features={labFeatures}
                  interactive
                  onToggle={handleToggleLab}
                  highlightFeature={hoverFeat}
                  badge={classifyRoom(labFeatures)}
                  badgeTone={
                    (!lv1PartA && !labFeatures[0] && labFeatures[1] && !labFeatures[2]) ||
                    (lv1PartA && labFeatures[0] && !labFeatures[1] && labFeatures[2])
                      ? 'good'
                      : 'warm'
                  }
                  label="Phòng thí nghiệm tương tác"
                />
                <div className="qm-target-banner">
                  {!lv1PartA ? (
                    <>
                      <span>Mục tiêu 1a:</span> Tạo <b>Phòng làm việc thuần</b> (chỉ có Bàn)
                    </>
                  ) : !lv1PartB ? (
                    <>
                      <span>Mục tiêu 1b:</span> Dựng phòng khớp đúng <code>x = [1, 0, 1]</code>
                    </>
                  ) : (
                    <>
                      <span>✓ Hoàn thành:</span> Khớp 1–1 Phòng ↔ Vector
                    </>
                  )}
                </div>
              </div>

              <div className="qm-vector-strip" aria-live="polite">
                <div className="qm-vec-title">
                  THỨ TỰ CỐ ĐỊNH: <span>[ Giường , Bàn , Tủ ]</span>
                </div>
                <div className="qm-vec-cells">
                  <span className="qm-vec-eq">x = [</span>
                  {FEATURE_META.map((f, idx) => {
                    const val = labFeatures[f.idx] ? 1 : 0;
                    return (
                      <React.Fragment key={f.idx}>
                        <button
                          type="button"
                          className={`qm-vec-cell ${val ? 'is-one' : ''} ${hoverFeat === f.idx ? 'is-hi' : ''}`}
                          onMouseEnter={() => setHoverFeat(f.idx)}
                          onMouseLeave={() => setHoverFeat(null)}
                          onClick={() => handleToggleLab(f.idx)}
                        >
                          <small>{f.name}</small>
                          <b>{val}</b>
                        </button>
                        {idx < 2 && <span className="qm-vec-comma">,</span>}
                      </React.Fragment>
                    );
                  })}
                  <span className="qm-vec-eq">]</span>
                </div>
              </div>
            </div>
          )}

          {level === 1 && (
            <div className="qm-lab2">
              <div className="qm-room-grid-4">
                {ROOMS.map((r, i) => {
                  const activeMode = scannedMode || encMode;
                  const shown = scannedMode && i < scanTick;
                  const code = encodeRoom(r.features, activeMode);
                  const bucket = scanBuckets.find(([k]) => k === code)?.[1] || [];
                  const collided = shown && bucket.length > 1;
                  const ring: 'none' | 'good' | 'bad' | 'scan' = !scannedMode
                    ? 'none'
                    : i === scanTick
                      ? 'scan'
                      : !shown
                        ? 'none'
                        : collided
                          ? 'bad'
                          : 'good';

                  return (
                    <div
                      key={r.id}
                      className={`qm-mini-card ${ring === 'bad' ? 'is-bad' : ring === 'good' ? 'is-ok' : ''}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        if (!scannedMode) {
                          runScanner();
                        } else {
                          setTalkOverride({
                            who: 'ban',
                            mood: collided ? 'worry' : 'happy',
                            text: collided
                              ? `**${r.label}** (${r.summary}) nhận mã \`${code}\` — trùng với phòng khác trong cùng giỏ bên dưới!`
                              : `**${r.label}** (${r.summary}) nhận mã riêng \`${code}\`, không trùng phòng nào!`,
                          });
                        }
                      }}
                    >
                      <div className="qm-mini-head">
                        <b>{r.label}</b>
                        <span>{r.summary}</span>
                      </div>
                      <IsoRoom
                        features={r.features}
                        compact
                        statusRing={ring}
                        badge={shown ? code : '...'}
                        badgeTone={shown ? (collided ? 'bad' : 'good') : 'plain'}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="qm-scanner-out" aria-live="polite">
                <div className="qm-scanner-head">
                  <b>Góc nhìn của máy tính</b>
                  <span>
                    {scannedMode
                      ? scannedMode === 'vector' && scanTick === 4
                        ? '✓ 4/4 phòng tách biệt'
                        : scanTick === 4 && scanBuckets.some(([, arr]) => arr.length > 1)
                          ? '⚠ Có phòng bị trùng mã!'
                          : 'Đang quét...'
                      : 'Chưa chạy máy quét'}
                  </span>
                </div>
                {scannedMode ? (
                  <div className="qm-buckets">
                    {scanBuckets.map(([code, group]) => {
                      const clash = group.length > 1;
                      return (
                        <div key={code} className={`qm-bucket ${clash ? 'is-clash' : 'is-unique'}`}>
                          <code>{code}</code>
                          <div className="qm-bucket-rooms">
                            {group.map((g) => (
                              <span key={g.id}>{g.label}</span>
                            ))}
                          </div>
                          <small>
                            {clash
                              ? `⚠ Máy tưởng ${group.map((g) => g.id).join(' = ')} giống nhau!`
                              : '✓ Phân biệt duy nhất'}
                          </small>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="qm-stage-note">
                    Chọn cách mã hóa bên phải rồi bấm <b>▶ Chạy máy quét 4 phòng</b>.
                  </p>
                )}
              </div>
            </div>
          )}

          {level === 2 && (
            <div className="qm-lab3">
              <div className="qm-room-grid-4">
                {ROOMS.map((r, rowIdx) => {
                  const rowSelected = sliceTarget?.kind === 'row' && sliceTarget.idx === rowIdx;
                  const colSelected = sliceTarget?.kind === 'col' ? sliceTarget.idx : null;

                  return (
                    <div
                      key={r.id}
                      className={`qm-mini-card ${rowSelected ? 'is-focus' : ''}`}
                      onClick={() => handleSlice({ kind: 'row', idx: rowIdx })}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="qm-mini-head">
                        <b>
                          X[{rowIdx}] · {r.label}
                        </b>
                        <span>{r.summary}</span>
                      </div>
                      <IsoRoom
                        features={r.features}
                        compact
                        highlightFeature={colSelected}
                        dimUnfocused={colSelected !== null}
                        statusRing={rowSelected ? 'scan' : 'none'}
                        badge={rowIdx === 2 && !matrixFilled ? 'Điền X[2] ↓' : formatVec(r.features)}
                        badgeTone={rowIdx === 2 && !matrixFilled ? 'warm' : rowSelected ? 'warm' : 'good'}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="qm-matrix-box">
                <div className="qm-matrix-top">
                  <div>
                    <b>Ma trận dữ liệu X</b>
                    <small>Bấm tiêu đề hàng X[i] hoặc cột X[:, j] để soi trên phòng</small>
                  </div>
                  <span className="qm-shape-pill">X.shape = (4, 3)</span>
                </div>

                <table className="qm-matrix">
                  <thead>
                    <tr>
                      <th>Mẫu \ Đặc trưng</th>
                      {FEATURE_META.map((f) => {
                        const isOn = sliceTarget?.kind === 'col' && sliceTarget.idx === f.idx;
                        return (
                          <th key={f.idx}>
                            <button
                              type="button"
                              className={`qm-slice-btn ${isOn ? 'on' : ''}`}
                              onClick={() => handleSlice({ kind: 'col', idx: f.idx })}
                            >
                              <code>X[:, {f.idx}]</code>
                              <span>
                                {f.icon} {f.name}
                              </span>
                            </button>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {ROOMS.map((r, rIdx) => {
                      const isRowOn = sliceTarget?.kind === 'row' && sliceTarget.idx === rIdx;
                      const isC = rIdx === 2 && !matrixFilled;
                      return (
                        <tr key={r.id} className={isRowOn ? 'is-row-on' : ''}>
                          <th>
                            <button
                              type="button"
                              className={`qm-slice-btn row ${isRowOn ? 'on' : ''}`}
                              onClick={() => handleSlice({ kind: 'row', idx: rIdx })}
                            >
                              <code>X[{rIdx}]</code>
                              <span>{r.label}</span>
                            </button>
                          </th>
                          {[0, 1, 2].map((cIdx) => {
                            const isColOn = sliceTarget?.kind === 'col' && sliceTarget.idx === cIdx;
                            if (isC) {
                              const cellVal = rowCInput[cIdx];
                              return (
                                <td key={cIdx} className={`is-edit ${isColOn ? 'is-col-on' : ''}`}>
                                  <button
                                    type="button"
                                    className={`qm-cell-toggle ${cellVal === 1 ? 'v1' : cellVal === 0 ? 'v0' : ''}`}
                                    onClick={() => toggleRowCCell(cIdx as 0 | 1 | 2)}
                                  >
                                    {cellVal === null ? '?' : cellVal}
                                  </button>
                                </td>
                              );
                            }
                            const val = r.features[cIdx] ? 1 : 0;
                            return (
                              <td
                                key={cIdx}
                                className={`${isColOn ? 'is-col-on' : ''} ${val === 1 ? 'is-one' : ''}`}
                              >
                                {val}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {sliceTarget && (
                  <div className="qm-slice-readout" aria-live="polite">
                    {sliceTarget.kind === 'row' ? (
                      <>
                        <code>X[{sliceTarget.idx}]</code> ={' '}
                        <b>
                          {sliceTarget.idx === 2 && !matrixFilled
                            ? `[${rowCInput.map((v) => (v === null ? '?' : v)).join(', ')}]`
                            : formatVec(ROOMS[sliceTarget.idx].features)}
                        </b>{' '}
                        → 1 mẫu ({ROOMS[sliceTarget.idx].label})
                      </>
                    ) : (
                      <>
                        <code>X[:, {sliceTarget.idx}]</code> ={' '}
                        <b>
                          [
                          {ROOMS.map((r, ri) =>
                            ri === 2 && !matrixFilled
                              ? rowCInput[sliceTarget.idx] ?? '?'
                              : r.features[sliceTarget.idx]
                                ? 1
                                : 0,
                          ).join(', ')}
                          ]
                        </b>{' '}
                        → Cột <b>{FEATURE_META[sliceTarget.idx].name}</b> của 4 phòng
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {phase === 'choice' && (
        <div className="qm-choice-stage">
          <div className="qm-stage-top">
            <b>Ghép thêm Phòng E vào ma trận X</b>
            <span className="qm-shape-pill">
              {clozeState === 'right' ? 'X.shape = (5, 3) ✓' : 'X.shape = (4, 3) + Phòng E'}
            </span>
          </div>

          <div className="qm-choice-split">
            <div className="qm-mini-card is-focus">
              <div className="qm-mini-head">
                <b>Phòng E (mới)</b>
                <span>Thực tế: Chỉ có Tủ</span>
              </div>
              <IsoRoom
                features={[false, false, true]}
                compact
                highlightFeature={clozeVals[1] === '[1, 0, 0]' ? 0 : clozeVals[1] === '[0, 0, 1]' ? 2 : null}
                statusRing={clozeState === 'right' ? 'good' : clozeState === 'wrong' ? 'bad' : 'scan'}
                badge={
                  clozeVals[1] === '[1, 0, 0]'
                    ? 'Nhầm thành Giường!'
                    : clozeVals[1] === '[0, 0, 1]' && clozeVals[2] === '(5, 3)'
                      ? '[0, 0, 1] · Khớp ✓'
                      : 'Thật: [0, 0, 1]'
                }
                badgeTone={
                  clozeVals[1] === '[0, 0, 1]' && clozeVals[2] === '(5, 3)'
                    ? 'good'
                    : clozeVals[1] === '[1, 0, 0]' || clozeVals[2] === '(3, 5)'
                      ? 'bad'
                      : 'warm'
                }
              />
            </div>

            <div className="qm-matrix-preview">
              <table className="qm-matrix compact">
                <thead>
                  <tr>
                    <th>Phòng</th>
                    <th>Giường</th>
                    <th>Bàn</th>
                    <th>Tủ</th>
                  </tr>
                </thead>
                <tbody>
                  {ROOMS.map((r) => (
                    <tr key={r.id}>
                      <th>{r.id}</th>
                      {r.features.map((v, j) => (
                        <td key={j}>{v ? 1 : 0}</td>
                      ))}
                    </tr>
                  ))}
                  {clozeVals[2] === '(3, 5)' ? (
                    <tr className="is-row-bad">
                      <th>E</th>
                      <td colSpan={3}>✕ Đảo thành (3, 5) làm hỏng hàng/cột!</td>
                    </tr>
                  ) : clozeVals[1] === '[1, 0, 0]' ? (
                    <tr className="is-row-bad">
                      <th>E (sai)</th>
                      <td>1 ⚠</td>
                      <td>0</td>
                      <td>0 ⚠</td>
                    </tr>
                  ) : clozeVals[1] === '[0, 0, 1]' ? (
                    <tr className="is-row-good">
                      <th>E ✓</th>
                      <td>0</td>
                      <td>0</td>
                      <td>1 ✓</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          <p className="qm-stage-note">
            Bảng bên trên cập nhật trực tiếp theo những thẻ từ bạn kéo thả ở cột bên phải!
          </p>

          {clozeState === 'right' && (
            <StepSolveCard
              tone="good"
              badge="✓ Đã nối chuẩn vào ma trận X"
              title="Phòng E khớp đúng 100% quy ước [Giường, Bàn, Tủ]"
              summary="Nhờ giữ nguyên thứ tự cột cố định, thêm 1 phòng mới chỉ là nối thêm 1 hàng: `(4, 3) → (5, 3)`."
            />
          )}
        </div>
      )}

      {phase === 'debrief' && !completed && (
        <RecallMatch
          pairs={RECALL_PAIRS}
          matched={matchedTerms}
          onMatch={(id) => {
            const next = [...matchedTerms, id];
            setMatchedTerms(next);
            if (next.length === RECALL_PAIRS.length) {
              setTalkOverride({
                who: 'linh',
                mood: 'wow',
                text: 'Khớp cả ba! Bấm **Hoàn thành bài học** để xem tổng kết nhé.',
              });
            }
          }}
          onMiss={(term) => {
            setSlips((s) => s + 1);
            setTalkOverride({
              who: 'linh',
              mood: 'think',
              text: term
                ? `Nghĩa đó chưa phải của **${term}**. Nhớ lại thao tác vừa làm xem!`
                : 'Chọn một khái niệm ở cột **bên trái** trước đã nhé.',
            });
          }}
        />
      )}

      {phase === 'debrief' && completed && (
        <div className="qm-debrief">
          <span className="qm-eyebrow">Bạn vừa nắm được</span>
          <h2>Biểu diễn dữ liệu · Vector &amp; Ma trận X</h2>

          <VerdictBox
            guess={guess}
            correctGuess={1}
            pickedText={guess !== null ? PREDICT_OPTIONS[guess] : undefined}
            truthText="Đếm tổng đồ vật làm Phòng A (Giường+Tủ) và Phòng C (Giường+Bàn) cùng ra 2, nên máy không phân biệt được."
          />

          <ul className="qm-takeaways">
            <li>
              <b>Vector đặc trưng:</b> mỗi mẫu là một dãy số theo thứ tự cột cố định.
            </li>
            <li>
              <b>Ma trận X shape (n, d):</b> n hàng là số mẫu, d cột là số đặc trưng; không đảo thành (d, n).
            </li>
            <li>
              <b>Chỉ số hàng và cột:</b> X[i] lấy 1 mẫu; X[:, j] lấy 1 đặc trưng trên toàn bộ mẫu.
            </li>
          </ul>

          <div className="qm-formula-box">
            <small>Quy tắc cốt lõi</small>
            <strong>Shape X = (n mẫu, d đặc trưng)</strong>
          </div>

          <div className="qm-teach-box">
            <b>🤖 Ứng dụng vào Mini-LLM của bạn</b>
            <span>
              <RichText text="Mọi [[token chữ|llm_token]] trong Mini-LLM đều được đổi thành 1 dãy số (Embedding vector) giống hệt bảng đặc trưng này trước khi đưa vào mạng tính toán." />
            </span>
          </div>

          <p className="qm-disclaimer">
            Dữ liệu phòng là ví dụ mô phỏng cách biểu diễn; thực tế cần thêm nhiều đặc trưng hơn.
          </p>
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
            <RichText text="Hãy coi mỗi căn phòng (hay mỗi câu văn) như 1 dòng trong bảng Excel gồm các cột Có/Không `(1 / 0)` — chỉ đếm tổng đồ vật sẽ làm mất sạch thông tin món nào đang có." />
          </span>
        </div>
      )}

      {phase === 'intro' && beat < 3 && (
        <div className="qm-beatdots" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <i key={i} className={i <= beat ? 'on' : ''} />
          ))}
        </div>
      )}

      {phase === 'intro' && beat === 3 && (
        <PredictCheckControls
          options={PREDICT_OPTIONS}
          selected={guess}
          checked={guessChecked}
          correctIndex={1}
          truthSummary="Phòng A (Giường + Tủ) và Phòng C (Giường + Bàn) đều có **2 món đồ** nên cùng ra số `2` — máy sẽ tưởng A và C giống nhau!"
          onSelect={setGuess}
        />
      )}

      {phase === 'play' && level === 0 && (
        <div className="qm-feat-controls">
          <span className="qm-lane-h">Đồ vật trong phòng (bấm ở đây hoặc trên hình):</span>
          <div className="qm-feat-btns">
            {FEATURE_META.map((f) => {
              const on = labFeatures[f.idx];
              return (
                <button
                  key={f.idx}
                  type="button"
                  aria-pressed={on}
                  className={`qm-feat-btn ${on ? 'on' : ''}`}
                  onMouseEnter={() => setHoverFeat(f.idx)}
                  onMouseLeave={() => setHoverFeat(null)}
                  onClick={() => handleToggleLab(f.idx)}
                >
                  <span className="qm-feat-ic">{f.icon}</span>
                  <span>
                    <b>{f.name}</b>
                    <small>{f.short}</small>
                  </span>
                  <strong className="qm-bit">{on ? '1 · Có' : '0 · Không'}</strong>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === 'play' && level === 1 && (
        <div className="qm-seg" role="radiogroup" aria-label="Chọn cách ghi dữ liệu">
          <span className="qm-lane-h">Chọn cách ghi thông tin rồi chạy quét:</span>
          {(
            [
              ['bed', '1. Chỉ hỏi có Giường'],
              ['count', '2. Đếm tổng số đồ'],
              ['vector', '3. Vector [Giường, Bàn, Tủ]'],
            ] as [EncoderMode, string][]
          ).map(([mode, title]) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={encMode === mode}
              onClick={() => {
                clearScanTimers();
                setScanTick(4);
                setEncMode(mode);
                setScannedMode(null);
                setTalkOverride(null);
              }}
            >
              {title}
            </button>
          ))}
        </div>
      )}

      {phase === 'play' && level === 2 && (
        <div className="qm-panel-note">
          {!matrixFilled ? (
            <>
              <b>Bước 1:</b> Nhìn <b>Phòng C</b> bên trái rồi bấm các ô <code>?</code> ở hàng <code>X[2]</code> để điền đủ vector.
            </>
          ) : !slicedCol1 ? (
            <>
              <b>Bước 2:</b> Bấm tiêu đề cột <code>X[:, 1]</code> trên bảng để soi mọi phòng có bàn làm việc.
            </>
          ) : (
            <>
              <b>Tuyệt vời:</b> Bạn có thể bấm bất kỳ hàng <code>X[i]</code> hay cột <code>X[:, j]</code> nào để xem tương tác 2 chiều.
            </>
          )}
        </div>
      )}

      {phase === 'choice' && (
        <>
          <div className="qm-teach-box">
            <b>Gợi ý từ bảng bên trái</b>
            <span>
              • Nhìn tiêu đề 3 cột trên bảng: nếu đảo thứ tự đồ vật, bit `1` sẽ nhảy nhầm cột ngay!
              <br />• Ma trận đang có 4 hàng × 3 cột — thêm Phòng E (1 hàng mới) thì cặp `(hàng, cột)` đổi thành gì?
            </span>
          </div>
          <ClozeChallenge
            spec={CHOICE_CLOZE}
            values={clozeVals}
            onChange={(next) => {
              setClozeVals(next);
              if (clozeState !== 'right') setClozeState('idle');
            }}
            checkedState={clozeState}
            shaking={clozeShake}
          />
        </>
      )}

      {phase === 'debrief' && completed && (
        <div className="qm-debrief-side">
          <div className="qm-stars">
            <b>{'★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars)}</b>
            <span>{stars === 3 ? 'Không sai lần nào' : `Số lần nhầm: ${slips}`}</span>
          </div>
          <div className="qm-before-after">
            <div>
              <small>Trước: Chưa số hóa</small>
              <IsoRoom features={[true, false, true]} compact badge="?" badgeTone="plain" />
            </div>
            <div>
              <small>Sau: Vector hóa</small>
              <IsoRoom features={[true, false, true]} compact badge="[1, 0, 1]" badgeTone="good" statusRing="good" />
            </div>
          </div>
        </div>
      )}
    </>
  );

  const actionsNode = (
    <>
      {phase === 'intro' && (
        <PredictActions
          beat={beat}
          predictBeat={3}
          guess={guess}
          guessChecked={guessChecked}
          onNextBeat={() => setBeat((b) => b + 1)}
          onJumpPredict={() => setBeat(3)}
          onCheckGuess={() => setGuessChecked(true)}
          onEnterPlay={() => goPhase('play')}
          onReplay={() => {
            setBeat(0);
            setGuessChecked(false);
          }}
        />
      )}

      {phase === 'play' && level === 0 && (
        <>
          {m1Done ? (
            <button
              type="button"
              className="qm-btn primary"
              onClick={() => {
                setLevel(1);
                setTalkOverride(null);
              }}
            >
              Sang thử thách 2 →
            </button>
          ) : (
            <button
              type="button"
              className="qm-btn ghost"
              onClick={() => {
                setLabFeatures([false, false, false]);
                setHoverFeat(null);
              }}
            >
              Dọn trống phòng
            </button>
          )}
        </>
      )}

      {phase === 'play' && level === 1 && (
        <>
          <button
            type="button"
            className={`qm-btn ${m2Done ? '' : 'primary'}`}
            disabled={scanTick < 4}
            onClick={runScanner}
          >
            ▶ Chạy máy quét
          </button>
          {m2Done && (
            <button
              type="button"
              className="qm-btn primary"
              onClick={() => {
                setLevel(2);
                setTalkOverride(null);
              }}
            >
              Sang thử thách 3 →
            </button>
          )}
        </>
      )}

      {phase === 'play' && level === 2 && (
        <>
          {!matrixFilled && (
            <button
              type="button"
              className="qm-btn primary"
              disabled={rowCInput.some((v) => v === null)}
              onClick={verifyRowC}
            >
              ✓ Kiểm tra hàng C
            </button>
          )}
          {m3Done && (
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
          <button type="button" className="qm-btn primary" onClick={() => onSelectLesson('ml02')}>
            Bài tiếp: ML02 →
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
      lessonCode="ml01"
      lessonTitle="Dữ liệu & Vector"
      phase={phase}
      onPhaseChange={goPhase}
      onSelectLesson={onSelectLesson}
      onBack={back}
      slips={slips}
      missionsCompleted={completedMissions}
      missionsTotal={3}
      contextTag={contextInfo.tag}
      contextText={contextInfo.text}
      missions={
        phase === 'play'
          ? [
              { ok: m1Done, label: 'Tạo [0, 1, 0] và [1, 0, 1] trong phòng' },
              { ok: m2Done, label: 'Chạy máy quét tách đủ 4/4 phòng' },
              { ok: m3Done, label: 'Điền Phòng C và soi cột X[:, 1]' },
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
