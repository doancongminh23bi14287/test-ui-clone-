import StoryStudio, { CatalogSelection, StoryCatalog, parseDemoLesson } from './StoryStudio';
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import ML23 from './ML23';
import ML03 from './ML03';
import MLCourse from './MLCourse';
import './ml03.css';

type P = { x: number; y: number; group: number; name?: string };
const pts: P[] = [
  { x: -10, y: 18, group: 0, name: 'Erzurum' },
  { x: -6, y: 22, group: 0 },
  { x: 0, y: 10, group: 0 },
  { x: -4, y: 25, group: 1 },
  { x: -2, y: 27, group: 1 },
  { x: 1, y: 24, group: 1 },
  { x: 4, y: 31, group: 1 },
  { x: 8, y: 22, group: 1 },
  { x: 10, y: 26, group: 1 },
  { x: 12, y: 29, group: 1 },
  { x: 14, y: 31, group: 2 },
  { x: 13, y: 35, group: 2 },
  { x: 12, y: 37, group: 2 },
  { x: 17, y: 24, group: 2 },
  { x: 27, y: 27, group: 2 },
  { x: 28, y: 26, group: 2 },
  { x: 29, y: 25, group: 2 },
  { x: 26, y: 24, group: 2 },
  { x: 29, y: 23, group: 2 },
  { x: 28, y: 22, group: 2 },
  { x: 27, y: 19, group: 2 },
  { x: 10, y: 18, group: 1 },
  { x: 12, y: 16, group: 1 },
  { x: 14, y: 14, group: 1 },
  { x: 19, y: 10, group: 1 },
  { x: 21, y: 13, group: 1 },
  { x: 24, y: 12, group: 1 },
  { x: 26, y: 10, group: 1 },
  { x: 28, y: 11, group: 1 },
  { x: 30, y: 8, group: 1 },
  { x: 22, y: 8, group: 1 },
  { x: 6, y: 26, group: 1 },
  { x: 7, y: 28, group: 1 },
];

const x = (n: number) => 54 + (n + 15) * 5.7;
const y = (n: number) => 274 - (n - 5) * 5.25;
const centers = [
  [0, 10],
  [10, 20],
  [20, 30],
];
const colors = ['#ef9c56', '#b3a3df', '#cb9e73'];

function App() {
  const [storyLesson, setStoryLesson] = useState<CatalogSelection | null>(() =>
    parseDemoLesson(location.search, location.hash),
  );
  const [showDarkProto, setShowDarkProto] = useState(false);
  const [showDb, setShowDb] = useState(() => new URLSearchParams(location.search).get('demo') === 'db');

  useEffect(() => {
    const onHash = () => setStoryLesson(parseDemoLesson(location.search, location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const selectStory = (code: CatalogSelection) => {
    setStoryLesson(code);
    setShowDarkProto(false);
    history.replaceState(null, '', `${location.pathname}?demo=${code}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const [course, setCourse] = useState(false);
  const [ml, setMl] = useState(false);
  const [ml03, setMl03] = useState(false);
  const [screen, S] = useState(0);
  const [selected, Q] = useState<number[]>([]);
  const [checked, C] = useState(false);
  const [wrong, W] = useState(false);
  const [modal, M] = useState(false);
  const [choice, K] = useState<number | null>(null);

  const interactive = screen === 0 || screen === 2 || screen === 4;
  const grouped = screen > 0;

  function next() {
    S(screen + 1);
    Q([]);
    C(false);
    W(false);
    K(null);
  }

  function check() {
    if (screen === 0) {
      if (selected.includes(0)) {
        C(true);
        W(false);
      } else {
        W(true);
      }
    } else {
      const ok = screen === 2 ? choice === 0 : choice === 2;
      C(ok);
      W(!ok);
    }
  }

  const candidates =
    screen === 2
      ? [
          [-8, 21],
          [3, 27],
          [18, 17],
        ]
      : [
          [17, 27],
          [23, 28],
          [27, 25],
        ];

  if (storyLesson) {
    return (
      <StoryStudio
        lesson={storyLesson}
        onSelectLesson={selectStory}
        back={() => {
          setStoryLesson(null);
          history.replaceState(null, '', location.pathname);
        }}
      />
    );
  }

  if (course) return <MLCourse back={() => setCourse(false)} />;
  if (ml03) return <ML03 back={() => setMl03(false)} />;
  if (ml) return <ML23 back={() => setMl(false)} />;

  if (showDb) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#f6f3ec' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 16px',
            borderBottom: '1px solid #d9d0c1',
            background: '#fffdf8',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setShowDb(false);
              history.replaceState(null, '', location.pathname);
            }}
            style={{
              background: '#1d6f5c',
              color: '#fff',
              border: '1.5px solid #145042',
              boxShadow: '0 2px 0 #145042',
              borderRadius: 8,
              padding: '6px 13px',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: 12.5,
            }}
          >
            ← Quay lại Khóa ML (28 bài)
          </button>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#5c5346' }}>
            Database &amp; Hệ phân tán · 45 bài tương tác
          </span>
        </div>
        <iframe
          src="./db-studio.html"
          title="Database & Hệ phân tán"
          style={{ border: 0, width: '100%', flex: 1 }}
        />
      </div>
    );
  }

  if (!showDarkProto) {
    return (
      <StoryCatalog
        onOpen={selectStory}
        onOpenDarkProto={() => setShowDarkProto(true)}
        onOpenDb={() => {
          setShowDb(true);
          history.replaceState(null, '', `${location.pathname}?demo=db`);
        }}
      />
    );
  }

  return (
    <>
      <header style={{ gap: 10, flexWrap: 'wrap', height: 'auto', minHeight: 55, paddingBlock: 8 }}>
        <button
          className="close"
          onClick={() => {
            S(0);
            Q([]);
            C(false);
            W(false);
            K(null);
            setShowDarkProto(false);
          }}
          aria-label="Quay lại mục lục"
        >
          ← Mục lục
        </button>
        <div className="progress">
          <div style={{ width: `${12 + screen * 17}%` }} />
        </div>
        <span className="score">{checked || screen > 0 ? (screen >= 4 ? 30 : 15) : 0} ✦ ⚡</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            onClick={() => selectStory('ml01')}
            style={{ background: '#b77e4e', border: 0, borderRadius: 16, padding: '6px 12px', color: 'white', cursor: 'pointer' }}
          >
            ML01–ML23 →
          </button>
          <button
            onClick={() => setCourse(true)}
            style={{ background: '#286da7', border: 0, borderRadius: 16, padding: '6px 12px', color: 'white', cursor: 'pointer' }}
          >
            28 bài ML →
          </button>
          <button
            onClick={() => setMl03(true)}
            style={{ background: '#805cbe', border: 0, borderRadius: 16, padding: '6px 12px', color: 'white', cursor: 'pointer' }}
          >
            ML03 cũ
          </button>
          <button
            onClick={() => setMl(true)}
            style={{ background: '#21c55d', border: 0, borderRadius: 16, padding: '6px 12px', color: 'white', cursor: 'pointer' }}
          >
            ML23 cũ
          </button>
        </div>
      </header>
      <div className={'frame ' + (checked ? 'correct' : wrong ? 'wrong' : '')}>
        <span className="flag">⚑</span>
        <main>
          <div className="content">
            {screen === 0 && (
              <>
                <h1>K-Means Algorithm</h1>
                <p>Our simple method for clustering cities can be turned into a powerful algorithm — let&apos;s see how.</p>
                <p className="question">Which cities belong in the orange cluster?</p>
              </>
            )}
            {screen === 1 && <p>When all cities are grouped with their nearest center, this is the result:</p>}
            {screen === 2 && (
              <>
                <p>We can improve the clusters by moving the centers.</p>
                <p className="question">Where is the actual center of the orange cluster of cities?</p>
              </>
            )}
            {screen === 3 && (
              <p>
                By moving the orange cluster center to the actual center — or <b>mean</b> — of the orange cluster, we can refine our initial guesses for the Xs.
              </p>
            )}
            {screen >= 4 && <p>Where is the mean of the brown cluster of cities?</p>}
            <div className="graph">
              <svg viewBox="0 0 360 280" role="img" aria-label="Scatterplot of city temperatures TJan and TJul">
                <text x="37" y="19" className="axisname">
                  TJul
                </text>
                {[10, 20, 30, 40].map((n) => (
                  <g key={n}>
                    <line x1="54" y1={y(n)} x2="310" y2={y(n)} className="grid" />
                    <text x="45" y={y(n) + 4} textAnchor="end">
                      {n}
                    </text>
                  </g>
                ))}
                {[-10, 0, 10, 20, 30].map((n) => (
                  <g key={n}>
                    <line x1={x(n)} y1="38" x2={x(n)} y2="274" className="grid" />
                    <text x={x(n)} y="291" textAnchor="middle">
                      {n}
                    </text>
                  </g>
                ))}
                <text x="310" y="300" textAnchor="end" className="axisname">
                  TJan
                </text>
                {pts.map((p, i) => {
                  const chosen = selected.includes(i);
                  const c = grouped ? colors[p.group] : '#d7d7d7';
                  return (
                    <g
                      key={i}
                      onClick={() => {
                        if (screen === 0 && !checked) {
                          Q(chosen ? selected.filter((z) => z !== i) : [...selected, i]);
                          W(false);
                        }
                      }}
                      className={screen === 0 ? 'clickable' : ''}
                      tabIndex={screen === 0 ? 0 : undefined}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && screen === 0) {
                          Q(chosen ? selected.filter((z) => z !== i) : [...selected, i]);
                        }
                      }}
                    >
                      {grouped && p.group === 1 ? (
                        <path d={`M${x(p.x)} ${y(p.y) - 3}l-3 6h6z`} fill={c} />
                      ) : grouped && p.group === 2 ? (
                        <rect x={x(p.x) - 3} y={y(p.y) - 3} width="6" height="6" fill={c} />
                      ) : (
                        <circle
                          cx={x(p.x)}
                          cy={y(p.y)}
                          r={screen === 0 && [0, 3, 7, 10, 15].includes(i) ? 7 : 2.5}
                          fill={screen === 0 && [0, 3, 7, 10, 15].includes(i) ? '#f6c33b' : c}
                          stroke={screen === 0 ? 'white' : 'none'}
                          strokeWidth="3"
                        />
                      )}
                      {chosen && (
                        <>
                          <circle cx={x(p.x)} cy={y(p.y)} r="9" fill="none" stroke={checked ? '#16ba50' : '#6477e5'} strokeWidth="2" />
                          <text x={x(p.x) - 20} y={y(p.y) - 14} fill="#536bd7" className="city">
                            {p.name || 'City'}
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
                {centers.map(([a, b], i) => (
                  <g key={i}>
                    <path
                      d={`M${x(a) - 5} ${y(b) - 5}l10 10m0 -10l-10 10`}
                      stroke={grouped ? colors[i] : i === 0 ? '#ff993c' : '#555'}
                      strokeWidth="2"
                    />
                  </g>
                ))}
                {interactive &&
                  screen > 0 &&
                  candidates.map(([a, b], i) => (
                    <g
                      key={i}
                      className="clickable"
                      onClick={() => {
                        if (!checked) {
                          K(i);
                          W(false);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') K(i);
                      }}
                      aria-label={`Choose center ${i + 1}`}
                    >
                      <line
                        x1={x(centers[screen === 2 ? 0 : 2][0])}
                        y1={y(centers[screen === 2 ? 0 : 2][1])}
                        x2={x(a)}
                        y2={y(b)}
                        stroke="#aaa"
                        strokeDasharray="2 2"
                      />
                      <circle cx={x(a)} cy={y(b)} r="9" fill={choice === i ? (wrong ? '#e95b55' : checked ? '#23c75a' : '#6a7ddd') : '#fff'} stroke="#bbb" />
                      <path d={`M${x(a) - 4} ${y(b) - 4}l8 8m0 -8l-8 8`} stroke="#aaa" strokeWidth="2" />
                    </g>
                  ))}
              </svg>
            </div>
            {screen === 1 && (
              <p className="after">But there&apos;s a problem with the orange cluster center — it&apos;s nowhere near the two cities that are closest to it.</p>
            )}
            {screen === 3 && <p className="after">Let&apos;s update the initial guesses for the two other Xs to make better clusters.</p>}
            {screen >= 5 && <p className="after">The cluster centers have been updated. Try the exercise again to explore the choices.</p>}
          </div>
        </main>
        <div className="bottom">
          {wrong && <div className="toast">The correct new centroid position should be towards the center of the points marked with orange circles.</div>}
          {checked && <div className="toast success">That&apos;s it!</div>}
          <div className="buttons">
            {(checked || wrong) && (
              <button className="secondary" onClick={() => M(true)}>
                {wrong ? 'See answer' : 'Why?'}
              </button>
            )}
            {interactive && !checked ? (
              <button
                className={'primary ' + (wrong ? 'yellow' : '')}
                disabled={screen === 0 ? selected.length === 0 : choice === null}
                onClick={
                  wrong
                    ? () => {
                        W(false);
                        K(null);
                        Q([]);
                      }
                    : check
                }
              >
                {wrong ? 'Try again' : 'Check'}
              </button>
            ) : (
              <button
                className={'primary ' + (checked ? 'green' : '')}
                onClick={
                  screen >= 5
                    ? () => {
                        S(0);
                        C(false);
                      }
                    : next
                }
              >
                {screen >= 5 ? 'Start over' : 'Continue'}
              </button>
            )}
          </div>
        </div>
      </div>
      {modal && (
        <div className="overlay" onClick={() => M(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => M(false)} aria-label="Close">
              ×
            </button>
            <b>Explanation</b>
            <p>
              {screen >= 4
                ? 'The mean of the brown cluster is closer to the brown group of cities on the right side of the scatterplot.'
                : 'The center of a cluster is the mean position of the cities assigned to it.'}
            </p>
            <p>The mean is closest to the location of the majority of the {screen >= 4 ? 'brown' : 'orange'} cities.</p>
          </div>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
