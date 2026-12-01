import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { labs } from './atelier-models.js';
import { LabStorySpec } from './lessonSpecTypes';
import {
  ClozeChallenge,
  LessonCode,
  McqGroup,
  MissionItem,
  PredictActions,
  PredictCheckControls,
  RecallMatch,
  RichText,
  StepSolveCard,
  StoryFrame,
  StoryPhase,
  VerdictBox,
  clientToSvg,
} from './StoryShell';

interface InteractiveLabStoryProps {
  spec: LabStorySpec;
  back: () => void;
  onSelectLesson: (code: LessonCode) => void;
  onOpenCapstone?: () => void;
}

function fmtNum(v: unknown): string {
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return '—';
    if (Math.abs(v) < 1e-9) return '0';
    if (Number.isInteger(v)) return String(v);
    if (Math.abs(v) < 1) return Number(v.toFixed(3)).toString();
    return Number(v.toFixed(2)).toString();
  }
  if (Array.isArray(v)) {
    return `[${v.map((x) => fmtNum(x)).join(', ')}]`;
  }
  return String(v ?? '—');
}

function makeTicks(min: number, max: number, count = 4): number[] {
  if (max <= min) return [min];
  const out: number[] = [];
  for (let i = 0; i <= count; i++) {
    out.push(min + ((max - min) * i) / count);
  }
  return out;
}

function computePositiveHalfPlanePolygon(
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  b: number,
): [number, number][] {
  // Clip half-plane x + y + b >= 0 against rectangle [minX,maxX] x [minY,maxY] (Sutherland-Hodgman)
  let poly: [number, number][] = [
    [minX, minY],
    [maxX, minY],
    [maxX, maxY],
    [minX, maxY],
  ];
  const inside = ([x, y]: [number, number]) => x + y + b >= 0;
  const intersect = (p1: [number, number], p2: [number, number]): [number, number] => {
    const f1 = p1[0] + p1[1] + b;
    const f2 = p2[0] + p2[1] + b;
    const t = f1 / (f1 - f2);
    return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
  };
  const out: [number, number][] = [];
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const cIn = inside(cur);
    const pIn = inside(prev);
    if (cIn) {
      if (!pIn) out.push(intersect(prev, cur));
      out.push(cur);
    } else if (pIn) {
      out.push(intersect(prev, cur));
    }
  }
  return out;
}

function getRealisticNoiseCloud(code: LessonCode): { x: number; y: number; color?: string }[] {
  const pts: { x: number; y: number; color?: string }[] = [];
  // Deterministic pseudo-random helper so clouds remain stable
  const pseudo = (seed: number) => {
    const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  if (code === 'ml25') {
    for (let i = 0; i < 34; i++) {
      const t = -1.15 + (i / 33) * 2.3;
      const n = (pseudo(i + 1) - 0.5) * 0.34;
      pts.push({ x: t - n * 0.4, y: t + n * 0.4 });
    }
  } else if (code === 'ml18') {
    for (let i = 0; i < 32; i++) {
      const x = -1.2 + (i / 31) * 2.4;
      const y = 3 + 2 * x + (pseudo(i + 5) - 0.5) * 1.1;
      pts.push({ x, y });
    }
  } else if (code === 'ml12') {
    for (let i = 0; i < 24; i++) {
      const cls = i % 2;
      const base = cls === 0 ? 3.5 : i < 12 ? 0.8 : 7.0;
      const x = Math.max(0.1, Math.min(7.9, base + (pseudo(i + 11) - 0.5) * 1.6));
      pts.push({ x, y: cls === 0 ? 0.08 + pseudo(i + 30) * 0.12 : 0.82 + pseudo(i + 40) * 0.14 });
    }
  } else if (code === 'ml08') {
    for (let i = 0; i < 30; i++) {
      const x = 0.2 + (i / 29) * 3.6;
      const y = 1 + 0.45 * x * x + (pseudo(i + 20) - 0.5) * 0.8;
      pts.push({ x, y });
    }
  }
  return pts;
}

function LabGraphVisual({
  spec,
  graph,
  params,
  interactivePca,
  onAngleDrag,
  showCloud,
}: {
  spec: LabStorySpec;
  graph: any;
  params: Record<string, number>;
  interactivePca?: boolean;
  onAngleDrag?: (angleDeg: number) => void;
  showCloud?: boolean;
}) {
  const clipId = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingPca, setDraggingPca] = useState(false);

  if (!graph) return null;

  if (graph.type === 'bars') {
    const values: number[] = graph.values || [];
    const labels: string[] = graph.labels || [];
    const colors: string[] = graph.colors || [];
    const threshold = typeof graph.threshold === 'number' ? graph.threshold : 0.5;
    const W = 520;
    const H = 235;
    const padL = 52;
    const padR = 20;
    const padT = 24;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const ty = padT + plotH * (1 - threshold);
    const colW = values.length > 0 ? plotW / values.length : plotW;

    return (
      <svg
        className="qm-chart-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Biểu đồ cột xác suất ${spec.labCode}`}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const y = padT + plotH * (1 - tick);
          return (
            <g key={tick}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="var(--line)" strokeWidth="1" />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11.5"
                fontFamily="var(--mono)"
                fill="var(--ink-2)"
              >
                {tick.toFixed(2).replace(/\.00$/, '')}
              </text>
            </g>
          );
        })}

        <line
          x1={padL}
          y1={ty}
          x2={W - padR}
          y2={ty}
          stroke="var(--brand)"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />

        {values.map((v, i) => {
          const clamped = Math.max(0, Math.min(1, v));
          const barW = Math.min(58, colW * 0.54);
          const bx = padL + i * colW + (colW - barW) / 2;
          const bh = Math.max(2, clamped * plotH);
          const by = padT + plotH - bh;
          const isPos = v >= threshold;
          return (
            <g key={i}>
              <rect
                x={bx}
                y={by}
                width={barW}
                height={bh}
                rx="7"
                fill={colors[i] || (isPos ? 'var(--ok)' : 'var(--accent)')}
                stroke="var(--edge)"
                strokeWidth="1.2"
              />
              <text
                x={bx + barW / 2}
                y={Math.max(15, by - 7)}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fontFamily="var(--mono)"
                fill="var(--ink)"
                paintOrder="stroke"
                stroke="var(--surface-2)"
                strokeWidth="4"
                strokeLinejoin="round"
              >
                {v.toFixed(2)}
              </text>
              <text
                x={bx + barW / 2}
                y={H - 12}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill="var(--ink)"
              >
                {labels[i] ?? i}
              </text>
            </g>
          );
        })}

        <rect
          x={padL + 8}
          y={Math.max(4, ty - 25)}
          width="124"
          height="21"
          rx="7"
          ry="7"
          fill="var(--surface)"
          stroke="var(--brand)"
          strokeWidth="1.5"
        />
        <text
          x={padL + 70}
          y={Math.max(18, ty - 11)}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="800"
          fontFamily="var(--mono)"
          fill="var(--brand)"
        >
          Ngưỡng t = {threshold.toFixed(2)}
        </text>
      </svg>
    );
  }

  if (graph.type === 'matrix') {
    const vals: number[][] = graph.values || [
      [0, 0],
      [0, 0],
    ];
    const rowLabels: string[] = graph.rowLabels || ['Thật 0', 'Thật 1'];
    const colLabels: string[] = graph.colLabels || ['Đoán 0', 'Đoán 1'];
    const cellNames = [
      ['TN · Đúng âm', 'FP · Báo giả'],
      ['FN · Bỏ sót', 'TP · Bắt trúng'],
    ];
    const cellTone = [
      ['is-tn', 'is-fp'],
      ['is-fn', 'is-tp'],
    ];

    return (
      <div className="qm-conf-grid" role="table" aria-label="Ma trận nhầm lẫn 2×2">
        <div className="qm-conf-corner" />
        <div className="qm-conf-col">{colLabels[0]}</div>
        <div className="qm-conf-col">{colLabels[1]}</div>

        {[0, 1].map((r) => (
          <React.Fragment key={r}>
            <div className="qm-conf-row">{rowLabels[r]}</div>
            {[0, 1].map((c) => (
              <div key={c} className={`qm-conf-cell ${cellTone[r][c]}`}>
                <small>{cellNames[r][c]}</small>
                <b>{vals[r]?.[c] ?? 0}</b>
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    );
  }

  if (graph.type === 'groups') {
    const groups: { name: string; items: (string | number)[] }[] = graph.groups || [];
    return (
      <div className="qm-buckets">
        {groups.map((g, idx) => {
          const empty = !g.items || g.items.length === 0;
          const isValid =
            g.name.toLowerCase().includes('validation') ||
            g.name.toLowerCase().includes('hợp lệ') ||
            g.name.toLowerCase().includes('trái');
          return (
            <div
              key={idx}
              className={`qm-bucket ${empty ? 'is-clash' : isValid ? 'is-unique' : ''}`}
            >
              <code>{g.name}</code>
              <div className="qm-bucket-rooms">
                {empty ? (
                  <span>Trống (0 phần tử)</span>
                ) : (
                  g.items.map((it, j) => <span key={j}>{String(it)}</span>)
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (graph.type === 'flow') {
    const nodes: [string, number][] = graph.nodes || [];
    const back: number[] | undefined = graph.back;
    return (
      <div className="qm-flow-wrap">
        <div className="qm-flow-row" aria-label="Sơ đồ dòng tính toán">
          {nodes.map(([lbl, val], idx) => (
            <React.Fragment key={idx}>
              <div className={`qm-flow-node ${idx === nodes.length - 1 ? 'is-out' : ''}`}>
                <small>{lbl}</small>
                <b>{fmtNum(val)}</b>
              </div>
              {idx < nodes.length - 1 && (
                <span className="qm-flow-arrow" aria-hidden="true">
                  →
                </span>
              )}
            </React.Fragment>
          ))}
        </div>

        {back && back.length >= 2 && (
          <div className="qm-flow-back" aria-label="Gradient lan truyền ngược">
            <span className="qm-flow-back-tag">← Lan truyền ngược (Gradient)</span>
            <div className="qm-vis-steps">
              <span className="qm-vis-pill accent">∂L/∂w₁ = {fmtNum(back[0])}</span>
              <span className="qm-vis-pill ok">∂L/∂w₂ = {fmtNum(back[1])}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Default: SVG Scatter / Curve / Residual / Projection / ROC unit plot
  const rawPoints: { x: number; y: number; label?: string; color?: string }[] = graph.points || [];
  const rawCurve: { x: number; y: number; label?: string }[] = graph.curve || [];
  const projections: { from: [number, number]; to: [number, number] }[] = graph.projections || [];

  const allX: number[] = [];
  const allY: number[] = [];
  rawPoints.forEach((p) => {
    allX.push(p.x);
    allY.push(p.y);
  });
  rawCurve.forEach((p) => {
    allX.push(p.x);
    allY.push(p.y);
  });
  projections.forEach((pr) => {
    allX.push(pr.from[0], pr.to[0]);
    allY.push(pr.from[1], pr.to[1]);
  });

  let minX = graph.unit ? 0 : Math.min(...allX, 0);
  let maxX = graph.unit ? 1 : Math.max(...allX, 1);
  let minY = graph.unit ? 0 : Math.min(...allY, 0);
  let maxY = graph.unit ? 1 : Math.max(...allY, 1);

  if (allX.length > 0 && !graph.unit) {
    minX = Math.min(...allX);
    maxX = Math.max(...allX);
    minY = Math.min(...allY);
    maxY = Math.max(...allY);
    if (Math.abs(maxX - minX) < 1e-6) {
      minX -= 1;
      maxX += 1;
    }
    if (Math.abs(maxY - minY) < 1e-6) {
      minY -= 1;
      maxY += 1;
    }
    const px = (maxX - minX) * 0.14;
    const py = (maxY - minY) * 0.16;
    minX -= px;
    maxX += px;
    minY -= py;
    maxY += py;
  } else if (graph.unit) {
    minX = -0.08;
    maxX = 1.08;
    minY = -0.10;
    maxY = 1.12;
  }

  const W = 540;
  const H = 264;
  const padL = 58;
  const padR = 24;
  const padT = 24;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const sx = (vx: number) => padL + ((vx - minX) / (maxX - minX)) * plotW;
  const sy = (vy: number) => padT + plotH - ((vy - minY) / (maxY - minY)) * plotH;

  const xTicks = graph.unit ? [0, 0.25, 0.5, 0.75, 1] : makeTicks(minX, maxX, 4);
  const yTicks = graph.unit ? [0, 0.25, 0.5, 0.75, 1] : makeTicks(minY, maxY, 4);

  const curvePath =
    rawCurve.length > 1
      ? rawCurve.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)}`).join(' ')
      : '';

  const pointsPath =
    graph.pointLegend && rawPoints.length > 1
      ? rawPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)}`).join(' ')
      : '';

  // For ML17 model selection: highlight the selected candidate index i (1-based)
  const selectedIdx = spec.code === 'ml17' && typeof params.i === 'number' ? params.i - 1 : -1;

  // ML19 shaded half-plane (x1 + x2 + b >= 0)
  const halfPlanePoly =
    spec.code === 'ml19'
      ? computePositiveHalfPlanePolygon(minX, maxX, minY, maxY, params.b ?? -1.5)
      : [];

  // Optional seeded cloud of extra sample points
  const cloudPts = showCloud ? getRealisticNoiseCloud(spec.code) : [];

  const handleSvgPointer = (clientX: number, clientY: number) => {
    if (!interactivePca || !onAngleDrag || !svgRef.current) return;
    const pt = clientToSvg(svgRef.current, clientX, clientY, W, H);
    const vx = minX + ((pt.x - padL) / plotW) * (maxX - minX);
    const vy = minY + ((padT + plotH - pt.y) / plotH) * (maxY - minY);
    if (Math.hypot(vx, vy) < 0.15) return;
    let deg = Math.round((Math.atan2(vy, vx) * 180) / Math.PI);
    if (deg < -45) deg += 180;
    if (deg > 135) deg -= 180;
    deg = Math.max(0, Math.min(90, deg));
    onAngleDrag(deg);
  };

  return (
    <div className="qm-chart-wrap">
      {(graph.pointLegend || graph.curveLegend) && (
        <div className="qm-legend-row">
          {graph.pointLegend && (
            <span className="qm-legend-item">
              <i style={{ background: 'var(--brand)' }} /> {graph.pointLegend}
            </span>
          )}
          {graph.curveLegend && (
            <span className="qm-legend-item">
              <i style={{ background: 'var(--accent)' }} /> {graph.curveLegend}
            </span>
          )}
        </div>
      )}

      <svg
        ref={svgRef}
        className={`qm-chart-svg ${interactivePca ? 'is-interactive' : ''}`}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Đồ thị ${spec.title}`}
        onPointerDown={(e) => {
          if (interactivePca) {
            setDraggingPca(true);
            handleSvgPointer(e.clientX, e.clientY);
          }
        }}
        onPointerMove={(e) => {
          if (draggingPca && interactivePca) {
            handleSvgPointer(e.clientX, e.clientY);
          }
        }}
        onPointerUp={() => setDraggingPca(false)}
        onPointerCancel={() => setDraggingPca(false)}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={padL - 8} y={padT - 8} width={plotW + 16} height={plotH + 16} rx="4" />
          </clipPath>
        </defs>

        {yTicks.map((tv, idx) => {
          const y = sy(tv);
          return (
            <g key={`y-${idx}`}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="var(--line)" strokeWidth="1" />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fontFamily="var(--mono)"
                fill="var(--ink-2)"
              >
                {fmtNum(tv)}
              </text>
            </g>
          );
        })}

        {xTicks.map((tv, idx) => {
          const x = sx(tv);
          return (
            <g key={`x-${idx}`}>
              <line x1={x} y1={padT} x2={x} y2={H - padB} stroke="var(--line)" strokeWidth="1" />
              <text
                x={x}
                y={H - padB + 16}
                textAnchor="middle"
                fontSize="11"
                fontFamily="var(--mono)"
                fill="var(--ink-2)"
              >
                {fmtNum(tv)}
              </text>
            </g>
          );
        })}

        <rect
          x={padL}
          y={padT}
          width={plotW}
          height={plotH}
          fill="none"
          stroke="var(--ink-3)"
          strokeWidth="1.2"
          rx="4"
        />

        {graph.x && (
          <text
            x={padL + plotW / 2}
            y={H - 6}
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="var(--ink-2)"
          >
            {graph.x}
          </text>
        )}
        {graph.y && (
          <text
            x={16}
            y={padT + plotH / 2}
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="var(--ink-2)"
            transform={`rotate(-90 16 ${padT + plotH / 2})`}
          >
            {graph.y}
          </text>
        )}

        <g clipPath={`url(#${clipId})`}>
          {spec.code === 'ml19' && (
            <>
              <rect
                x={sx(minX)}
                y={sy(maxY)}
                width={sx(maxX) - sx(minX)}
                height={sy(minY) - sy(maxY)}
                fill="rgba(214, 90, 34, 0.11)"
              />
              {halfPlanePoly.length >= 3 && (
                <polygon
                  points={halfPlanePoly.map(([px, py]) => `${sx(px).toFixed(1)},${sy(py).toFixed(1)}`).join(' ')}
                  fill="rgba(29, 111, 92, 0.15)"
                />
              )}
            </>
          )}

          {cloudPts.map((cp, idx) => (
            <circle
              key={`cld-${idx}`}
              cx={sx(cp.x)}
              cy={sy(cp.y)}
              r="3.8"
              fill={cp.color || 'var(--brand)'}
              opacity="0.38"
            />
          ))}

          {graph.unit && (
            <line
              x1={sx(0)}
              y1={sy(0)}
              x2={sx(1)}
              y2={sy(1)}
              stroke="var(--ink-3)"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
          )}

          {projections.map((pr, idx) => (
            <g key={`proj-${idx}`}>
              <line
                x1={sx(pr.from[0])}
                y1={sy(pr.from[1])}
                x2={sx(pr.to[0])}
                y2={sy(pr.to[1])}
                stroke="var(--bad)"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <circle
                cx={sx(pr.to[0])}
                cy={sy(pr.to[1])}
                r="4.5"
                fill="var(--surface)"
                stroke="var(--bad)"
                strokeWidth="2"
              />
            </g>
          ))}

          {graph.residual &&
            rawPoints.map((p, idx) => {
              const target = rawCurve[idx];
              if (!target) return null;
              return (
                <g key={`res-${idx}`}>
                  <line
                    x1={sx(p.x)}
                    y1={sy(p.y)}
                    x2={sx(target.x)}
                    y2={sy(target.y)}
                    stroke="var(--bad)"
                    strokeWidth="2.4"
                    strokeDasharray="4 3"
                  />
                  <circle
                    cx={sx(target.x)}
                    cy={sy(target.y)}
                    r="4.5"
                    fill="var(--surface)"
                    stroke="var(--accent)"
                    strokeWidth="2"
                  />
                </g>
              );
            })}

          {pointsPath && (
            <path d={pointsPath} fill="none" stroke="var(--brand)" strokeWidth="2.8" strokeLinecap="round" />
          )}

          {curvePath && (
            <path d={curvePath} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
          )}

          {interactivePca && rawCurve.length === 2 && (
            <>
              <circle
                cx={sx(rawCurve[1].x)}
                cy={sy(rawCurve[1].y)}
                r="8"
                fill="var(--surface)"
                stroke="var(--accent)"
                strokeWidth="3"
                className="qm-drag-pt"
              />
              <circle
                cx={sx(rawCurve[0].x)}
                cy={sy(rawCurve[0].y)}
                r="6.5"
                fill="var(--surface)"
                stroke="var(--accent)"
                strokeWidth="2.5"
                className="qm-drag-pt"
              />
            </>
          )}

          {graph.pointLegend &&
            rawCurve.map((c, idx) => (
              <circle
                key={`cp-${idx}`}
                cx={sx(c.x)}
                cy={sy(c.y)}
                r={idx === selectedIdx ? '7.5' : '5'}
                fill="var(--accent)"
                stroke="var(--surface)"
                strokeWidth="2"
              />
            ))}

          {rawPoints.map((p, idx) => {
            const cx = sx(p.x);
            const cy = sy(p.y);
            const isHi = idx === selectedIdx;
            const dy = cy < padT + 26 ? 18 : idx % 2 === 0 ? -11 : 17;
            const anchor = cx > padL + plotW - 44 ? 'end' : cx < padL + 44 ? 'start' : 'middle';
            return (
              <g key={`pt-${idx}`}>
                {isHi && (
                  <circle cx={cx} cy={cy} r="12" fill="none" stroke="var(--brand)" strokeWidth="2" opacity="0.65" />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={p.label === 'Query' ? '8' : '6.5'}
                  fill={p.color || 'var(--brand)'}
                  stroke="var(--surface)"
                  strokeWidth="2"
                />
                {p.label && (
                  <text
                    x={cx}
                    y={Math.max(padT + 14, Math.min(H - padB - 6, cy + dy))}
                    textAnchor={anchor}
                    fontSize="11.5"
                    fontWeight="700"
                    fill="var(--ink)"
                    paintOrder="stroke"
                    stroke="var(--surface-2)"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  >
                    {p.label}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

export default function InteractiveLabStory({
  spec,
  back,
  onSelectLesson,
  onOpenCapstone,
}: InteractiveLabStoryProps) {
  const lab = useMemo(() => labs.find((l) => l.code === spec.labCode), [spec.labCode]);

  const initialParams = useMemo(() => {
    const out: Record<string, number> = {};
    lab?.controls.forEach((c) => {
      out[c.key] = c.value;
    });
    return out;
  }, [lab]);

  const [phase, setPhase] = useState<StoryPhase>('intro');
  const [beat, setBeat] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const [guessChecked, setGuessChecked] = useState(false);
  const [quickGuess, setQuickGuess] = useState<number | null>(null);

  const [params, setParams] = useState<Record<string, number>>(initialParams);
  const [usedPresets, setUsedPresets] = useState<string[]>([]);
  const [usedSlider, setUsedSlider] = useState(false);
  const [lastReaction, setLastReaction] = useState<string>('');

  const [clozeVals, setClozeVals] = useState<(string | null)[]>(() => spec.cloze.answers.map(() => null));
  const [clozeState, setClozeState] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [clozeShake, setClozeShake] = useState(false);

  const [matched, setMatched] = useState<number[]>([]);
  const [slips, setSlips] = useState(0);

  // Brilliant-inspired UI helpers: collapsible table, cloud view, ML19 Decision Box state
  const [showTable, setShowTable] = useState(false);
  const [showCloud, setShowCloud] = useState(false);
  const [dboxX1, setDboxX1] = useState<0 | 1>(1);
  const [dboxX2, setDboxX2] = useState<0 | 1>(0);
  const [triedXorFail, setTriedXorFail] = useState(false);

  // Reset full state whenever switching to another lesson code
  useEffect(() => {
    setPhase('intro');
    setBeat(0);
    setGuess(null);
    setGuessChecked(false);
    setQuickGuess(null);
    setParams(initialParams);
    setUsedPresets([]);
    setUsedSlider(false);
    setLastReaction('');
    setClozeVals(spec.cloze.answers.map(() => null));
    setClozeState('idle');
    setClozeShake(false);
    setMatched([]);
    setSlips(0);
    setShowTable(false);
    setShowCloud(false);
    setDboxX1(1);
    setDboxX2(0);
    setTriedXorFail(false);
  }, [spec.code, initialParams, spec.cloze.answers.length]);

  const result = useMemo(() => {
    if (!lab) return null;
    return lab.run(params);
  }, [lab, params]);

  const missions: MissionItem[] = [
    { ok: guessChecked, label: 'Đoán kết quả trước khi thử' },
    { ok: usedPresets.includes('a'), label: spec.presets[0].missionLabel },
    { ok: usedPresets.includes('b') || usedSlider, label: spec.presets[1].missionLabel },
    { ok: clozeState === 'right', label: 'Khóa quy tắc ở bước Chọn' },
  ];
  const missionsDone = missions.filter((m) => m.ok).length;
  const playDone = usedPresets.includes('a') && (usedPresets.includes('b') || usedSlider);
  const stars = slips === 0 ? 3 : slips <= 2 ? 2 : 1;

  const applyPreset = (id: 'a' | 'b') => {
    const pr = spec.presets.find((p) => p.id === id);
    if (!pr) return;
    setParams((prev) => ({ ...prev, ...pr.params }));
    setUsedPresets((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setLastReaction(pr.reaction);
  };

  const handleSlider = (key: string, val: number) => {
    const next = { ...params, [key]: val };
    setParams(next);
    setUsedSlider(true);
    if (lab) {
      setLastReaction(lab.run(next).text);
    }
  };

  const checkGuess = () => {
    if (guess === null || guessChecked) return;
    setGuessChecked(true);
    if (guess !== spec.predictCorrect) {
      setSlips((s) => s + 1);
    }
  };

  const checkCloze = () => {
    const ok = spec.cloze.answers.every((ans, i) => clozeVals[i] === ans);
    if (ok) {
      setClozeState('right');
    } else {
      setClozeState('wrong');
      setSlips((s) => s + 1);
      setClozeShake(true);
      setTimeout(() => setClozeShake(false), 380);
    }
  };

  const resetLesson = () => {
    setPhase('intro');
    setBeat(0);
    setGuess(null);
    setGuessChecked(false);
    setQuickGuess(null);
    setParams(initialParams);
    setUsedPresets([]);
    setUsedSlider(false);
    setLastReaction('');
    setClozeVals(spec.cloze.answers.map(() => null));
    setClozeState('idle');
    setMatched([]);
    setSlips(0);
  };

  // Dialogue computation
  const dialogue = (() => {
    if (phase === 'intro') {
      if (beat < 2) {
        const cur = spec.introBeats[beat];
        return { who: cur.who, mood: 'happy' as const, text: cur.text };
      }
      if (!guessChecked) {
        return {
          who: 'linh' as const,
          mood: 'think' as const,
          text: spec.predictQuestion,
        };
      }
      const isOk = guess === spec.predictCorrect;
      return {
        who: 'ban' as const,
        mood: isOk ? ('wow' as const) : ('think' as const),
        text: spec.predictTruth,
      };
    }

    if (phase === 'play') {
      return {
        who: playDone ? ('ban' as const) : ('linh' as const),
        mood: playDone ? ('wow' as const) : ('happy' as const),
        text: lastReaction || spec.playIntro,
      };
    }

    if (phase === 'choice') {
      if (clozeState === 'right') {
        return {
          who: 'ban' as const,
          mood: 'wow' as const,
          text: spec.choiceSolvedSummary,
        };
      }
      if (clozeState === 'wrong') {
        return {
          who: 'linh' as const,
          mood: 'worry' as const,
          text: spec.choiceHint,
        };
      }
      return {
        who: 'linh' as const,
        mood: 'think' as const,
        text: spec.choiceIntro,
      };
    }

    if (matched.length < spec.recall.length) {
      return {
        who: 'linh' as const,
        mood: 'think' as const,
        text: `Ghép đủ **${spec.recall.length} cặp khái niệm** (${matched.length}/${spec.recall.length}) để mở khóa thẻ tổng kết!`,
      };
    }
    return {
      who: 'ban' as const,
      mood: 'wow' as const,
      text: `Xong **${spec.labCode} · ${spec.title}**! Bạn đã nắm cả trực giác hình ảnh lẫn công thức đằng sau.`,
    };
  })();

  // Left main interactive stage
  const stage = (() => {
    if (!lab || !result) {
      return <p>Không tìm thấy dữ liệu mô phỏng cho {spec.labCode}.</p>;
    }

    if (phase === 'debrief') {
      if (matched.length < spec.recall.length) {
        return (
          <div className="qm-debrief">
            <span className="qm-eyebrow">Ôn nhanh trước khi tổng kết · {spec.labCode}</span>
            <h2>Ghép 3 khái niệm cốt lõi vừa học</h2>
            <RecallMatch
              pairs={spec.recall}
              matched={matched}
              onMatch={(id) => setMatched((m) => (m.includes(id) ? m : [...m, id]))}
              onMiss={() => setSlips((s) => s + 1)}
            />
          </div>
        );
      }

      return (
        <div className="qm-debrief">
          <div className="qm-stars">
            <b>{'★'.repeat(stars) + '☆'.repeat(3 - stars)}</b>
            <span>
              {spec.labCode} · {missionsDone}/{missions.length} nhiệm vụ · {slips} lần nhầm
            </span>
          </div>
          <h2>{spec.debriefTitle}</h2>
          <VerdictBox
            guess={guess}
            correctGuess={spec.predictCorrect}
            pickedText={guess !== null ? spec.predictOptions[guess] : undefined}
            truthText={spec.predictTruth}
          />
          <ul className="qm-takeaways">
            {spec.takeaways.map((t, i) => (
              <li key={i}>
                <b>{t.title}:</b> <RichText text={t.body} />
              </li>
            ))}
          </ul>
          <div className="qm-formula-box">
            <small>{spec.formulaLabel}</small>
            <strong>{spec.formulaText}</strong>
          </div>
          {spec.llmBridge && (
            <div className="qm-teach-box">
              <b>🤖 Ứng dụng vào Mini-LLM của bạn</b>
              <span>
                <RichText text={spec.llmBridge} />
              </span>
            </div>
          )}
        </div>
      );
    }

    if (phase === 'choice') {
      return (
        <div className="qm-debrief">
          <div className="qm-stage-top">
            <b>3. Chốt quy tắc · {spec.labCode}</b>
            <span className="qm-count">Kéo thả hoặc bấm thẻ</span>
          </div>
          <p className="qm-stage-note">{spec.choiceIntro}</p>
          <ClozeChallenge
            spec={spec.cloze}
            values={clozeVals}
            onChange={(next) => {
              setClozeVals(next);
              if (clozeState !== 'idle') setClozeState('idle');
            }}
            checkedState={clozeState}
            shaking={clozeShake}
          />
          {clozeState === 'right' && (
            <StepSolveCard
              tone="good"
              badge="✓ Đã nắm quy tắc"
              title={spec.choiceSolvedTitle}
              summary={spec.choiceSolvedSummary}
              visual={
                <div className="qm-vis-steps">
                  {spec.choiceSolvedSteps.map((st, idx) => (
                    <React.Fragment key={idx}>
                      <span className={`qm-vis-pill ${idx === spec.choiceSolvedSteps.length - 1 ? 'ok' : 'accent'}`}>
                        {st}
                      </span>
                      {idx < spec.choiceSolvedSteps.length - 1 && <span>→</span>}
                    </React.Fragment>
                  ))}
                </div>
              }
            />
          )}
        </div>
      );
    }

    // Story & Play stages both show the live visual model so learners see real data right away!
    const supportsCloud = ['ml08', 'ml12', 'ml18', 'ml25'].includes(spec.code);
    const curBias19 = params.b ?? -1.5;
    const z19 = dboxX1 + dboxX2 + curBias19;
    const ledOn = z19 >= 0;

    return (
      <>
        <div className="qm-stage-top">
          <b>{spec.stageTitle}</b>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            {supportsCloud && (
              <button
                type="button"
                className={`qm-morph-step ${showCloud ? 'on' : ''}`}
                onClick={() => setShowCloud((v) => !v)}
              >
                {showCloud ? '✓ Dữ liệu thực tế' : '+ Đám điểm thực tế'}
              </button>
            )}
            <span className="qm-count">{spec.labCode}</span>
          </div>
        </div>

        {phase === 'play' && spec.code === 'ml25' && (
          <span className="qm-drag-hint">✋ Kéo trực tiếp đầu trục màu cam trên đồ thị để xoay góc PCA!</span>
        )}

        <LabGraphVisual
          spec={spec}
          graph={result.graph}
          params={params}
          interactivePca={phase === 'play' && spec.code === 'ml25'}
          onAngleDrag={(deg) => handleSlider('angle', deg)}
          showCloud={showCloud}
        />

        {phase === 'play' && spec.code === 'ml19' && (
          <div className="qm-dbox">
            <div className="qm-dbox-top">
              <b>🔌 Hộp Quyết Định (Decision Box)</b>
              <span className={`qm-dbox-led ${ledOn ? 'is-lit' : ''}`}>
                {ledOn ? '💡 ĐÈN BẬT (ŷ = 1)' : '○ ĐÈN TẮT (ŷ = 0)'} · z = {fmtNum(z19)}
              </span>
            </div>
            <div className="qm-dbox-controls">
              <button
                type="button"
                className={`qm-dbox-sw ${dboxX1 === 1 ? 'on' : ''}`}
                onClick={() => setDboxX1((v) => (v === 1 ? 0 : 1))}
              >
                x₁: {dboxX1 === 1 ? 'BẬT (1)' : 'TẮT (0)'}
              </button>
              <button
                type="button"
                className={`qm-dbox-sw ${dboxX2 === 1 ? 'on' : ''}`}
                onClick={() => setDboxX2((v) => (v === 1 ? 0 : 1))}
              >
                x₂: {dboxX2 === 1 ? 'BẬT (1)' : 'TẮT (0)'}
              </button>
              <div className="qm-dbox-bias">
                <span>Bias b = {fmtNum(curBias19)}</span>
                <button
                  type="button"
                  aria-label="Giảm Bias b"
                  onClick={() => handleSlider('b', Math.max(-2.5, Number((curBias19 - 0.5).toFixed(1))))}
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label="Tăng Bias b"
                  onClick={() => handleSlider('b', Math.min(0.5, Number((curBias19 + 0.5).toFixed(1))))}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="qm-rev-btn"
                onClick={() => setTriedXorFail((v) => !v)}
              >
                {triedXorFail ? 'Ẩn thử thách XOR' : '⚡ Thử giải XOR với 1 hộp!'}
              </button>
            </div>
            {triedXorFail && (
              <StepSolveCard
                tone="warn"
                badge="💡 Phát hiện giới hạn"
                title="1 Hộp Quyết Định (1 đường thẳng) KHÔNG giải nổi XOR!"
                summary="Vì `(0,1)` và `(1,0)` có tổng `x₁+x₂ = 1`, còn `(1,1)` có tổng `2 > 1`: hễ bạn hạ bias để bật `(0,1)` và `(1,0)` thì `(1,1)` càng vượt ngưỡng mạnh hơn (`1` luôn)! Cần ghép nhiều nơron qua tầng ẩn (ML21)."
              />
            )}
          </div>
        )}

        {result.stats && result.stats.length > 0 && (
          <div className="qm-stat-row">
            {result.stats.map(([label, val], idx) => (
              <div key={idx} className={`qm-stat-tile ${idx === 0 ? 'good' : ''}`}>
                <small>{label}</small>
                <b>{fmtNum(val)}</b>
              </div>
            ))}
          </div>
        )}

        {result.rows && result.rows.length > 0 && (
          <>
            <button
              type="button"
              className="qm-table-toggle"
              onClick={() => setShowTable((v) => !v)}
              aria-expanded={showTable}
            >
              {showTable
                ? '▲ Thu gọn bảng số từng mẫu'
                : `📋 Xem bảng số từng mẫu (${result.rows.length} dòng) ▾`}
            </button>
            {showTable && (
              <div className="qm-mini-table-wrap">
                <table className="qm-mini-table">
                  <thead>
                    <tr>
                      {result.headers.map((h, i) => (
                        <th key={i}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.slice(0, 6).map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx}>{fmtNum(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        <p className="qm-stage-note">
          <RichText text={phase === 'intro' && beat < 2 ? spec.introBeats[beat].note : result.text} />
        </p>

        {phase === 'play' && playDone && (
          <StepSolveCard
            tone="info"
            badge="✓ Đã mở khóa trực giác"
            title={spec.playSolvedTitle}
            summary={spec.playSolvedSummary}
          />
        )}
      </>
    );
  })();

  // Right sidebar interactive controls
  const controls = (() => {
    if (phase === 'intro') {
      const hintBox = spec.warmupHint ? (
        <div className="qm-teach-box">
          <b>💡 Gợi ý mở đầu (Dễ hiểu như toán cấp 3)</b>
          <span>
            <RichText text={spec.warmupHint} />
          </span>
        </div>
      ) : null;

      if (beat < 2) {
        if (!hintBox && !(beat === 1 && spec.quickCalc)) return undefined;
        return (
          <>
            {hintBox}
            {beat === 1 && spec.quickCalc && (
              <div className="qm-quick-calc">
                <span className="qm-eyebrow">⚡ Nháp 10 giây</span>
                <p className="qm-quick-prompt">
                  <RichText text={spec.quickCalc.prompt} />
                </p>
                <McqGroup
                  label="Tính nhẩm nhanh"
                  options={spec.quickCalc.options}
                  selected={quickGuess}
                  onSelect={(i) => setQuickGuess(i)}
                  correctIndex={quickGuess !== null ? spec.quickCalc.correct : null}
                />
                {quickGuess !== null && (
                  <StepSolveCard
                    tone={quickGuess === spec.quickCalc.correct ? 'good' : 'info'}
                    badge={quickGuess === spec.quickCalc.correct ? '✓ Chuẩn rồi!' : '💡 Nháp nhanh'}
                    title={spec.quickCalc.options[spec.quickCalc.correct]}
                    summary={spec.quickCalc.feedback}
                  />
                )}
              </div>
            )}
          </>
        );
      }
      return (
        <>
          {hintBox}
          <PredictCheckControls
            options={spec.predictOptions}
            selected={guess}
            checked={guessChecked}
            correctIndex={spec.predictCorrect}
            truthSummary={spec.predictTruth}
            onSelect={(i) => setGuess(i)}
          />
        </>
      );
    }

    if (phase === 'play') {
      return (
        <>
          <div className="qm-subtabs" role="group" aria-label="Kịch bản thử nghiệm nhanh">
            {spec.presets.map((pr) => {
              const active = usedPresets.includes(pr.id);
              return (
                <button
                  key={pr.id}
                  type="button"
                  className={`qm-subtab ${active ? 'on' : ''}`}
                  onClick={() => applyPreset(pr.id)}
                >
                  {active ? '✓ ' : ''}
                  {pr.label}
                </button>
              );
            })}
          </div>

          {lab?.controls.map((c) => {
            const val = params[c.key] ?? c.value;
            return (
              <div key={c.key} className="qm-slider-card">
                <div className="qm-slider-head">
                  <span>{c.label}</span>
                  <output>
                    {fmtNum(val)}
                    {c.unit ? ` ${c.unit}` : ''}
                  </output>
                </div>
                <input
                  type="range"
                  min={c.min}
                  max={c.max}
                  step={c.step}
                  value={val}
                  aria-label={c.label}
                  onChange={(e) => handleSlider(c.key, Number(e.target.value))}
                />
              </div>
            );
          })}
        </>
      );
    }

    if (phase === 'choice') {
      return (
        <p className="qm-side-hint">
          💡 <RichText text={spec.choiceHint} />
        </p>
      );
    }

    return undefined;
  })();

  // Right sidebar action buttons
  const actions = (() => {
    if (phase === 'intro') {
      return (
        <PredictActions
          beat={beat}
          predictBeat={2}
          guess={guess}
          guessChecked={guessChecked}
          onNextBeat={() => setBeat((b) => Math.min(2, b + 1))}
          onJumpPredict={() => setBeat(2)}
          onCheckGuess={checkGuess}
          onEnterPlay={() => setPhase('play')}
          onReplay={() => {
            setBeat(0);
            setGuess(null);
            setGuessChecked(false);
          }}
        />
      );
    }

    if (phase === 'play') {
      return (
        <>
          <button type="button" className="qm-btn primary" onClick={() => setPhase('choice')}>
            {playDone ? 'Sang phần Chọn & Chốt quy tắc →' : 'Tiếp tục sang phần Chọn →'}
          </button>
          <button
            type="button"
            className="qm-btn ghost"
            onClick={() => {
              setParams(initialParams);
              setLastReaction('');
            }}
          >
            Đặt lại tham số
          </button>
        </>
      );
    }

    if (phase === 'choice') {
      const filled = clozeVals.every((v) => v !== null);
      if (clozeState === 'right') {
        return (
          <button type="button" className="qm-btn primary" onClick={() => setPhase('debrief')}>
            Tổng kết & Ghép thẻ →
          </button>
        );
      }
      return (
        <>
          <button type="button" className="qm-btn primary" disabled={!filled} onClick={checkCloze}>
            Kiểm tra quy tắc
          </button>
          <button
            type="button"
            className="qm-btn ghost"
            onClick={() => {
              setClozeVals(spec.cloze.answers.map(() => null));
              setClozeState('idle');
            }}
          >
            Xóa các ô
          </button>
        </>
      );
    }

    // debrief
    return (
      <>
        {spec.code === 'ml28' && onOpenCapstone && (
          <button type="button" className="qm-btn primary" onClick={onOpenCapstone}>
            🚀 Mở Xưởng ML &amp; Mini-LLM →
          </button>
        )}
        <button
          type="button"
          className={spec.code === 'ml28' && onOpenCapstone ? 'qm-btn ghost' : 'qm-btn primary'}
          onClick={() => onSelectLesson(spec.nextCode)}
        >
          Bài tiếp theo ({spec.nextCode.toUpperCase()}) →
        </button>
        <button type="button" className="qm-btn ghost" onClick={resetLesson}>
          Học lại bài này
        </button>
      </>
    );
  })();

  return (
    <StoryFrame
      lessonCode={spec.code}
      lessonTitle={spec.title}
      phase={phase}
      onPhaseChange={setPhase}
      onSelectLesson={onSelectLesson}
      onBack={back}
      slips={slips}
      missionsCompleted={missionsDone}
      missionsTotal={missions.length}
      contextTag={`${spec.labCode} · ${spec.title}`}
      contextText={lab?.context || spec.stageTitle}
      missions={missions}
      dialogue={dialogue}
      stage={stage}
      controls={controls}
      actions={actions}
    />
  );
}
