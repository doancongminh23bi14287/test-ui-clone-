import React, { useEffect, useMemo, useState } from 'react';
import { CharacterAvatar } from './ML01Iso';
import { LessonCode, RichText, StepSolveCard } from './StoryShell';
import {
  ActivationChoice,
  DatasetPresetId,
  FAILURE_TRAPS,
  FailureTrap,
  LossChoice,
  MODEL_CATALOG as MODELS,
  ModelCatalogItem,
  SimResult,
  TASK_GOALS,
  TaskGoalId,
  WorkshopModelId,
  evaluateCompileHealth,
  simulateModelTraining,
} from './workshopEngine';

interface MiniLLMCapstoneProps {
  back: () => void;
  onSelectLesson: (code: LessonCode) => void;
}

type WorkshopStep = 'diagram' | 'dataset' | 'compile' | 'train' | 'debug';

const LOSS_OPTIONS: { id: LossChoice; label: string; desc: string }[] = [
  { id: 'mse', label: 'MSE (Bình phương sai số)', desc: 'Dùng cho đoán số thật (Linear, Đa thức)' },
  { id: 'bce', label: 'Cross-Entropy (−ln p)', desc: 'Dùng cho Xác suất % & Mini-LLM' },
  { id: 'gini', label: 'Gini Impurity', desc: 'Dùng cho Cây quyết định / Random Forest' },
  { id: 'sse', label: 'SSE Nội cụm', desc: 'Dùng cho K-Means không nhãn' },
];

const ACT_OPTIONS: { id: ActivationChoice; label: string }[] = [
  { id: 'none', label: 'Không kích hoạt (Tuyến tính)' },
  { id: 'sigmoid', label: 'Sigmoid σ(z)' },
  { id: 'relu', label: 'ReLU max(0, z)' },
  { id: 'softmax', label: 'Softmax(z / T)' },
];

const CLUSTER_COLORS = ['#0f766e', '#d97706', '#2563eb', '#9333ea', '#dc2626'];

function ModelArchitectureDiagram({ model }: { model: ModelCatalogItem }) {
  const boxW = 148;
  const gap = 20;
  return (
    <svg
      viewBox="0 0 676 142"
      className="qm-svg"
      role="img"
      aria-label={`Sơ đồ luồng xử lý của ${model.name}`}
    >
      {model.diagramSteps.map((st, idx) => {
        const x = 12 + idx * (boxW + gap);
        const fill = st.accent ? 'var(--accent-soft)' : 'var(--surface)';
        const stroke = st.accent ? 'var(--accent)' : 'var(--edge)';
        return (
          <g key={st.title}>
            <rect
              x={x}
              y="20"
              width={boxW}
              height="96"
              rx="14"
              fill={fill}
              stroke={stroke}
              strokeWidth={st.accent ? '2.4' : '1.8'}
            />
            <text
              x={x + boxW / 2}
              y="48"
              textAnchor="middle"
              fontSize="12.5"
              fontWeight="800"
              fill="var(--brand)"
            >
              Bước {idx + 1}
            </text>
            <text
              x={x + boxW / 2}
              y="72"
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="800"
              fill="var(--ink)"
            >
              {st.title}
            </text>
            <text
              x={x + boxW / 2}
              y="96"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="600"
              fill="var(--ink-2)"
            >
              {st.detail}
            </text>
            {idx < model.diagramSteps.length - 1 && (
              <g>
                <line
                  x1={x + boxW + 4}
                  y1="68"
                  x2={x + boxW + gap - 8}
                  y2="68"
                  stroke="var(--brand)"
                  strokeWidth="2.5"
                />
                <polygon
                  points={`${x + boxW + gap - 10},62 ${x + boxW + gap - 2},68 ${x + boxW + gap - 10},74`}
                  fill="var(--brand)"
                />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function DualLossPlot({ history }: { history: { epoch: number; train: number; val: number }[] }) {
  const maxL = Math.max(1.2, ...history.flatMap((h) => [h.train, h.val]));
  const maxEp = Math.max(1, history[history.length - 1]?.epoch || 1);
  const toX = (ep: number) => 56 + (ep / maxEp) * 540;
  const toY = (v: number) => 145 - Math.min(maxL, v) * (112 / maxL);

  const trainPts = history.map((h) => `${toX(h.epoch)},${toY(h.train)}`).join(' ');
  const valPts = history.map((h) => `${toX(h.epoch)},${toY(h.val)}`).join(' ');

  return (
    <svg viewBox="0 0 640 172" className="qm-svg" role="img" aria-label="Đồ thị Train Loss vs Validation Loss">
      <line x1="56" y1="145" x2="605" y2="145" stroke="var(--line)" strokeWidth="1.5" />
      <line x1="56" y1="24" x2="56" y2="145" stroke="var(--line)" strokeWidth="1.5" />
      <text x="10" y="34" className="qm-tick-label">
        {maxL.toFixed(1)}
      </text>
      <text x="20" y="145" className="qm-tick-label">
        0
      </text>
      <text x="515" y="164" className="qm-tick-label">
        Epoch 0 → {maxEp}
      </text>

      {history.length > 1 && (
        <>
          <polyline fill="none" stroke="var(--brand)" strokeWidth="3" points={trainPts} />
          <polyline
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeDasharray="6 4"
            points={valPts}
          />
        </>
      )}

      {history.map((h, i) => (
        <g key={i}>
          <circle cx={toX(h.epoch)} cy={toY(h.train)} r="4" fill="var(--brand)" />
          <circle cx={toX(h.epoch)} cy={toY(h.val)} r="4" fill="var(--accent)" />
        </g>
      ))}

      <rect x="350" y="12" width="12" height="4" fill="var(--brand)" />
      <text x="368" y="18" className="qm-tick-label">
        Train Loss
      </text>
      <rect x="466" y="12" width="12" height="4" fill="var(--accent)" />
      <text x="484" y="18" className="qm-tick-label">
        Val Loss (Đề thi thử)
      </text>
    </svg>
  );
}

function ModelStageVisual({ sim, modelId }: { sim: SimResult; modelId: WorkshopModelId }) {
  if (sim.regressionPlot) {
    const { xLabel, yLabel, xMin, xMax, yMin, yMax, points, curve } = sim.regressionPlot;
    const px = (x: number) => 66 + ((x - xMin) / Math.max(1e-6, xMax - xMin)) * 520;
    const py = (y: number) => 205 - ((y - yMin) / Math.max(1e-6, yMax - yMin)) * 165;
    const clipY = (y: number) => Math.max(22, Math.min(212, py(y)));
    const pathD = curve.map((c, i) => `${i === 0 ? 'M' : 'L'}${px(c.x).toFixed(1)},${clipY(c.y).toFixed(1)}`).join(' ');

    return (
      <svg viewBox="0 0 640 236" className="qm-svg" role="img" aria-label={`Đồ thị hồi quy ${modelId}`}>
        <line x1="66" y1="205" x2="590" y2="205" stroke="var(--line)" strokeWidth="1.5" />
        <line x1="66" y1="30" x2="66" y2="205" stroke="var(--line)" strokeWidth="1.5" />
        <text x="585" y="226" textAnchor="end" className="qm-tick-label">
          {xLabel}
        </text>
        <text x="12" y="32" className="qm-tick-label">
          {yLabel}
        </text>

        <path d={pathD} fill="none" stroke="var(--brand)" strokeWidth="3.5" />

        {points.map((pt, idx) => (
          <g key={idx}>
            <circle
              cx={px(pt.x)}
              cy={py(pt.y)}
              r={pt.isOutlier ? 8 : 6}
              fill={pt.isOutlier ? 'var(--bad)' : pt.isVal ? 'var(--surface)' : 'var(--brand)'}
              stroke={pt.isVal ? 'var(--accent)' : 'var(--surface)'}
              strokeWidth={pt.isVal ? '3' : '2'}
            />
          </g>
        ))}

        <circle cx="388" cy="18" r="5" fill="var(--brand)" />
        <text x="398" y="22" className="qm-tick-label">
          Train
        </text>
        <circle cx="456" cy="18" r="5" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2.5" />
        <text x="466" y="22" className="qm-tick-label">
          Validation
        </text>
      </svg>
    );
  }

  if (sim.grid2DPlot) {
    const { xLabel, yLabel, points, cells, centroids, knnLinks } = sim.grid2DPlot;
    const mapX = (x: number) => 70 + x * 490;
    const mapY = (y: number) => 205 - y * 170;
    const cellW = 490 / 16 + 0.6;
    const cellH = 170 / 16 + 0.6;

    return (
      <svg viewBox="0 0 640 236" className="qm-svg" role="img" aria-label={`Bản đồ phân tách 2D ${modelId}`}>
        {cells.map((c, idx) => {
          const isKmeans = modelId === 'kmeans';
          const fill = isKmeans
            ? CLUSTER_COLORS[Math.min(4, Math.round(c.prob * 2))]
            : c.prob >= 0.5
              ? '#0f766e'
              : '#d97706';
          const op = isKmeans ? 0.14 : 0.08 + Math.abs(c.prob - 0.5) * 0.45;
          return (
            <rect
              key={idx}
              x={mapX(c.x) - cellW / 2}
              y={mapY(c.y) - cellH / 2}
              width={cellW}
              height={cellH}
              fill={fill}
              opacity={op}
            />
          );
        })}

        <line x1="70" y1="205" x2="565" y2="205" stroke="var(--edge)" strokeWidth="1.5" />
        <line x1="70" y1="32" x2="70" y2="205" stroke="var(--edge)" strokeWidth="1.5" />
        <text x="560" y="226" textAnchor="end" className="qm-tick-label">
          {xLabel}
        </text>
        <text x="12" y="34" className="qm-tick-label">
          {yLabel}
        </text>

        {knnLinks?.map((lk, i) => (
          <line
            key={i}
            x1={mapX(lk.qx)}
            y1={mapY(lk.qy)}
            x2={mapX(lk.nx)}
            y2={mapY(lk.ny)}
            stroke="var(--ink)"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
        ))}

        {points.map((pt, i) => {
          const fill =
            modelId === 'kmeans'
              ? CLUSTER_COLORS[pt.label % CLUSTER_COLORS.length]
              : pt.label === 1
                ? 'var(--brand)'
                : 'var(--accent)';
          return (
            <circle
              key={i}
              cx={mapX(pt.x)}
              cy={mapY(pt.y)}
              r={pt.isOutlier ? 8 : pt.isVal ? 7 : 6}
              fill={fill}
              stroke={pt.isOutlier ? 'var(--bad)' : pt.isVal ? 'var(--ink)' : 'var(--surface)'}
              strokeWidth={pt.isVal || pt.isOutlier ? '2.6' : '2'}
            />
          );
        })}

        {centroids?.map((ct, i) => (
          <g key={i}>
            <polygon
              points={`${mapX(ct.x)},${mapY(ct.y) - 10} ${mapX(ct.x) + 10},${mapY(ct.y)} ${mapX(ct.x)},${mapY(ct.y) + 10} ${mapX(ct.x) - 10},${mapY(ct.y)}`}
              fill={CLUSTER_COLORS[ct.colorIdx % CLUSTER_COLORS.length]}
              stroke="#fff"
              strokeWidth="2.5"
            />
          </g>
        ))}
      </svg>
    );
  }

  if (sim.llmPlot) {
    return (
      <div>
        <div className="qm-token-row" style={{ marginBottom: 10 }}>
          {sim.llmPlot.tokens.map((tk, idx) => (
            <span key={idx} className="qm-token-pill on">
              &quot;{tk}&quot; → #{sim.llmPlot!.tokenIds[idx]}
            </span>
          ))}
          <span className="qm-token-pill">
            → Chọn: <b>{sim.llmPlot.pickedWord}</b>
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qm-svg" role="img" aria-label="Phân phối xác suất Softmax Mini-LLM">
          {sim.llmPlot.candidates.map((cand, i) => {
            const barW = Math.max(8, cand.prob * 370);
            const y = 16 + i * 39;
            const isTarget = i === 0;
            return (
              <g key={cand.word}>
                <text x="14" y={y + 18} className="qm-pt-label">
                  {cand.word}
                </text>
                <text x="98" y={y + 18} className="qm-tick-label">
                  z={cand.baseLogit.toFixed(1)}
                </text>
                <rect
                  x="162"
                  y={y + 2}
                  width={barW}
                  height="22"
                  rx="6"
                  fill={isTarget ? 'var(--ok)' : i === 4 ? 'var(--bad)' : 'var(--brand)'}
                  opacity={isTarget ? 0.95 : 0.72}
                />
                <text x={170 + barW} y={y + 18} className="qm-pt-label">
                  {(cand.prob * 100).toFixed(1)}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  return null;
}

export default function MiniLLMCapstone({ back, onSelectLesson }: MiniLLMCapstoneProps) {
  const [goalFilter, setGoalFilter] = useState<TaskGoalId>('all');
  const [modelId, setModelId] = useState<WorkshopModelId>('linear');
  const [step, setStep] = useState<WorkshopStep>('diagram');
  const [pickerExpanded, setPickerExpanded] = useState<boolean>(true);

  const changeStep = (nextStep: WorkshopStep) => {
    setStep(nextStep);
    setPickerExpanded(nextStep === 'diagram');
  };

  // Interactive Setup & Compile config
  const [datasetPreset, setDatasetPreset] = useState<DatasetPresetId>('clean');
  const [normalize, setNormalize] = useState(true);
  const [splitTrainVal, setSplitTrainVal] = useState(true);
  const [loss, setLoss] = useState<LossChoice>('mse');
  const [activation, setActivation] = useState<ActivationChoice>('none');
  const [lr, setLr] = useState(0.25);
  const [reg, setReg] = useState(0);
  const [kOrDepth, setKOrDepth] = useState(1);
  const [temp, setTemp] = useState(1.0);
  const [epochs, setEpochs] = useState(0);
  const [activeTrap, setActiveTrap] = useState<FailureTrap | null>(null);

  const model = useMemo(() => MODELS.find((m) => m.id === modelId) ?? MODELS[0], [modelId]);
  const filteredModels = useMemo(
    () => (goalFilter === 'all' ? MODELS : MODELS.filter((m) => m.goalTags.includes(goalFilter))),
    [goalFilter],
  );

  const selectModel = (nextId: WorkshopModelId) => {
    const next = MODELS.find((m) => m.id === nextId) ?? MODELS[0];
    setModelId(next.id);
    setDatasetPreset('clean');
    setNormalize(true);
    setSplitTrainVal(true);
    setLoss(next.defaultLoss);
    setActivation(next.defaultActivation);
    setLr(next.defaultLr);
    setReg(next.defaultReg);
    setKOrDepth(next.defaultKOrDepth);
    setTemp(next.defaultTemp);
    setEpochs(0);
    setActiveTrap(null);
  };

  useEffect(() => {
    if (!filteredModels.some((m) => m.id === modelId) && filteredModels.length > 0) {
      selectModel(filteredModels[0].id);
    }
  }, [goalFilter]);

  const compileIssues = useMemo(
    () =>
      evaluateCompileHealth(model, {
        normalize,
        splitTrainVal,
        loss,
        activation,
        lr,
        kOrDepth,
        temp,
        datasetPreset,
      }),
    [model, normalize, splitTrainVal, loss, activation, lr, kOrDepth, temp, datasetPreset],
  );

  const sim = useMemo(
    () =>
      simulateModelTraining(modelId, {
        datasetPreset,
        normalize,
        splitTrainVal,
        loss,
        activation,
        lr,
        reg,
        kOrDepth,
        temp,
        epochs,
      }),
    [modelId, datasetPreset, normalize, splitTrainVal, loss, activation, lr, reg, kOrDepth, temp, epochs],
  );

  const loadTrap = (trap: FailureTrap) => {
    setModelId(trap.modelId);
    setDatasetPreset(trap.setup.datasetPreset);
    setNormalize(trap.setup.normalize);
    setSplitTrainVal(trap.setup.splitTrainVal);
    setLoss(trap.setup.loss);
    setActivation(trap.setup.activation);
    setLr(trap.setup.lr);
    setReg(trap.setup.reg);
    setKOrDepth(trap.setup.kOrDepth);
    setTemp(trap.setup.temp);
    setEpochs(trap.setup.epochsToRun);
    setActiveTrap(trap);
  };

  const applySmartFix = () => {
    if (activeTrap && activeTrap.modelId === modelId) {
      const f = activeTrap.recommendedFix;
      if (f.datasetPreset !== undefined) setDatasetPreset(f.datasetPreset);
      if (f.normalize !== undefined) setNormalize(f.normalize);
      if (f.splitTrainVal !== undefined) setSplitTrainVal(f.splitTrainVal);
      if (f.loss !== undefined) setLoss(f.loss);
      if (f.activation !== undefined) setActivation(f.activation);
      if (f.lr !== undefined) setLr(f.lr);
      if (f.reg !== undefined) setReg(f.reg);
      if (f.kOrDepth !== undefined) setKOrDepth(f.kOrDepth);
      if (f.temp !== undefined) setTemp(f.temp);
      setEpochs(modelId === 'kmeans' ? 6 : modelId === 'knn' ? 4 : 12);
      return;
    }
    // Generic smart fix for current custom failure
    setNormalize(true);
    setSplitTrainVal(true);
    setLoss(model.defaultLoss);
    setActivation(model.defaultActivation);
    setLr(model.defaultLr);
    setReg(Math.max(0.05, model.defaultReg));
    setKOrDepth(model.defaultKOrDepth);
    setTemp(model.defaultTemp);
    if (datasetPreset === 'unscaled') setDatasetPreset('clean');
    setEpochs(modelId === 'kmeans' ? 6 : 12);
  };

  const paramControl = (() => {
    if (modelId === 'poly_ridge') return { label: 'Bậc đa thức d (ML08)', min: 1, max: 5, step: 1, val: kOrDepth };
    if (modelId === 'logistic') return { label: 'Ngưỡng Threshold ×10 (t = ' + (kOrDepth / 10).toFixed(1) + ')', min: 2, max: 8, step: 1, val: kOrDepth };
    if (modelId === 'knn') return { label: 'Số hàng xóm k (ML12)', min: 1, max: 7, step: 2, val: kOrDepth };
    if (modelId === 'forest') return { label: 'Độ sâu cây max_depth (ML26)', min: 1, max: 4, step: 1, val: kOrDepth };
    if (modelId === 'kmeans') return { label: 'Số cụm k (ML23)', min: 1, max: 5, step: 1, val: kOrDepth };
    return null;
  })();

  return (
    <div className="qm-shell">
      <header className="qm-bar">
        <div className="qm-brand">
          <button type="button" className="qm-exit" onClick={back}>
            ← Danh mục 28 bài
          </button>
          <span className="qm-brand-dot">LAB</span>
          <span>Xưởng Thực Hành ML &amp; Mini-LLM · Từ Dữ liệu → Compile → Train → Gỡ lỗi</span>
        </div>
        <div className="qm-hud">
          <span className="qm-hud-i" title="Chạy tức thì trên trình duyệt của bạn, không tải model nặng lên server">
            <small>Môi trường</small>
            <b>⚡ 100% Trình duyệt · 0 tải Server</b>
          </span>
          <button type="button" className="qm-rev-btn" onClick={() => onSelectLesson('ml28')}>
            Về bài cuối ML28
          </button>
        </div>
      </header>

      <main className="qm-wrap">
        <p className="qm-context">
          <b>PHÒNG THÍ NGHIỆM AN TOÀN CHO HỌC SINH</b>
          <span>
            Thử nghiệm thoải mái <b>8 mô hình ML → Mini-LLM</b> ngay trong trình duyệt (~1ms/bước, không cần GPU hay tải bộ weights nặng). Quan sát trọn vẹn <b>Setup &amp; Normalize → Compile → Training → Sửa lỗi khi Fail!</b>
          </span>
        </p>

        {/* Interactive Model Advisor + Selector */}
        <section className="qm-ws-panel" aria-label="Bộ chọn bài toán và mô hình">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <b style={{ fontSize: 13.5, color: 'var(--brand)', textTransform: 'uppercase' }}>
              🎯 Bước 0 · {pickerExpanded ? 'Em muốn giải bài toán nào? (Chọn mục tiêu để gợi ý Model)' : `Đang chạy: ${model.name}`}
            </b>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, color: 'var(--ink-2)' }}>
                <b>{model.badge}</b> · {model.outputType}
              </span>
              <button
                type="button"
                className="qm-subtab"
                onClick={() => setPickerExpanded((v) => !v)}
              >
                {pickerExpanded ? 'Thu gọn danh sách ▴' : 'Đổi 8 model / Mục tiêu ▾'}
              </button>
            </div>
          </div>

          {pickerExpanded && (
            <>
              <div className="qm-subtabs" role="group" aria-label="Mục tiêu bài toán">
                {TASK_GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`qm-subtab ${goalFilter === g.id ? 'on' : ''}`}
                    title={g.desc}
                    onClick={() => setGoalFilter(g.id)}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="qm-model-grid">
                {filteredModels.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={modelId === m.id}
                    className={`qm-model-btn ${modelId === m.id ? 'on' : ''}`}
                    onClick={() => selectModel(m.id)}
                  >
                    <small>{m.badge}</small>
                    <strong>{m.name}</strong>
                    <span>{m.primaryUse}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>

        {/* 5-Stage Workshop Navigation */}
        <div className="qm-subtabs" role="tablist" aria-label="5 chặng thực hành model" style={{ marginBottom: 14 }}>
          <button type="button" role="tab" aria-selected={step === 'diagram'} className={`qm-subtab ${step === 'diagram' ? 'on' : ''}`} onClick={() => changeStep('diagram')}>
            1. Sơ đồ &amp; Khi nào dùng
          </button>
          <button type="button" role="tab" aria-selected={step === 'dataset'} className={`qm-subtab ${step === 'dataset' ? 'on' : ''}`} onClick={() => changeStep('dataset')}>
            2. Setup &amp; Normalize
          </button>
          <button type="button" role="tab" aria-selected={step === 'compile'} className={`qm-subtab ${step === 'compile' ? 'on' : ''}`} onClick={() => changeStep('compile')}>
            3. Compile Model
          </button>
          <button type="button" role="tab" aria-selected={step === 'train'} className={`qm-subtab ${step === 'train' ? 'on' : ''}`} onClick={() => changeStep('train')}>
            4. Chạy Training ({epochs} bước)
          </button>
          <button type="button" role="tab" aria-selected={step === 'debug'} className={`qm-subtab ${step === 'debug' ? 'on' : ''}`} onClick={() => changeStep('debug')}>
            5. 🚨 Nếu Fail thì sửa gì?
          </button>
        </div>

        <section className="qm-ep-grid">
          <div className="qm-main-col">
            <div className="qm-stage">
              <div className="qm-stage-top">
                <h2>
                  {step === 'diagram' && `1. Kiến trúc bên trong: ${model.name}`}
                  {step === 'dataset' && `2. Setup Dữ liệu, Tách Train/Val & Normalize (${model.name})`}
                  {step === 'compile' && `3. Lắp ráp Compile trước khi bấm Train (${model.name})`}
                  {step === 'train' && `4. Theo dõi Training & So sánh Train vs Validation (${model.name})`}
                  {step === 'debug' && `5. Phòng Cấp Cứu Lỗi: Chẩn đoán & Sửa từ FAIL → PASS`}
                </h2>
              </div>

              {step === 'diagram' && (
                <>
                  <ModelArchitectureDiagram model={model} />

                  <div className="qm-diff-grid">
                    <div className="qm-teach-box">
                      <b>✅ Dùng model này cho việc gì?</b>
                      <span>{model.whenToUse}</span>
                      <small style={{ color: 'var(--brand)', fontWeight: 700, marginTop: 4 }}>
                        Đầu ra chuẩn: {model.outputType}
                      </small>
                    </div>
                    <div className="qm-health-item warn">
                      <b>⚠️ Khắc tinh / Khi nào KHÔNG nên dùng?</b>
                      <span>{model.whenNotToUse}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-2)' }}>Bài học gốc liên quan:</span>
                    {model.lessonRefs.map((code) => (
                      <button
                        key={code}
                        type="button"
                        className="qm-rev-btn"
                        onClick={() => onSelectLesson(code as LessonCode)}
                      >
                        Ôn {code.toUpperCase()} →
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === 'dataset' && (
                <>
                  <div className="qm-diff-grid">
                    <div className="qm-health-item ok">
                      <b>Trước khi đưa vào Model ({datasetPreset === 'unscaled' ? 'Lệch đơn vị gốc!' : 'Thô'})</b>
                      <span>
                        {modelId === 'forest'
                          ? 'Cây quyết định chỉ so mốc x ≤ t nên giữ nguyên thứ tự dù đơn vị lớn hay nhỏ.'
                          : normalize
                            ? 'Giá trị ban đầu (ví dụ: Diện tích 20..100m² hoặc 1000m² vs 3 tầng) chênh nhau hàng chục tới hàng trăm lần.'
                            : '⚠️ ĐANG TẮT NORMALIZE: cột số to (x ~ 100) sẽ đè bẹp cột số nhỏ (y ~ 3), làm Gradient nổ hoặc Pytago lệch hướng!'}
                      </span>
                    </div>
                    <div className={`qm-health-item ${splitTrainVal && (normalize || !model.supportsNormalize) ? 'ok' : 'error'}`}>
                      <b>Sau Setup hiện tại</b>
                      <span>
                        • Tập dữ liệu: <b>{splitTrainVal ? 'Đã tách 70% Train / 30% Val (Sạch!)' : '❌ Chưa tách Val (Dính Data Leakage!)'}</b>
                        <br />• Co giãn thước đo: <b>{normalize || !model.supportsNormalize ? 'Đã đưa về [0, 1] cân bằng (fit chỉ trên Train)' : '❌ Giữ nguyên thang lệch!'}</b>
                      </span>
                    </div>
                  </div>
                  <ModelStageVisual sim={sim} modelId={modelId} />
                </>
              )}

              {step === 'compile' && (
                <>
                  <div className="qm-formula-box">
                    <small>Phiếu Model Compile (giống PyTorch / Keras rút gọn cho học sinh)</small>
                    <strong>
                      model.compile(type=&quot;{model.id}&quot;, activation=&quot;{activation}&quot;, loss=&quot;{loss}&quot;, lr={lr.toFixed(2)}, reg_λ={reg.toFixed(2)}
                      {model.id === 'mini_llm' ? `, T=${temp.toFixed(1)}` : ''})
                    </strong>
                  </div>

                  <b style={{ fontSize: 13.5, color: 'var(--brand)', textTransform: 'uppercase' }}>
                    🩺 Kiểm tra sức khỏe Compile trước khi chạy:
                  </b>
                  <div className="qm-health-list">
                    {compileIssues.map((iss, i) => (
                      <div key={i} className={`qm-health-item ${iss.level}`}>
                        <b>
                          {iss.level === 'ok' ? '✅ ' : iss.level === 'warn' ? '⚠️ ' : '❌ '}
                          {iss.title}
                        </b>
                        <span>{iss.detail}</span>
                        {iss.fixHint && <small style={{ fontWeight: 700 }}>💡 Gợi ý sửa: {iss.fixHint}</small>}
                      </div>
                    ))}
                  </div>

                  <ModelArchitectureDiagram model={model} />
                </>
              )}

              {step === 'train' && (
                <>
                  <div className={`qm-status-banner ${sim.status}`}>
                    <span>{sim.statusLabel}</span>
                    <small style={{ fontWeight: 600 }}>Epoch {sim.epoch} · {model.badge}</small>
                  </div>

                  <ModelStageVisual sim={sim} modelId={modelId} />

                  <DualLossPlot history={sim.lossHistory} />

                  <div className="qm-stat-row">
                    <div className="qm-stat-tile">
                      <small>Train Loss</small>
                      <strong>{sim.trainLoss.toFixed(3)}</strong>
                    </div>
                    <div className="qm-stat-tile">
                      <small>Validation Loss</small>
                      <strong>{sim.valLoss.toFixed(3)}</strong>
                    </div>
                    <div className="qm-stat-tile">
                      <small>{sim.primaryMetricLabel}</small>
                      <strong>{sim.primaryMetricValue}</strong>
                    </div>
                    <div className="qm-stat-tile">
                      <small>{sim.secondaryMetricLabel}</small>
                      <strong>{sim.secondaryMetricValue}</strong>
                    </div>
                  </div>

                  {sim.diagnosis && (
                    <StepSolveCard
                      tone={sim.status === 'diverge' ? 'warn' : 'info'}
                      badge="🩺 Bác sĩ Model gợi ý sửa lỗi"
                      title={sim.statusLabel}
                      summary={`${sim.diagnosis} **Cách sửa:** ${sim.fixActionText}`}
                    />
                  )}
                </>
              )}

              {step === 'debug' && (
                <>
                  <p className="qm-stage-note" style={{ marginTop: 0 }}>
                    Bấm thử một trong <b>5 ca FAIL kinh điển</b> bên dưới để xem mô hình gãy ra sao, hiểu vì sao gãy, rồi tự bấm nút sửa để cứu mô hình thành <b>PASS</b>!
                  </p>

                  <div className="qm-model-grid">
                    {FAILURE_TRAPS.map((tr) => (
                      <button
                        key={tr.id}
                        type="button"
                        className={`qm-model-btn ${activeTrap?.id === tr.id ? 'on' : ''}`}
                        onClick={() => loadTrap(tr)}
                      >
                        <small>{tr.symptomBadge}</small>
                        <strong>{tr.title}</strong>
                      </button>
                    ))}
                  </div>

                  <div className={`qm-status-banner ${sim.status}`}>
                    <span>Trạng thái hiện tại ({model.name}): {sim.statusLabel}</span>
                    <small>Train: {sim.trainLoss.toFixed(2)} · Val: {sim.valLoss.toFixed(2)}</small>
                  </div>

                  <ModelStageVisual sim={sim} modelId={modelId} />

                  {activeTrap ? (
                    <StepSolveCard
                      tone={sim.status === 'good' ? 'good' : 'warn'}
                      badge={sim.status === 'good' ? '✅ Đã sửa thành công!' : activeTrap.symptomBadge}
                      title={activeTrap.title}
                      summary={`**Nguyên nhân gốc:** ${activeTrap.whyFailed} — **Cách xử lý (${activeTrap.lessonRef.toUpperCase()}):** ${activeTrap.howToFix}`}
                    />
                  ) : sim.diagnosis ? (
                    <StepSolveCard
                      tone="warn"
                      badge="🔍 Đang có vấn đề"
                      title={sim.statusLabel}
                      summary={`${sim.diagnosis} **Hướng xử lý:** ${sim.fixActionText}`}
                    />
                  ) : (
                    <StepSolveCard
                      tone="good"
                      badge="✅ Đang chạy ổn"
                      title="Cấu hình hiện tại chưa bị Fail!"
                      summary="Hãy bấm thử 1 trong **5 Bẫy Fail ở trên** hoặc thử tắt Normalize / tăng Learning rate lên 2.5 rồi Train để quan sát cách model hỏng và tự sửa."
                    />
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Companion Coach + Interactive Controls */}
          <aside className="qm-side">
            <div className="qm-talk" aria-live="polite">
              <div className="qm-bubble who-linh">
                <span className="qm-face">
                  <CharacterAvatar who="linh" mood={sim.status === 'diverge' ? 'think' : 'happy'} />
                </span>
                <div className="qm-say">
                  <b className="qm-name">Linh · Kỹ sư hướng dẫn AI</b>
                  <p>
                    <RichText
                      text={
                        step === 'diagram'
                          ? `Mỗi mô hình giỏi một việc khác nhau! Xem **sơ đồ 4 bước** bên trái để hiểu đường đi của dữ liệu trong **${model.name}** rồi bấm sang **Bước 2**.`
                          : step === 'dataset'
                            ? `Trước khi huấn luyện phải dọn dữ liệu: bật [[chia Train/Validation|train_test]] và [[chuẩn hóa Min–Max|minmax]] để thước đo cân bằng.`
                            : step === 'compile'
                              ? `Ở bước **Compile**, nhớ chọn đúng hàm Loss cho mục tiêu (số thật dùng **MSE**, xác suất/% & Mini-LLM dùng **[[Cross-Entropy|bce]]**).`
                              : step === 'train'
                                ? `Nhìn hai đường **Train Loss** và **Val Loss** chạy cùng nhau: hai đường cùng tụt là học giỏi; Train tụt mà Val vọt lên là [[Overfitting|overfit]]!`
                                : `Gặp lỗi khi Train không phải là thất bại — đó là tín hiệu quý giá! Đọc triệu chứng (nổ số, học vẹt, kẹt phẳng) rồi sửa đúng 1 tham số và thử lại.`
                      }
                    />
                  </p>
                </div>
              </div>
            </div>

            <div className="qm-ctl">
              {step === 'dataset' && (
                <>
                  <div className="qm-teach-box">
                    <b>Chọn kịch bản dữ liệu thử nghiệm</b>
                    <div className="qm-subtabs">
                      <button type="button" className={`qm-subtab ${datasetPreset === 'clean' ? 'on' : ''}`} onClick={() => setDatasetPreset('clean')}>
                        1. Sạch chuẩn
                      </button>
                      <button type="button" className={`qm-subtab ${datasetPreset === 'outlier' ? 'on' : ''}`} onClick={() => setDatasetPreset('outlier')}>
                        2. Có Outlier nhiễu
                      </button>
                      <button type="button" className={`qm-subtab ${datasetPreset === 'unscaled' ? 'on' : ''}`} onClick={() => setDatasetPreset('unscaled')}>
                        3. Đơn vị lệch pha
                      </button>
                    </div>
                  </div>
                  <div className="qm-subtabs">
                    <button type="button" className={`qm-subtab ${normalize ? 'on' : ''}`} onClick={() => setNormalize((v) => !v)}>
                      {normalize ? '✓ Đang bật Normalize [0,1]' : '❌ Đang TẮT Normalize'}
                    </button>
                    <button type="button" className={`qm-subtab ${splitTrainVal ? 'on' : ''}`} onClick={() => setSplitTrainVal((v) => !v)}>
                      {splitTrainVal ? '✓ Đã tách Train / Val' : '❌ Quên tách Val'}
                    </button>
                  </div>
                </>
              )}

              {step === 'compile' && (
                <>
                  <div className="qm-teach-box">
                    <b>1. Chọn hàm Loss (Thước đo sai số)</b>
                    <div className="qm-options">
                      {LOSS_OPTIONS.map((opt, idx) => (
                        <button
                          key={opt.id}
                          type="button"
                          className="qm-option"
                          aria-checked={loss === opt.id}
                          onClick={() => setLoss(opt.id)}
                        >
                          <span className="qm-letter">{idx + 1}</span>
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="qm-teach-box">
                    <b>2. Hàm kích hoạt (Activation)</b>
                    <div className="qm-subtabs">
                      {ACT_OPTIONS.map((a) => (
                        <button key={a.id} type="button" className={`qm-subtab ${activation === a.id ? 'on' : ''}`} onClick={() => setActivation(a.id)}>
                          {a.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {(step === 'compile' || step === 'train' || step === 'debug') && (
                <>
                  {modelId !== 'knn' && modelId !== 'forest' && modelId !== 'kmeans' && (
                    <div className="qm-slider-card">
                      <div className="qm-slider-head">
                        <span>Learning rate α (ML05)</span>
                        <output>{lr.toFixed(2)}</output>
                      </div>
                      <input type="range" min={0.05} max={2.8} step={0.05} value={lr} aria-label="Learning rate alpha" onChange={(e) => setLr(Number(e.target.value))} />
                    </div>
                  )}

                  {(modelId === 'linear' || modelId === 'poly_ridge' || modelId === 'logistic' || modelId === 'mlp' || modelId === 'mini_llm') && (
                    <div className="qm-slider-card">
                      <div className="qm-slider-head">
                        <span>Phạt Ridge L2 / Weight Decay λ (ML18)</span>
                        <output>{reg.toFixed(2)}</output>
                      </div>
                      <input type="range" min={0} max={3.0} step={0.05} value={reg} aria-label="Regularization lambda" onChange={(e) => setReg(Number(e.target.value))} />
                    </div>
                  )}

                  {paramControl && (
                    <div className="qm-slider-card">
                      <div className="qm-slider-head">
                        <span>{paramControl.label}</span>
                        <output>{paramControl.val}</output>
                      </div>
                      <input
                        type="range"
                        min={paramControl.min}
                        max={paramControl.max}
                        step={paramControl.step}
                        value={paramControl.val}
                        aria-label={paramControl.label}
                        onChange={(e) => setKOrDepth(Number(e.target.value))}
                      />
                    </div>
                  )}

                  {modelId === 'forest' && (
                    <div className="qm-slider-card">
                      <div className="qm-slider-head">
                        <span>Số cây trong Rừng n_trees (ML27)</span>
                        <output>{Math.round(temp)}</output>
                      </div>
                      <input type="range" min={1} max={5} step={1} value={Math.round(temp)} aria-label="So cay trong rung" onChange={(e) => setTemp(Number(e.target.value))} />
                    </div>
                  )}

                  {modelId === 'mini_llm' && (
                    <div className="qm-slider-card">
                      <div className="qm-slider-head">
                        <span>Temperature T (Độ sáng tạo Softmax)</span>
                        <output>{temp.toFixed(1)}</output>
                      </div>
                      <input type="range" min={0.2} max={2.8} step={0.1} value={temp} aria-label="Temperature T" onChange={(e) => setTemp(Number(e.target.value))} />
                    </div>
                  )}
                </>
              )}

              <div className="qm-teach-box">
                <b>📚 Tư duy nhanh</b>
                <span>
                  <RichText text="Không cần GPU đắt tiền để học bản chất: 90% lỗi của kỹ sư AI ngoài đời cũng chính là **quên Normalize, chọn sai Loss, Learning rate quá lớn, hoặc Overfitting do thiếu tập Validation**!" />
                </span>
              </div>
            </div>

            <div className="qm-acts">
              {step === 'diagram' && (
                <button type="button" className="qm-btn primary" onClick={() => changeStep('dataset')}>
                  Sang Bước 2: Setup &amp; Normalize →
                </button>
              )}
              {step === 'dataset' && (
                <button type="button" className="qm-btn primary" onClick={() => changeStep('compile')}>
                  Sang Bước 3: Compile Model →
                </button>
              )}
              {step === 'compile' && (
                <button
                  type="button"
                  className="qm-btn primary"
                  onClick={() => {
                    changeStep('train');
                    setEpochs((e) => (e === 0 ? 1 : e));
                  }}
                >
                  🚀 Compile xong → Sang Chạy Training!
                </button>
              )}
              {step === 'train' && (
                <>
                  <button type="button" className="qm-btn primary" onClick={() => setEpochs((e) => Math.min(25, e + 10))}>
                    ▶ Auto-Train (+10 bước)
                  </button>
                  <button type="button" className="qm-btn ghost" onClick={() => setEpochs((e) => Math.min(25, e + 1))}>
                    +1 Epoch
                  </button>
                  <button type="button" className="qm-btn ghost" onClick={() => setEpochs(0)}>
                    ↺ Reset Epoch 0
                  </button>
                  <button type="button" className="qm-btn ghost" onClick={() => changeStep('debug')}>
                    🚨 Thử Bẫy Lỗi &amp; Cách Sửa →
                  </button>
                </>
              )}
              {step === 'debug' && (
                <>
                  <button type="button" className="qm-btn primary" onClick={applySmartFix}>
                    🩺 Áp dụng cách sửa gợi ý &amp; Train lại!
                  </button>
                  <button type="button" className="qm-btn ghost" onClick={() => changeStep('train')}>
                    Xem biểu đồ Train chi tiết →
                  </button>
                </>
              )}
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
