import React from 'react';
import ChapterReview, { CHAPTER_REVIEWS, ReviewId } from './ChapterReview';
import InteractiveLabStory from './InteractiveLabStory';
import { LabStorySpec } from './lessonSpecTypes';
import { LESSONS_M2_M4 } from './lessonsM2M4';
import { LESSONS_M5_M6 } from './lessonsM5M6';
import MiniLLMCapstone from './MiniLLMCapstone';
import ML01Story from './ML01Story';
import ML02Story from './ML02Story';
import ML03Story from './ML03Story';
import ML04Story from './ML04Story';
import ML05Story from './ML05Story';
import ML06Story from './ML06Story';
import ML23Story from './ML23Story';
import { LessonCode, STORY_LESSONS, StoryLessonMeta } from './StoryShell';

const ALL_LAB_SPECS: Record<string, LabStorySpec> = {
  ...LESSONS_M2_M4,
  ...LESSONS_M5_M6,
};

const FLAGSHIP_SUMMARY: Partial<Record<LessonCode, { focus: string; visual: string }>> = {
  ml01: {
    focus: 'Biểu diễn mẫu dữ liệu thành vector đặc trưng & ma trận X shape (n, d)',
    visual: 'Phòng trọ isometric 3D tương tác, máy quét 4 phòng & cắt hàng/cột X',
  },
  ml02: {
    focus: 'Trừ tâm (X − μ), phương sai mẫu đường chéo & dấu hiệp phương sai',
    visual: 'Biểu đồ 4 góc phần tư kéo trực tiếp + ma trận hiệp phương sai C 2×2',
  },
  ml03: {
    focus: 'Chuẩn hóa [0, 1], bẫy ngoại lai Min–Max vs Z-score, Train vs Test & chống Data Leakage',
    visual: 'Thanh đóng góp 2 căn nhà, thước [0..1], tách Train/Test thực hành & thí nghiệm rò rỉ',
  },
  ml04: {
    focus: 'Đường hồi quy ŷ = ax + b, residual e, hình vuông sai số & hàm lồi MSE',
    visual: 'Kéo đường thẳng & đồ thị chữ U E(a) kèm thanh bình phương sai số từng nhà',
  },
  ml05: {
    focus: 'Gradient Descent: đi ngược độ dốc theo bước nhảy α (hội tụ vs phân kỳ)',
    visual: 'Viên bi lăn trên thung lũng E(θ), tiếp tuyến độ dốc & công thức bước kế tiếp',
  },
  ml06: {
    focus: 'So sánh Batch GD, SGD từng mẫu & Mini-batch kèm xáo trộn (permutation)',
    visual: '6 thẻ nhà có số đo thực tế + bản đồ đường đi hội tụ tới đáy ★',
  },
  ml23: {
    focus: 'Vòng lặp Lloyd K-Means (Gán cụm → Dời tâm), SSE & cực tiểu địa phương',
    visual: 'Bản đồ phân cụm kéo trực tiếp 2 tâm, vệt dời tâm & kiểm tra cụm rỗng',
  },
};

function getLessonSummary(code: LessonCode): { focus: string; visual: string } {
  const custom = FLAGSHIP_SUMMARY[code];
  if (custom) return custom;
  const spec = ALL_LAB_SPECS[code];
  if (spec) {
    return {
      focus: spec.playSolvedTitle,
      visual: spec.stageTitle,
    };
  }
  return { focus: 'Khái niệm Machine Learning cốt lõi', visual: 'Mô phỏng tương tác 4 chặng' };
}

export type CatalogSelection = LessonCode | ReviewId | 'mini_llm';

const MODULE_REVIEW_MAP: Record<string, ReviewId> = {
  'M1 · Dữ liệu & Tiền xử lý': 'rev_m1',
  'M2 · Hồi quy & Tối ưu hóa': 'rev_m2',
  'M3 · Phân loại & Tối ưu bậc 2': 'rev_m3',
  'M4 · Đánh giá & Chính quy hóa': 'rev_m4',
  'M5 · Mạng Nơ-ron (Neural Nets)': 'rev_m5',
  'M6 · Không giám sát, Cây & Pipeline': 'rev_m6',
};

export function parseDemoLesson(search: string, hash = ''): CatalogSelection | null {
  const fromQuery = new URLSearchParams(search).get('demo')?.toLowerCase();
  const fromHash = hash.replace(/^#/, '').toLowerCase();
  const param = fromQuery || fromHash;
  if (
    param &&
    (param === 'mini_llm' ||
      param === 'workshop' ||
      /^ml(0[1-9]|1\d|2[0-8])$/.test(param) ||
      /^rev_m[1-6]$/.test(param))
  ) {
    return (param === 'workshop' ? 'mini_llm' : param) as CatalogSelection;
  }
  return null;
}

export function StoryCatalog({
  onOpen,
  onOpenDarkProto,
  onOpenDb,
}: {
  onOpen: (code: CatalogSelection) => void;
  onOpenDarkProto?: () => void;
  onOpenDb?: () => void;
}) {
  const groupedModules: { name: string; items: StoryLessonMeta[] }[] = [];
  STORY_LESSONS.forEach((l) => {
    const existing = groupedModules.find((g) => g.name === l.module);
    if (existing) {
      existing.items.push(l);
    } else {
      groupedModules.push({ name: l.module, items: [l] });
    }
  });

  return (
    <div className="qm-shell">
      <header className="qm-bar">
        <div className="qm-brand">
          <span className="qm-brand-dot">ML</span>
          <span>Khóa học Machine Learning tương tác (ML01 – ML28)</span>
        </div>
        <div className="qm-hud" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {onOpenDb && (
            <button
              type="button"
              className="qm-exit"
              onClick={onOpenDb}
              style={{ background: '#b77e4e', color: '#fff', borderColor: '#b77e4e', fontWeight: 700 }}
            >
              🗄️ Khóa Database &amp; Hệ phân tán (45 bài) →
            </button>
          )}
          {onOpenDarkProto && (
            <button type="button" className="qm-exit" onClick={onOpenDarkProto}>
              Xem thử bản K-Means cũ →
            </button>
          )}
        </div>
      </header>
      <main className="qm-wrap">
        <p className="qm-context">
          <b>LỘ TRÌNH 28 BÀI · 6 CHƯƠNG</b>
          <span>
            Thiết kế cho học sinh THPT: mỗi bài bắt đầu bằng <b>💡 Gợi ý mở đầu</b> → <b>1. Chuyện &amp; Đoán</b> →{' '}
            <b>2. Làm trực quan</b> → <b>3. Chốt quy tắc</b> → <b>4. Ghép thẻ &amp; Cầu nối 🤖 Mini-LLM</b>.
          </span>
        </p>

        <div className="qm-capstone-hero">
          <div className="qm-capstone-copy">
            <span className="qm-eyebrow">🚀 Xưởng Thực Hành An Toàn (Chạy 100% trên trình duyệt · Không tốn GPU/Server)</span>
            <h2>Xưởng ML &amp; Mini-LLM: Linear, Forest, MLP → Mini-LLM</h2>
            <p>
              Chọn đúng mô hình theo bài toán (đoán số, xác suất %, gom nhóm hay sinh chữ), xem <b>Sơ đồ kiến trúc</b>, tự tay{' '}
              <b>Setup &amp; Normalize → Compile → Train → Chữa lỗi khi Fail</b>!
            </p>
          </div>
          <button type="button" className="qm-btn primary" onClick={() => onOpen('mini_llm')}>
            🚀 Mở Xưởng ML &amp; Mini-LLM →
          </button>
        </div>

        {onOpenDb && (
          <div
            className="qm-capstone-hero"
            style={{
              marginTop: 12,
              background: 'linear-gradient(135deg, #edf7f2 0%, #f9f4ea 100%)',
              borderColor: '#1d6f5c',
            }}
          >
            <div className="qm-capstone-copy">
              <span className="qm-eyebrow" style={{ color: '#1d6f5c' }}>
                🗄️ Phòng Học Trực Quan · 45 Bài Tương Tác Đủ 6 Chặng (SQL → Hệ phân tán → Ruột PostgreSQL)
              </span>
              <h2>Khóa Database &amp; Hệ phân tán (Quán Mây Studio)</h2>
              <p>
                Học trực tiếp qua sơ đồ sống: <b>1. Bấm thử ngay trên hình</b> → <b>2. Chốt quy luật 1 dòng</b> →{' '}
                <b>3. Trắc nghiệm mô phỏng</b> → <b>4. Kéo thả lắp mạch</b> → <b>5. Viết &amp; chấm SQL thật</b>!
              </p>
            </div>
            <button
              type="button"
              className="qm-btn primary"
              style={{ background: '#1d6f5c', borderColor: '#155244', boxShadow: '0 3px 0 #12463a' }}
              onClick={onOpenDb}
            >
              🗄️ Vào Khóa Database (45 bài) →
            </button>
          </div>
        )}

        <div className="qm-cat-modules">
          {groupedModules.map((mod) => {
            const revId = MODULE_REVIEW_MAP[mod.name];
            return (
              <section key={mod.name} className="qm-cat-mod">
                <div className="qm-cat-mod-head">
                  <h2>{mod.name}</h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span>{mod.items.length} bài tương tác</span>
                    {revId && (
                      <button
                        type="button"
                        className="qm-rev-btn"
                        onClick={() => onOpen(revId)}
                      >
                        ★ Ôn tập Chương →
                      </button>
                    )}
                  </div>
                </div>

              <div className="qm-cat-grid">
                {mod.items.map((l) => {
                  const meta = getLessonSummary(l.code);
                  const isFlagship = Boolean(FLAGSHIP_SUMMARY[l.code]);
                  return (
                    <article key={l.code} className="qm-cat-card">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <span
                          style={{
                            background: isFlagship ? 'var(--accent)' : 'var(--brand)',
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: 13,
                            padding: '3px 10px',
                            borderRadius: 8,
                          }}
                        >
                          {l.badge}
                        </span>
                        <span style={{ fontSize: 12.5, color: 'var(--ink-2)', fontWeight: 600 }}>
                          {isFlagship ? '★ Chuyên sâu' : '4 chặng · Mô phỏng'}
                        </span>
                      </div>
                      <h3 style={{ margin: 0, fontSize: 18.5, lineHeight: 1.3 }}>{l.title}</h3>
                      <p style={{ margin: 0, fontSize: 14.5, color: 'var(--ink-2)' }}>
                        <b>Trọng tâm:</b> {meta.focus}
                      </p>
                      <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-3)', flex: 1 }}>
                        <b>Minh họa:</b> {meta.visual}
                      </p>
                      <button
                        type="button"
                        className="qm-btn primary"
                        style={{ flex: 'none', width: '100%', textAlign: 'center', marginTop: 4 }}
                        onClick={() => onOpen(l.code)}
                      >
                        Mở bài {l.badge} →
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default function StoryStudio({
  lesson,
  onSelectLesson,
  back,
}: {
  lesson: CatalogSelection;
  onSelectLesson: (code: CatalogSelection) => void;
  back: () => void;
}) {
  if (lesson === 'mini_llm') {
    return <MiniLLMCapstone back={back} onSelectLesson={onSelectLesson} />;
  }
  if (lesson.startsWith('rev_m')) {
    const revSpec = CHAPTER_REVIEWS[lesson as ReviewId];
    if (revSpec) {
      return <ChapterReview spec={revSpec} back={back} onSelectLesson={onSelectLesson} />;
    }
  }
  if (lesson === 'ml01') return <ML01Story back={back} onSelectLesson={onSelectLesson} />;
  if (lesson === 'ml02') return <ML02Story back={back} onSelectLesson={onSelectLesson} />;
  if (lesson === 'ml03') return <ML03Story back={back} onSelectLesson={onSelectLesson} />;
  if (lesson === 'ml04') return <ML04Story back={back} onSelectLesson={onSelectLesson} />;
  if (lesson === 'ml05') return <ML05Story back={back} onSelectLesson={onSelectLesson} />;
  if (lesson === 'ml06') return <ML06Story back={back} onSelectLesson={onSelectLesson} />;
  if (lesson === 'ml23') return <ML23Story back={back} onSelectLesson={onSelectLesson} />;

  const spec = ALL_LAB_SPECS[lesson];
  if (spec) {
    return (
      <InteractiveLabStory
        spec={spec}
        back={back}
        onSelectLesson={onSelectLesson}
        onOpenCapstone={() => onSelectLesson('mini_llm')}
      />
    );
  }
  return <ML01Story back={back} onSelectLesson={onSelectLesson} />;
}
