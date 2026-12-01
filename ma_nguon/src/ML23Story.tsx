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

interface Pt {
  id: string;
  x: number;
  y: number;
  lx?: number;
  ly?: number;
  anchor?: 'start' | 'end' | 'middle';
}

const POINTS: Pt[] = [
  { id: 'P1', x: 1, y: 2, lx: -12, ly: 5, anchor: 'end' },
  { id: 'P2', x: 2, y: 1, lx: 12, ly: 12, anchor: 'start' },
  { id: 'P3', x: 2, y: 3, lx: 12, ly: -10, anchor: 'start' },
  { id: 'P4', x: 3, y: 2, lx: 12, ly: 14, anchor: 'start' },
  { id: 'P5', x: 7, y: 7, lx: -13, ly: 6, anchor: 'end' },
  { id: 'P6', x: 8, y: 6, lx: 12, ly: 12, anchor: 'start' },
  { id: 'P7', x: 9, y: 8, lx: 12, ly: -8, anchor: 'start' },
  { id: 'P8', x: 8, y: 9, lx: -12, ly: -10, anchor: 'end' },
];

const GOOD_INIT: [Pt, Pt] = [
  { id: 'C1', x: 5.2, y: 3.0 },
  { id: 'C2', x: 4.2, y: 6.5 },
];

const LOCAL_MIN_INIT: [Pt, Pt] = [
  { id: 'C1', x: 0.5, y: 9.5 },
  { id: 'C2', x: 5.0, y: 5.0 },
];

const PREDICT_OPTIONS = [
  'Tăng gấp đôi SSE',
  'Không đổi giá trị SSE',
  'Chỉ đổi khi cân bằng',
];

const CHOICE_CLOZE: ClozeSpec = {
  parts: [
    'Mỗi vòng Lloyd lặp hai bước: gán từng điểm vào ',
    { slot: 0 },
    ', rồi dời tâm về ',
    { slot: 1 },
    '. Nếu một cụm bị rỗng thì giữ nguyên ',
    { slot: 2 },
    '.',
  ],
  bank: ['tâm gần nhất', 'tâm xa nhất', 'trung bình các điểm', 'điểm biên ngoài', 'tâm cũ của cụm'],
  answers: ['tâm gần nhất', 'trung bình các điểm', 'tâm cũ của cụm'],
};

const RECALL_PAIRS: RecallPair[] = [
  { id: 0, term: 'Assignment', meaning: 'Gán mỗi điểm dữ liệu về tâm cụm có khoảng cách nhỏ nhất' },
  { id: 1, term: 'Centroid update', meaning: 'Dời tâm cụm về tọa độ trung bình của các điểm trong cụm' },
  { id: 2, term: 'SSE', meaning: 'Tổng bình phương khoảng cách từ các điểm tới tâm cụm của nó' },
];

const CLUSTER_COLORS = ['#6e4bc4', '#d65a22', '#1d6f5c', '#2b7de9', '#b8860b'];

const ELBOW_POINTS: { x: number; y: number }[] = (() => {
  const centers: [number, number][] = [
    [2.2, 2.3],
    [7.8, 2.4],
    [4.9, 7.9],
  ];
  const out: { x: number; y: number }[] = [];
  for (let c = 0; c < centers.length; c++) {
    for (let j = 0; j < 10; j++) {
      const s1 = Math.sin((c * 13 + j + 1) * 19.37) * 4375.5;
      const s2 = Math.cos((c * 17 + j + 3) * 23.11) * 4375.5;
      const dx = (s1 - Math.floor(s1) - 0.5) * 2.1;
      const dy = (s2 - Math.floor(s2) - 0.5) * 2.1;
      out.push({
        x: Math.max(0.5, Math.min(9.5, centers[c][0] + dx)),
        y: Math.max(0.5, Math.min(9.5, centers[c][1] + dy)),
      });
    }
  }
  return out;
})();

function solveDeterministicKMeans(k: number) {
  const initSeeds: [number, number][] = [
    [5.0, 5.0],
    [2.0, 2.0],
    [8.0, 2.5],
    [4.9, 8.0],
    [1.8, 3.2],
  ];
  let cents = initSeeds.slice(0, k).map(([x, y]) => ({ x, y }));
  if (k === 2) {
    cents = [
      { x: 2.2, y: 2.3 },
      { x: 6.5, y: 5.2 },
    ];
  } else if (k >= 3) {
    cents = [
      { x: 2.2, y: 2.3 },
      { x: 7.8, y: 2.4 },
      { x: 4.9, y: 7.9 },
      { x: 1.5, y: 2.9 },
      { x: 8.3, y: 1.8 },
    ].slice(0, k);
  }
  let assign = ELBOW_POINTS.map(() => 0);
  for (let it = 0; it < 12; it++) {
    assign = ELBOW_POINTS.map((p) => {
      let best = 0;
      let bestD = Infinity;
      cents.forEach((c, ci) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = ci;
        }
      });
      return best;
    });
    cents = cents.map((old, ci) => {
      const mem = ELBOW_POINTS.filter((_, i) => assign[i] === ci);
      if (!mem.length) return old;
      return {
        x: mem.reduce((s, p) => s + p.x, 0) / mem.length,
        y: mem.reduce((s, p) => s + p.y, 0) / mem.length,
      };
    });
  }
  const inertia = ELBOW_POINTS.reduce((sum, p, i) => {
    const c = cents[assign[i]];
    return sum + (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
  }, 0);
  return { assign, cents, inertia };
}

const ELBOW_SERIES = [1, 2, 3, 4, 5].map((k) => ({ k, ...solveDeterministicKMeans(k) }));

function nearestCentroid(p: Pt, centroids: [Pt, Pt]): 0 | 1 {
  const d0 = Math.hypot(p.x - centroids[0].x, p.y - centroids[0].y);
  const d1 = Math.hypot(p.x - centroids[1].x, p.y - centroids[1].y);
  return d0 <= d1 ? 0 : 1;
}

export default function ML23Story({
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

  const [centroids, setCentroids] = useState<[Pt, Pt]>(GOOD_INIT);
  const [prevCentroids, setPrevCentroids] = useState<[Pt, Pt] | null>(null);
  const [draggingCentroid, setDraggingCentroid] = useState<0 | 1 | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [assignments, setAssignments] = useState<(0 | 1 | null)[]>(POINTS.map(() => null));
  const [didAssign, setDidAssign] = useState(false);
  const [didUpdate, setDidUpdate] = useState(false);
  const [converged, setConverged] = useState(false);
  const [sawLocalMin, setSawLocalMin] = useState(false);
  const [playMode, setPlayMode] = useState<'lloyd' | 'elbow'>('lloyd');
  const [elbowK, setElbowK] = useState<number>(1);
  const [triedElbow, setTriedElbow] = useState(false);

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

  const sseOf = (assigns: (0 | 1 | null)[], cents: [Pt, Pt]) =>
    POINTS.reduce((sum, p, i) => {
      const g = assigns[i];
      if (g === null) return sum;
      const c = cents[g];
      return sum + (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
    }, 0);

  const sse = useMemo(() => sseOf(assignments, centroids), [assignments, centroids]);

  function goPhase(next: StoryPhase) {
    setPhase(next);
    setTalkOverride(null);
  }

  function stepAssign() {
    setPrevCentroids(null);
    const nextAssign = POINTS.map((p) => nearestCentroid(p, centroids));
    const unchanged = nextAssign.every((v, i) => v === assignments[i]);
    setAssignments(nextAssign);
    setDidAssign(true);
    if (didUpdate && unchanged) {
      setConverged(true);
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Không điểm nào đổi cụm nữa — thuật toán **hội tụ** rồi! Giờ thử bấm **⚠ Thử tâm lệch** để xem bẫy cực tiểu địa phương.',
      });
    } else {
      setTalkOverride({
        who: 'ban',
        mood: 'happy',
        text: 'Mỗi điểm đã nối dây về tâm gần nhất! Giờ bấm **2. Dời tâm về trung bình** để xem hai dấu `×` trượt vào giữa cụm.',
      });
    }
  }

  function stepUpdate() {
    const nextCentroids = [0, 1].map((k) => {
      const members = POINTS.filter((_, i) => assignments[i] === k);
      if (!members.length) return centroids[k];
      return {
        id: centroids[k].id,
        x: members.reduce((s, p) => s + p.x, 0) / members.length,
        y: members.reduce((s, p) => s + p.y, 0) / members.length,
      };
    }) as [Pt, Pt];

    const moved =
      Math.hypot(nextCentroids[0].x - centroids[0].x, nextCentroids[0].y - centroids[0].y) > 0.01 ||
      Math.hypot(nextCentroids[1].x - centroids[1].x, nextCentroids[1].y - centroids[1].y) > 0.01;

    setPrevCentroids(centroids);
    setCentroids(nextCentroids);
    setDidUpdate(true);

    if (!moved) {
      setConverged(true);
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Hai tâm không nhúc nhích nữa — **hội tụ** hoàn toàn!',
      });
    } else {
      const newSse = sseOf(assignments, nextCentroids);
      setTalkOverride({
        who: 'linh',
        mood: 'happy',
        text: `Hai tâm đã trượt về trung bình cụm, kéo **SSE giảm xuống \`${newSse.toFixed(1)}\`**! Bấm **1. Gán điểm vào tâm** lần nữa để kiểm tra hội tụ.`,
      });
    }
  }

  function tryBadInit() {
    setPrevCentroids(null);
    setCentroids(LOCAL_MIN_INIT);
    const badAssign = POINTS.map((p) => nearestCentroid(p, LOCAL_MIN_INIT));
    const badSse = sseOf(badAssign, LOCAL_MIN_INIT);
    setAssignments(badAssign);
    setDidAssign(true);
    setSawLocalMin(true);
    setTalkOverride({
      who: 'linh',
      mood: 'worry',
      text: `Ối! Đặt Tâm 1 quá xa góc trên trái làm **Cụm 1 bị rỗng (0 điểm)** → cụm rỗng phải **giữ nguyên tâm cũ** và **SSE vọt lên \`${badSse.toFixed(1)}\`**!`,
    });
  }

  function resetGoodInit() {
    setPrevCentroids(null);
    setCentroids(GOOD_INIT);
    setAssignments(POINTS.map(() => null));
    setDidAssign(false);
    setDidUpdate(false);
    setConverged(false);
    setInspectedId(null);
    setTalkOverride({
      who: 'ban',
      mood: 'happy',
      text: 'Đã đặt lại hai tâm khởi tạo hợp lý. Bấm **1. Gán điểm** rồi **2. Dời tâm** để xem SSE hạ xuống **`11.0`**!',
    });
  }

  function checkCloze() {
    const ok = CHOICE_CLOZE.answers.every((ans, i) => clozeVals[i] === ans);
    if (ok) {
      setClozeState('right');
      setTalkOverride({
        who: 'linh',
        mood: 'wow',
        text: 'Chuẩn luôn! Vòng lặp Lloyd luôn xen kẽ gán cụm và cập nhật tâm trung bình.',
      });
    } else {
      setClozeState('wrong');
      setSlips((s) => s + 1);
      setClozeShake(true);
      window.setTimeout(() => setClozeShake(false), 300);
      setTalkOverride({
        who: 'linh',
        mood: 'worry',
        text: 'Nhớ lại 2 bước trên bản đồ phân cụm và điều xảy ra với Tâm 1 khi bị rỗng điểm nhé!',
      });
    }
  }

  function resetAll() {
    setPhase('intro');
    setBeat(0);
    setGuess(null);
    setGuessChecked(false);
    setSlips(0);
    setPrevCentroids(null);
    setCentroids(GOOD_INIT);
    setAssignments(POINTS.map(() => null));
    setDidAssign(false);
    setDidUpdate(false);
    setConverged(false);
    setSawLocalMin(false);
    setPlayMode('lloyd');
    setElbowK(1);
    setTriedElbow(false);
    setInspectedId(null);
    setClozeVals([null, null, null]);
    setClozeState('idle');
    setMatchedTerms([]);
    setCompleted(false);
    setTalkOverride(null);
  }

  const m1 = didAssign && didUpdate;
  const m2 = converged;
  const m3 = sawLocalMin;
  const doneCount = [m1, m2, m3].filter(Boolean).length;
  const stars = slips === 0 ? 3 : slips <= 2 ? 2 : 1;

  // Map (0..10) -> SVG (560 x 330) with clean margin on all edges
  const W = 560;
  const H = 330;
  const sx = (v: number) => 62 + (v / 10) * 432;
  const sy = (v: number) => 286 - (v / 10) * 246;

  function dragCentroidFromPointer(idx: 0 | 1, clientX: number, clientY: number) {
    if (!svgRef.current) return;
    const { x: px, y: py } = clientToSvg(svgRef.current, clientX, clientY, W, H);
    const nx = Math.max(0, Math.min(10, Math.round(((px - 62) / 432) * 100) / 10));
    const ny = Math.max(0, Math.min(10, Math.round(((286 - py) / 246) * 100) / 10));
    const nextCentroids = centroids.map((c, ci) => (ci === idx ? { ...c, x: nx, y: ny } : c)) as [Pt, Pt];
    setPrevCentroids(null);
    setCentroids(nextCentroids);
    const nextAssign = POINTS.map((p) => nearestCentroid(p, nextCentroids));
    setAssignments(nextAssign);
    setDidAssign(true);
    const c0Count = nextAssign.filter((a) => a === 0).length;
    const c1Count = nextAssign.filter((a) => a === 1).length;
    if (c0Count === 0 || c1Count === 0) {
      setSawLocalMin(true);
    }
  }

  function inspectPoint(p: Pt) {
    setInspectedId(p.id);
    const d0 = Math.hypot(p.x - centroids[0].x, p.y - centroids[0].y);
    const d1 = Math.hypot(p.x - centroids[1].x, p.y - centroids[1].y);
    const winner = d0 <= d1 ? 'Tâm 1 (Tím)' : 'Tâm 2 (Cam)';
    setTalkOverride({
      who: 'ban',
      mood: 'think',
      text: `Điểm **${p.id} (${p.x}, ${p.y})**: cách Tâm 1 = \`${d0.toFixed(2)}\`, cách Tâm 2 = \`${d1.toFixed(2)}\` → gần **${winner}** hơn!`,
    });
  }

  const inspectedPt = POINTS.find((p) => p.id === inspectedId) || null;

  const contextInfo = useMemo(() => {
    if (phase === 'intro') {
      return beat < 2
        ? { tag: 'CHUYỆN VỪA RỒI', text: '8 căn nhà chưa có nhãn; máy tự gom thành 2 cụm gần nhau qua vòng lặp Lloyd.' }
        : { tag: 'ĐOÁN TRƯỚC', text: 'Chọn đáp án rồi bấm Kiểm tra xem đổi tên 2 cụm có làm đổi SSE không.' };
    }
    if (phase === 'play') {
      return { tag: 'VIỆC BÂY GIỜ', text: 'Chạy luân phiên Gán điểm → Dời tâm tới hội tụ, rồi thử Tâm lệch để thấy cụm rỗng.' };
    }
    if (phase === 'choice') {
      return { tag: 'ĐẾN LƯỢT QUYẾT', text: 'Kéo thả thẻ từ để hoàn chỉnh hai bước của vòng lặp Lloyd.' };
    }
    return { tag: 'VỪA XONG', text: completed ? 'Đã xong bài ML23 · K-Means.' : 'Ghép 3 khái niệm vừa học.' };
  }, [phase, beat, completed]);

  const dialogue = useMemo((): { who: 'linh' | 'ban'; mood: Mood; text: string } => {
    if (talkOverride) return talkOverride;
    if (phase === 'intro') {
      if (beat === 0) {
        return {
          who: 'linh',
          mood: 'think',
          text: 'Lần này mình có 8 căn nhà **chưa hề có nhãn**. Nhìn bản đồ thì thấy chia làm 2 khu rõ rệt — làm sao máy tự gom cụm?',
        };
      }
      if (beat === 1) {
        return {
          who: 'ban',
          mood: 'happy',
          text: '**K-Means** thả 2 **tâm cụm (centroid)** rồi lặp đi lặp lại 2 bước: gán điểm về tâm gần nhất, rồi dời tâm về trung bình cụm!',
        };
      }
      return {
        who: 'linh',
        mood: 'think',
        text: 'Đoán trước: nếu chỉ **đổi tên Cụm Tím ↔ Cụm Cam** (cùng hoán đổi tên hai tâm), tổng sai số **SSE** có đổi không?',
      };
    }
    if (phase === 'play') {
      if (playMode === 'elbow') {
        return {
          who: 'ban',
          mood: elbowK === 3 ? 'wow' : 'happy',
          text:
            elbowK === 3
              ? 'Đúng khớp **3 cụm tự nhiên (`k = 3`)**! Nhìn đường cong dưới thấy `Inertia` gập khuỷu tay rất gắt ở ngay `k = 3`.'
              : 'Thử bấm lần lượt `k = 1 → 5` để xem độ dốc giảm **Inertia** gập lại ở điểm khuỷu tay (`Elbow`) nào nhé!',
        };
      }
      return {
        who: 'linh',
        mood: 'think',
        text: 'Bắt đầu vòng Lloyd: bấm **1. Gán điểm vào tâm**, rồi **2. Dời tâm về trung bình** để theo dõi dây nối và `SSE`!',
      };
    }
    if (phase === 'choice') {
      return {
        who: 'linh',
        mood: 'think',
        text: 'Kéo thả các thẻ từ để hoàn chỉnh quy tắc của thuật toán K-Means.',
      };
    }
    return completed
      ? { who: 'linh', mood: 'wow', text: 'Tuyệt vời! Bạn đã tự chạy vòng Lloyd và thấy tận mắt bẫy cực tiểu địa phương.' }
      : { who: 'linh', mood: 'think', text: 'Ghép 3 khái niệm vừa dùng trước khi chốt bài nhé.' };
  }, [talkOverride, phase, beat, completed, playMode, elbowK]);

  const activeElbow = ELBOW_SERIES[elbowK - 1] || ELBOW_SERIES[0];
  const maxInertia = ELBOW_SERIES[0].inertia || 1;

  const stageNode = (
    <>
      {phase === 'play' && (
        <div className="qm-subtabs" role="tablist" aria-label="Chế độ mô phỏng K-Means">
          <button
            type="button"
            role="tab"
            aria-selected={playMode === 'lloyd'}
            className={`qm-subtab ${playMode === 'lloyd' ? 'on' : ''}`}
            onClick={() => {
              setPlayMode('lloyd');
              setTalkOverride(null);
            }}
          >
            1. Vòng Lloyd &amp; Tâm lệch (k=2)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={playMode === 'elbow'}
            className={`qm-subtab ${playMode === 'elbow' ? 'on' : ''}`}
            onClick={() => {
              setPlayMode('elbow');
              setTalkOverride(null);
            }}
          >
            2. Chọn k (Elbow Inertia)
          </button>
        </div>
      )}

      {phase === 'play' && playMode === 'elbow' && (
        <>
          <div className="qm-stage-top">
            <b>Chọn số cụm k trên 30 điểm dữ liệu</b>
            <span className="qm-shape-pill">Inertia = {activeElbow.inertia.toFixed(1)}</span>
          </div>

          <svg
            className="qm-chart-svg"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={`Phân cụm 30 điểm với k=${elbowK}`}
          >
            {[0, 2, 4, 6, 8, 10].map((v) => (
              <g key={v}>
                <line x1={sx(0)} y1={sy(v)} x2={sx(10)} y2={sy(v)} stroke="var(--line)" strokeDasharray="3 4" />
                <line x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(10)} stroke="var(--line)" strokeDasharray="3 4" />
                <text x={sx(0) - 10} y={sy(v) + 5} textAnchor="end" className="qm-tick-label">
                  {v}
                </text>
                <text x={sx(v)} y={sy(0) + 20} textAnchor="middle" className="qm-tick-label">
                  {v}
                </text>
              </g>
            ))}

            {ELBOW_POINTS.map((p, i) => {
              const cIdx = activeElbow.assign[i] ?? 0;
              const col = CLUSTER_COLORS[cIdx % CLUSTER_COLORS.length];
              const cen = activeElbow.cents[cIdx];
              return (
                <g key={i}>
                  <line
                    x1={sx(p.x)}
                    y1={sy(p.y)}
                    x2={sx(cen.x)}
                    y2={sy(cen.y)}
                    stroke={col}
                    strokeWidth="1.2"
                    opacity="0.35"
                  />
                  <circle cx={sx(p.x)} cy={sy(p.y)} r="5.5" fill={col} stroke="var(--surface)" strokeWidth="1.6" />
                </g>
              );
            })}

            {activeElbow.cents.map((c, ci) => {
              const col = CLUSTER_COLORS[ci % CLUSTER_COLORS.length];
              return (
                <g key={`ec-${ci}`} transform={`translate(${sx(c.x)}, ${sy(c.y)})`}>
                  <circle r="11" fill="var(--surface)" stroke={col} strokeWidth="3" />
                  <path d="M-4.5 -4.5l9 9m0 -9l-9 9" stroke={col} strokeWidth="2.8" />
                </g>
              );
            })}
          </svg>

          <div className="qm-elbow-row">
            <b>Chọn giá trị k:</b>
            {[1, 2, 3, 4, 5].map((kVal) => (
              <button
                key={kVal}
                type="button"
                className={`qm-k-btn ${elbowK === kVal ? 'on' : ''}`}
                onClick={() => {
                  setElbowK(kVal);
                  setTriedElbow(true);
                }}
              >
                k = {kVal}
              </button>
            ))}
          </div>

          <svg className="qm-chart-svg is-secondary" viewBox="0 0 540 165" role="img" aria-label="Đồ thị Elbow Inertia theo k">
            {[0, 0.5, 1].map((f) => {
              const y = 22 + (1 - f) * 102;
              return (
                <g key={f}>
                  <line x1="64" y1={y} x2="508" y2={y} stroke="var(--line)" />
                  <text x="56" y={y + 4} textAnchor="end" className="qm-tick-label">
                    {Math.round(maxInertia * f)}
                  </text>
                </g>
              );
            })}
            <path
              d={ELBOW_SERIES.map((item, idx) => {
                const x = 90 + idx * 96;
                const y = 22 + (1 - item.inertia / maxInertia) * 102;
                return `${idx === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`;
              }).join(' ')}
              fill="none"
              stroke="var(--brand)"
              strokeWidth="3"
            />
            {ELBOW_SERIES.map((item, idx) => {
              const x = 90 + idx * 96;
              const y = 22 + (1 - item.inertia / maxInertia) * 102;
              const isCur = item.k === elbowK;
              return (
                <g key={item.k}>
                  <circle
                    cx={x}
                    cy={y}
                    r={isCur ? 8 : 5}
                    fill={isCur ? 'var(--accent)' : 'var(--brand)'}
                    stroke="var(--surface)"
                    strokeWidth="2"
                  />
                  <text x={x} y="148" textAnchor="middle" className="qm-tick-label">
                    k={item.k}
                  </text>
                  {isCur && (
                    <text x={x} y={Math.max(15, y - 12)} textAnchor="middle" className="qm-pt-label">
                      {item.inertia.toFixed(0)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {triedElbow && (
            <StepSolveCard
              tone={elbowK === 3 ? 'good' : 'info'}
              badge={elbowK === 3 ? '✓ Điểm khuỷu tay (k = 3)' : '💡 So sánh mức giảm Inertia'}
              title={
                elbowK === 3
                  ? 'Từ k = 3 trở đi, Inertia giảm chậm lại rõ rệt (Elbow Method)'
                  : `Đang ở k = ${elbowK}: thử k = 3 để thấy góc gập khuỷu tay`
              }
              summary={`Khi \`k\` tăng từ 1 → 2 → 3, Inertia sụt cực mạnh (\`${ELBOW_SERIES[0].inertia.toFixed(0)}\` → \`${ELBOW_SERIES[1].inertia.toFixed(0)}\` → \`${ELBOW_SERIES[2].inertia.toFixed(0)}\`). Tăng tiếp \`k = 4, 5\` chỉ giảm lặt vặt trong nội bộ cụm thật.`}
            />
          )}
        </>
      )}

      {((phase === 'play' && playMode === 'lloyd') || phase === 'intro' || phase === 'choice') && (
        <>
          <div className="qm-stage-top">
            <b>Bản đồ phân cụm K-Means (k = 2)</b>
            <span className="qm-shape-pill">
              {assignments.every((a) => a === null) ? 'Chưa gán cụm' : `SSE = ${sse.toFixed(1)}`}
            </span>
          </div>

          {phase === 'play' && (
            <span className="qm-drag-hint">✋ Kéo trực tiếp Tâm 1 / Tâm 2 (hoặc bấm 1 điểm để so khoảng cách)</span>
          )}

          <svg
            ref={svgRef}
            className={`qm-chart-svg ${phase === 'play' ? 'is-interactive' : ''}`}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Bản đồ phân cụm K-Means"
            onPointerMove={(e) => {
              if (draggingCentroid !== null && phase === 'play') {
                dragCentroidFromPointer(draggingCentroid, e.clientX, e.clientY);
              }
            }}
            onPointerUp={() => setDraggingCentroid(null)}
            onPointerCancel={() => setDraggingCentroid(null)}
          >
            <defs>
              <clipPath id="ml23-plot-clip">
                <rect x={sx(0) - 2} y={sy(10) - 2} width={sx(10) - sx(0) + 4} height={sy(0) - sy(10) + 4} />
              </clipPath>
            </defs>

            {[0, 2, 4, 6, 8, 10].map((v) => (
              <g key={v}>
                <line x1={sx(0)} y1={sy(v)} x2={sx(10)} y2={sy(v)} stroke="var(--line)" strokeDasharray="3 4" />
                <line x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(10)} stroke="var(--line)" strokeDasharray="3 4" />
                <text x={sx(0) - 10} y={sy(v) + 5} textAnchor="end" className="qm-tick-label">
                  {v}
                </text>
                <text x={sx(v)} y={sy(0) + 20} textAnchor="middle" className="qm-tick-label">
                  {v}
                </text>
              </g>
            ))}
            <text x={(sx(0) + sx(10)) / 2} y={H - 8} textAnchor="middle" className="qm-axis-label">
              Đặc trưng 1
            </text>

            {/* Assignment lines */}
            {POINTS.map((p, i) => {
              const g = assignments[i];
              if (g === null) return null;
              const c = centroids[g];
              return (
                <line
                  key={`ln-${p.id}`}
                  x1={sx(p.x)}
                  y1={sy(p.y)}
                  x2={sx(c.x)}
                  y2={sy(c.y)}
                  stroke={g === 0 ? 'var(--purple)' : 'var(--accent)'}
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  opacity="0.65"
                />
              );
            })}

            {/* Inspected point distance comparison lines */}
            {inspectedPt && phase === 'play' && (
              <g>
                <line
                  x1={sx(inspectedPt.x)}
                  y1={sy(inspectedPt.y)}
                  x2={sx(centroids[0].x)}
                  y2={sy(centroids[0].y)}
                  stroke="var(--purple)"
                  strokeWidth="2.5"
                />
                <line
                  x1={sx(inspectedPt.x)}
                  y1={sy(inspectedPt.y)}
                  x2={sx(centroids[1].x)}
                  y2={sy(centroids[1].y)}
                  stroke="var(--accent)"
                  strokeWidth="2.5"
                />
              </g>
            )}

            {/* Old centroid ghost + movement trail after Update step */}
            {prevCentroids &&
              prevCentroids.map((oldC, idx) => {
                const curC = centroids[idx];
                const dist = Math.hypot(curC.x - oldC.x, curC.y - oldC.y);
                if (dist < 0.05) return null;
                return (
                  <g key={`old-${idx}`} opacity="0.55">
                    <line
                      x1={sx(oldC.x)}
                      y1={sy(oldC.y)}
                      x2={sx(curC.x)}
                      y2={sy(curC.y)}
                      stroke={idx === 0 ? 'var(--purple)' : 'var(--accent)'}
                      strokeWidth="2.2"
                      strokeDasharray="3 3"
                    />
                    <circle cx={sx(oldC.x)} cy={sy(oldC.y)} r="8" fill="var(--surface)" stroke="var(--ink-3)" strokeWidth="1.5" />
                    <path d={`M${sx(oldC.x) - 4} ${sy(oldC.y) - 4}l8 8m0 -8l-8 8`} stroke="var(--ink-3)" strokeWidth="2" />
                  </g>
                );
              })}

            {/* Points with smart non-overlapping label positions */}
            {POINTS.map((p, i) => {
              const g = assignments[i];
              const fill = g === null ? 'var(--ink-3)' : g === 0 ? 'var(--purple)' : 'var(--accent)';
              const isInspected = inspectedId === p.id;
              return (
                <g
                  key={p.id}
                  style={{ cursor: phase === 'play' ? 'pointer' : 'default' }}
                  onClick={() => phase === 'play' && inspectPoint(p)}
                >
                  <circle cx={sx(p.x)} cy={sy(p.y)} r="15" fill="transparent" />
                  {isInspected && (
                    <circle cx={sx(p.x)} cy={sy(p.y)} r="13" fill="none" stroke="var(--brand)" strokeWidth="2.5" />
                  )}
                  <circle cx={sx(p.x)} cy={sy(p.y)} r="8" fill={fill} stroke="var(--surface)" strokeWidth="2.5" />
                  <text
                    x={sx(p.x) + (p.lx ?? 11)}
                    y={sy(p.y) + (p.ly ?? -8)}
                    textAnchor={p.anchor ?? 'start'}
                    className="qm-tick-label"
                  >
                    ({p.x},{p.y})
                  </text>
                </g>
              );
            })}

            {/* Centroids */}
            {centroids.map((c, idx) => {
              const isDrag = draggingCentroid === idx;
              const labelOnLeft = c.x > 7.5;
              return (
                <g
                  key={c.id}
                  className={phase === 'play' ? `qm-drag-pt ${isDrag ? 'is-dragging' : ''}` : undefined}
                  transform={`translate(${sx(c.x)} ${sy(c.y)})`}
                  onPointerDown={
                    phase === 'play'
                      ? (e) => {
                          e.preventDefault();
                          try {
                            e.currentTarget.setPointerCapture(e.pointerId);
                          } catch {
                            /* ignore */
                          }
                          setDraggingCentroid(idx as 0 | 1);
                        }
                      : undefined
                  }
                >
                  <circle r="22" fill="transparent" />
                  {isDrag && (
                    <circle
                      r="18"
                      fill="none"
                      stroke={idx === 0 ? 'var(--purple)' : 'var(--accent)'}
                      strokeWidth="2"
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle
                    r={isDrag ? 14 : 12}
                    fill="var(--surface)"
                    stroke={idx === 0 ? 'var(--purple)' : 'var(--accent)'}
                    strokeWidth="3"
                  />
                  <path
                    d="M-5.5 -5.5l11 11m0 -11l-11 11"
                    stroke={idx === 0 ? 'var(--purple)' : 'var(--accent)'}
                    strokeWidth="3"
                  />
                  <text
                    x={labelOnLeft ? -14 : 14}
                    y={idx === 0 ? -13 : -14}
                    textAnchor={labelOnLeft ? 'end' : 'start'}
                    className="qm-pt-label"
                  >
                    Tâm {idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="qm-stat-row">
            <div className="qm-stat-tile">
              <small>Tâm 1 (Tím)</small>
              <b>
                ({centroids[0].x.toFixed(1)}, {centroids[0].y.toFixed(1)})
              </b>
            </div>
            <div className="qm-stat-tile">
              <small>Tâm 2 (Cam)</small>
              <b>
                ({centroids[1].x.toFixed(1)}, {centroids[1].y.toFixed(1)})
              </b>
            </div>
            <div className={`qm-stat-tile ${converged && !sawLocalMin ? 'good' : sse > 30 ? 'bad' : ''}`}>
              <small>Tổng bình phương SSE</small>
              <b>{assignments.every((a) => a === null) ? '—' : sse.toFixed(1)}</b>
            </div>
          </div>

          {phase === 'play' && doneCount === 3 && (
            <StepSolveCard
              tone="good"
              badge="✓ Hoàn thành vòng Lloyd"
              title="Thấy rõ cả hội tụ tốt (SSE = 11.0) lẫn bẫy cụm rỗng"
              summary="Khi hai tâm đặt hợp lý, vòng lặp hội tụ về giữa 2 cụm với `SSE = 11.0`. Khi đặt tâm lệch, cụm rỗng giữ nguyên tâm cũ làm `SSE` tăng vọt."
              visual={
                <div className="qm-vis-steps">
                  <span className="qm-vis-pill ok">1. Gán tâm gần nhất</span>
                  <span>⇄</span>
                  <span className="qm-vis-pill ok">2. Dời về trung bình</span>
                  <span>→</span>
                  <span className="qm-vis-pill accent">Hội tụ (SSE = 11.0)</span>
                </div>
              }
            />
          )}

          {phase === 'choice' && clozeState === 'right' && (
            <StepSolveCard
              tone="good"
              badge="✓ Đã chốt thuật toán"
              title="Vòng lặp Lloyd luôn giảm (hoặc giữ nguyên) SSE"
              summary="Cả hai bước gán cụm và cập nhật tâm trung bình đều giúp tối thiểu hóa tổng bình phương khoảng cách nội cụm."
              visual={
                <div className="qm-vis-steps">
                  <span className="qm-vis-pill ok">Gán → Tâm gần nhất</span>
                  <span>→</span>
                  <span className="qm-vis-pill ok">Dời → Trung bình cụm</span>
                  <span>|</span>
                  <span className="qm-vis-pill warn">Cụm rỗng → Giữ tâm cũ</span>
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
          <h2>Thuật toán K-Means &amp; Vòng lặp Lloyd</h2>
          <VerdictBox
            guess={guess}
            correctGuess={1}
            pickedText={guess !== null ? PREDICT_OPTIONS[guess] : undefined}
            truthText="Hoán vị tên nhãn Cụm 0 và Cụm 1 không làm thay đổi nhóm điểm hay khoảng cách tới tâm tương ứng, nên SSE giữ nguyên."
          />
          <ul className="qm-takeaways">
            <li>
              <b>Bước 1 (Gán cụm):</b> mỗi điểm chọn tâm gần nhất theo khoảng cách Euclid.
            </li>
            <li>
              <b>Bước 2 (Cập nhật tâm):</b> tâm mới là trung bình tọa độ các điểm thuộc cụm; cụm rỗng giữ nguyên tâm cũ.
            </li>
            <li>
              <b>Cực tiểu địa phương:</b> kết quả phụ thuộc vào vị trí tâm khởi tạo ban đầu.
            </li>
          </ul>
          <div className="qm-formula-box">
            <small>Chỉ số đánh giá nội cụm</small>
            <strong>SSE = Σ || xᵢ − tâm của cụm(xᵢ) ||²</strong>
          </div>
          <div className="qm-teach-box">
            <b>🤖 Ứng dụng vào Mini-LLM của bạn</b>
            <span>
              <RichText text="Khi nâng cấp **Mini-LLM** với kho tài liệu hỏi đáp (`RAG`), bạn có thể dùng K-Means + [[Inertia/Elbow|inertia]] để gom hàng nghìn đoạn văn bản thành từng chủ đề gọn gàng." />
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
            <RichText text="Hãy tưởng tượng đặt 2–3 trạm phát Wi-Fi trong bản đồ: **Bước 1** mỗi nhà bắt sóng trạm gần nhất; **Bước 2** dời trạm ra đúng trung điểm các ngôi nhà trong nhóm." />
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
          truthSummary="`SSE` chỉ phụ thuộc vào khoảng cách từ từng điểm tới tâm cụm của nó. Đổi tên Tím ↔ Cam không đổi khoảng cách nào nên **`SSE` giữ nguyên**!"
          onSelect={setGuess}
        />
      )}

      {phase === 'play' && (
        <div className="qm-panel-note">
          {playMode === 'elbow' ? (
            <>
              <b>Cách tìm số cụm k tối ưu:</b>
              <br />
              Chạm từng giá trị <b>k = 1 → 5</b> để theo dõi <b>Inertia</b> sụt mạnh nhất ở đoạn nào, rồi phẳng dần sau điểm gập (<b>k = 3</b>).
            </>
          ) : (
            <>
              <b>Nhịp vòng lặp Lloyd:</b>
              <br />
              Lặp luân phiên <b>(1) Gán điểm</b> → <b>(2) Dời tâm</b> cho tới khi hai tâm không nhúc nhích nữa. Sau đó bấm <b>⚠ Thử tâm lệch</b> để thấy cụm rỗng!
            </>
          )}
        </div>
      )}

      {phase === 'choice' && (
        <>
          <div className="qm-teach-box">
            <b>Gợi ý từ vòng lặp vừa chạy</b>
            <span>
              • Ở Bước 1, mỗi điểm chọn tâm dựa theo tiêu chí khoảng cách nào?
              <br />• Ở Bước 2, tâm mới dời về tọa độ thống kê nào của nhóm điểm? Nếu một cụm không có điểm nào, có chia cho 0 được không?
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
          {playMode === 'lloyd' ? (
            <>
              <button type="button" className="qm-btn primary" onClick={stepAssign}>
                1. Gán điểm vào tâm
              </button>
              <button type="button" className="qm-btn" disabled={!didAssign} onClick={stepUpdate}>
                2. Dời tâm về trung bình
              </button>
              <button type="button" className="qm-btn ghost" onClick={tryBadInit}>
                ⚠ Thử tâm lệch
              </button>
              <button type="button" className="qm-btn ghost" onClick={resetGoodInit}>
                ↺ Đặt lại tâm tốt
              </button>
            </>
          ) : (
            <button type="button" className="qm-btn" onClick={() => setPlayMode('lloyd')}>
              ← Về vòng Lloyd (k=2)
            </button>
          )}
          {doneCount >= 2 && (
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
          <button type="button" className="qm-btn primary" onClick={() => onSelectLesson('ml01')}>
            Quay lại ML01 →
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
      lessonCode="ml23"
      lessonTitle="Phân cụm K-Means"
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
              { ok: m1, label: 'Chạy 1 vòng Gán cụm → Dời tâm' },
              { ok: m2, label: 'Đưa 2 tâm tới hội tụ' },
              { ok: m3, label: 'Thử tâm khởi tạo lệch (cực tiểu địa phương)' },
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
