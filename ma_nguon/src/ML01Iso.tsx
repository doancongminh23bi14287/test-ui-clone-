import React from 'react';

export type Mood = 'happy' | 'think' | 'worry' | 'wow';
export type Features = [boolean, boolean, boolean]; // [bed, desk, closet]

const COS30 = Math.cos(Math.PI / 6);

const PALETTE = {
  floor: ['#f4e7ce', '#dec79e', '#c6a97d'],
  wall: ['#fbf3e2', '#ede0c6', '#dccaa6'],
  wood: ['#efc996', '#d6a164', '#b88047'],
  cream: ['#fffaf1', '#f3e7d1', '#dfd0b4'],
  coral: ['#ffc9a7', '#f08b55', '#d4662c'],
  teal: ['#a8ded0', '#58b39c', '#328d78'],
  blue: ['#d6e7f9', '#9bc2ec', '#6997ce'],
  steel: ['#eef2f4', '#c5d0d5', '#95a5ad'],
  dark: ['#766d64', '#524a42', '#37302b'],
  leaf: ['#cce8ae', '#70b164', '#4a8542'],
} as const;

type Mat = keyof typeof PALETTE;

function isoPoint(x: number, y: number, z: number, u: number): [number, number] {
  return [(x - y) * COS30 * u, (x + y) * 0.5 * u - z * u];
}

function isoPoly(pts: [number, number, number][], u: number): string {
  return (
    'M' +
    pts
      .map((p) => {
        const [px, py] = isoPoint(p[0], p[1], p[2], u);
        return `${px.toFixed(1)} ${py.toFixed(1)}`;
      })
      .join('L') +
    'Z'
  );
}

function isoLine(pts: [number, number, number][], u: number): string {
  return (
    'M' +
    pts
      .map((p) => {
        const [px, py] = isoPoint(p[0], p[1], p[2], u);
        return `${px.toFixed(1)} ${py.toFixed(1)}`;
      })
      .join('L')
  );
}

interface BoxProps {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  mat: Mat;
  u: number;
  highlight?: boolean;
}

/** Draw an isometric 3D box using top, left, and right faces. */
function IsoBox({ x, y, z, w, d, h, mat, u, highlight }: BoxProps) {
  const m = PALETTE[mat];
  const t = z + h;
  const strokeCls = highlight ? 'qm-iso-ink qm-iso-hi' : 'qm-iso-ink';
  return (
    <g>
      <path
        d={isoPoly(
          [
            [x, y + d, t],
            [x + w, y + d, t],
            [x + w, y + d, z],
            [x, y + d, z],
          ],
          u,
        )}
        fill={m[1]}
        className={strokeCls}
      />
      <path
        d={isoPoly(
          [
            [x + w, y, t],
            [x + w, y + d, t],
            [x + w, y + d, z],
            [x + w, y, z],
          ],
          u,
        )}
        fill={m[2]}
        className={strokeCls}
      />
      <path
        d={isoPoly(
          [
            [x, y, t],
            [x + w, y, t],
            [x + w, y + d, t],
            [x, y + d, t],
          ],
          u,
        )}
        fill={m[0]}
        className={strokeCls}
      />
    </g>
  );
}

/** Expressive character avatar matching Quán Mây's clean SVG style. */
export function CharacterAvatar({
  who,
  mood = 'happy',
}: {
  who: 'linh' | 'ban';
  mood?: Mood;
}) {
  const hair = who === 'linh' ? '#2b1d18' : '#1f2d36';
  const brows =
    mood === 'worry' ? (
      <path d="M21 25l8-3M43 25l-8-3" />
    ) : mood === 'wow' ? (
      <path d="M21 22h8M35 22h8" />
    ) : null;
  const mouth =
    mood === 'worry' ? (
      <path d="M26 43q6-6 12 0" />
    ) : mood === 'wow' ? (
      <ellipse cx="32" cy="42" rx="4" ry="5" fill="#5a3522" />
    ) : mood === 'think' ? (
      <path d="M27 42h10" />
    ) : (
      <path d="M25 39q7 7 14 0" />
    );

  return (
    <svg className={`qm-ava qm-ava-${who}`} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="31" className="qm-ava-bg" />
      <path d="M12 61c2-11 10-14 20-14s18 3 20 14a31 31 0 0 1-40 0Z" className="qm-ava-shirt" />
      <circle cx="32" cy="31" r="18" fill="#f1c7a1" />
      {who === 'linh' ? (
        <>
          <circle cx="32" cy="10" r="7" fill={hair} />
          <path
            d="M13 35C10 15 23 11 32 11s22 5 19 24c-3-10-9-12-15-17-6 7-15 9-23 17Z"
            fill={hair}
          />
        </>
      ) : (
        <path
          d="M14 29c-2-16 11-20 20-19 12 1 19 9 16 20-5-9-13-7-20-13-4 6-9 9-16 12Z"
          fill={hair}
        />
      )}
      <circle cx="25" cy="31" r="2.3" fill="#23170f" />
      <circle cx="39" cy="31" r="2.3" fill="#23170f" />
      <g fill="none" stroke="#5a3522" strokeWidth="2.2" strokeLinecap="round">
        {brows}
        {mouth}
      </g>
    </svg>
  );
}

interface IsoRoomProps {
  features: Features;
  label?: string;
  badge?: string;
  badgeTone?: 'plain' | 'good' | 'bad' | 'warm';
  interactive?: boolean;
  onToggle?: (idx: 0 | 1 | 2) => void;
  highlightFeature?: 0 | 1 | 2 | null;
  dimUnfocused?: boolean;
  compact?: boolean;
  statusRing?: 'none' | 'good' | 'bad' | 'scan';
}

/**
 * Isometric room SVG where each of the 3 ML features [bed, desk, closet]
 * is rendered at a fixed spatial slot and can be clicked or highlighted in sync with data.
 */
export function IsoRoom({
  features,
  label,
  badge,
  badgeTone = 'plain',
  interactive = false,
  onToggle,
  highlightFeature = null,
  dimUnfocused = false,
  compact = false,
  statusRing = 'none',
}: IsoRoomProps) {
  const u = compact ? 27 : 44;
  const w = 4.4;
  const d = 4.2;
  const wallH = 2.25;

  const isDim = (idx: 0 | 1 | 2) => dimUnfocused && highlightFeature !== null && highlightFeature !== idx;
  const isHi = (idx: 0 | 1 | 2) => highlightFeature === idx;

  const winPos = isoPoint(2.3, 0, 1.55, u);
  const signPos = badge ? isoPoint(0.25, 0.25, 2.75, u) : null;
  const badgeW = badge ? Math.max(46, badge.length * 7.2 + 20) : 0;

  // Interactive footprint outlines for absent furniture
  const bedGhost = isoPoly(
    [
      [0.3, 2.05, 0.02],
      [1.85, 2.05, 0.02],
      [1.85, 3.65, 0.02],
      [0.3, 3.65, 0.02],
    ],
    u,
  );
  const deskGhost = isoPoly(
    [
      [2.4, 0.45, 0.02],
      [3.95, 0.45, 0.02],
      [3.95, 1.65, 0.02],
      [2.4, 1.65, 0.02],
    ],
    u,
  );
  const closetGhost = isoPoly(
    [
      [0.3, 0.3, 0.02],
      [1.55, 0.3, 0.02],
      [1.55, 1.25, 0.02],
      [0.3, 1.25, 0.02],
    ],
    u,
  );

  const bedLabelPos = isoPoint(1.08, 2.85, 0.05, u);
  const deskLabelPos = isoPoint(3.18, 1.05, 0.05, u);
  const closetLabelPos = isoPoint(0.92, 0.78, 0.05, u);

  return (
    <svg
      className={`qm-room-svg ${compact ? 'is-compact' : ''} ring-${statusRing}`}
      viewBox={compact ? '-128 -96 256 226' : '-205 -152 410 356'}
      role={interactive ? 'group' : 'img'}
      aria-label={label || 'Phòng mô phỏng'}
    >
      {/* Subtle blueprint floor grid */}
      <g className="qm-iso-grid">
        {Array.from({ length: 6 }, (_, i) => i).map((i) => (
          <path key={`gx-${i}`} d={isoLine([[i, -0.35, -0.25], [i, d + 0.35, -0.25]], u)} />
        ))}
        {Array.from({ length: 6 }, (_, j) => j).map((j) => (
          <path key={`gy-${j}`} d={isoLine([[-0.35, j, -0.25], [w + 0.35, j, -0.25]], u)} />
        ))}
      </g>

      {/* Floor slab + wood plank seams */}
      <IsoBox x={0} y={0} z={-0.24} w={w} d={d} h={0.24} mat="floor" u={u} />
      {[1, 2, 3].map((i) => (
        <path key={`s1-${i}`} d={isoLine([[i, 0.08, 0], [i, d - 0.08, 0]], u)} className="qm-iso-seam" />
      ))}
      {[1, 2, 3].map((j) => (
        <path key={`s2-${j}`} d={isoLine([[0.08, j, 0], [w - 0.08, j, 0]], u)} className="qm-iso-seam" />
      ))}

      {/* Back and left walls */}
      <IsoBox x={-0.2} y={-0.2} z={0} w={0.2} d={d + 0.2} h={wallH} mat="wall" u={u} />
      <IsoBox x={0} y={-0.2} z={0} w={w} d={0.2} h={wallH} mat="wall" u={u} />

      {/* Window on back wall */}
      <g transform={`matrix(${COS30} 0.5 0 1 ${winPos[0].toFixed(1)} ${winPos[1].toFixed(1)})`}>
        <rect
          width={compact ? 42 : 68}
          height={compact ? 30 : 48}
          rx={4}
          className="qm-iso-glass"
        />
        <path
          d={`M${compact ? 21 : 34} 0v${compact ? 30 : 48}M0 ${compact ? 15 : 24}h${compact ? 42 : 68}`}
          className="qm-iso-frame"
        />
      </g>

      {/* Feature 2: Closet / Tủ quần áo (back-left corner) */}
      <g
        className={`qm-furn-slot ${features[2] ? 'is-on' : 'is-off'} ${isHi(2) ? 'is-hi' : ''} ${isDim(2) ? 'is-dim' : ''} ${interactive ? 'is-clickable' : ''}`}
        onClick={interactive && onToggle ? () => onToggle(2) : undefined}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-pressed={interactive ? features[2] : undefined}
        aria-label={interactive ? `Tủ quần áo: ${features[2] ? 'Có (1)' : 'Không (0)'}` : undefined}
        onKeyDown={
          interactive && onToggle
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggle(2);
                }
              }
            : undefined
        }
      >
        {features[2] ? (
          <g className="qm-pop">
            <IsoBox x={0.3} y={0.3} z={0} w={1.2} d={0.85} h={1.55} mat="teal" u={u} highlight={isHi(2)} />
            <path d={isoLine([[0.9, 1.16, 0.12], [0.9, 1.16, 1.42]], u)} className="qm-iso-ink" />
          </g>
        ) : interactive ? (
          <g className="qm-slot-ghost">
            <path d={closetGhost} />
            <text x={closetLabelPos[0]} y={closetLabelPos[1] + 4} textAnchor="middle">
              + Tủ
            </text>
          </g>
        ) : null}
      </g>

      {/* Feature 1: Desk + Laptop / Bàn làm việc (back-right) */}
      <g
        className={`qm-furn-slot ${features[1] ? 'is-on' : 'is-off'} ${isHi(1) ? 'is-hi' : ''} ${isDim(1) ? 'is-dim' : ''} ${interactive ? 'is-clickable' : ''}`}
        onClick={interactive && onToggle ? () => onToggle(1) : undefined}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-pressed={interactive ? features[1] : undefined}
        aria-label={interactive ? `Bàn làm việc: ${features[1] ? 'Có (1)' : 'Không (0)'}` : undefined}
        onKeyDown={
          interactive && onToggle
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggle(1);
                }
              }
            : undefined
        }
      >
        {features[1] ? (
          <g className="qm-pop">
            {/* Desk legs + top */}
            <IsoBox x={2.48} y={0.5} z={0} w={0.14} d={0.14} h={0.62} mat="dark" u={u} />
            <IsoBox x={3.72} y={0.5} z={0} w={0.14} d={0.14} h={0.62} mat="dark" u={u} />
            <IsoBox x={3.72} y={1.36} z={0} w={0.14} d={0.14} h={0.62} mat="dark" u={u} />
            <IsoBox x={2.48} y={1.36} z={0} w={0.14} d={0.14} h={0.62} mat="dark" u={u} />
            <IsoBox x={2.38} y={0.44} z={0.62} w={1.55} d={1.08} h={0.11} mat="wood" u={u} highlight={isHi(1)} />
            {/* Laptop on desk */}
            <IsoBox x={2.86} y={0.82} z={0.73} w={0.62} d={0.44} h={0.05} mat="steel" u={u} />
            <IsoBox x={2.86} y={0.76} z={0.78} w={0.62} d={0.06} h={0.42} mat="blue" u={u} highlight={isHi(1)} />
            {/* Small stool in front */}
            <IsoBox x={2.96} y={1.74} z={0} w={0.46} d={0.46} h={0.42} mat="steel" u={u} />
          </g>
        ) : interactive ? (
          <g className="qm-slot-ghost">
            <path d={deskGhost} />
            <text x={deskLabelPos[0]} y={deskLabelPos[1] + 4} textAnchor="middle">
              + Bàn
            </text>
          </g>
        ) : null}
      </g>

      {/* Feature 0: Bed / Giường (front-left) */}
      <g
        className={`qm-furn-slot ${features[0] ? 'is-on' : 'is-off'} ${isHi(0) ? 'is-hi' : ''} ${isDim(0) ? 'is-dim' : ''} ${interactive ? 'is-clickable' : ''}`}
        onClick={interactive && onToggle ? () => onToggle(0) : undefined}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-pressed={interactive ? features[0] : undefined}
        aria-label={interactive ? `Giường: ${features[0] ? 'Có (1)' : 'Không (0)'}` : undefined}
        onKeyDown={
          interactive && onToggle
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggle(0);
                }
              }
            : undefined
        }
      >
        {features[0] ? (
          <g className="qm-pop">
            {/* Frame + mattress + blanket + pillow */}
            <IsoBox x={0.32} y={2.05} z={0} w={1.58} d={1.45} h={0.28} mat="wood" u={u} highlight={isHi(0)} />
            <IsoBox x={0.32} y={2.05} z={0.28} w={0.2} d={1.45} h={0.48} mat="wood" u={u} />
            <IsoBox x={0.52} y={2.12} z={0.28} w={1.32} d={1.31} h={0.18} mat="cream" u={u} />
            <IsoBox x={0.94} y={2.12} z={0.3} w={0.91} d={1.31} h={0.19} mat="coral" u={u} highlight={isHi(0)} />
            <IsoBox x={0.56} y={2.36} z={0.46} w={0.32} d={0.78} h={0.11} mat="cream" u={u} />
          </g>
        ) : interactive ? (
          <g className="qm-slot-ghost">
            <path d={bedGhost} />
            <text x={bedLabelPos[0]} y={bedLabelPos[1] + 4} textAnchor="middle">
              + Giường
            </text>
          </g>
        ) : null}
      </g>

      {/* Optional floating status pill */}
      {badge && signPos && (
        <g className={`qm-iso-pill tone-${badgeTone}`} transform={`translate(${signPos[0].toFixed(1)} ${signPos[1].toFixed(1)})`}>
          <rect x={-badgeW / 2 + 2} y={-10} width={badgeW} height={22} rx={11} className="qm-iso-drop" />
          <rect x={-badgeW / 2} y={-12} width={badgeW} height={22} rx={11} className="qm-iso-chip" />
          <text y={3} textAnchor="middle">
            {badge}
          </text>
        </g>
      )}
    </svg>
  );
}
