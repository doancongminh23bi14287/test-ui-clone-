import React from 'react';
import './question-visual.css';

type Props = { lesson: string; question: string };

export default function QuestionVisual({lesson, question}: Props) {
  if (lesson === 'ML01' && question === 'X = [[40,2],[55,3],[70,4]] có shape nào?') {
    return <figure className="question-visual"><figcaption>Ma trận X trong đề bài</figcaption><div className="matrix-wrap"><span>X =</span><div className="matrix-bracket"><div className="matrix-grid">{['40','2','55','3','70','4'].map((v,i)=><span key={i}>{v}</span>)}</div></div></div><div className="matrix-labels"><span>↕ Đếm số hàng</span><span>↔ Đếm số cột</span></div><p>Mỗi hàng là một mẫu; mỗi cột là một thuộc tính.</p></figure>;
  }
  if (lesson === 'ML03' && question === 'Train mean=50,std=10; test=70. Z-score bằng?') {
    return <figure className="question-visual"><figcaption>Các số liệu trong đề bài</figcaption><svg viewBox="0 0 320 100" role="img" aria-label="Mean bằng 50, độ lệch chuẩn bằng 10, giá trị test bằng 70"><line x1="35" y1="45" x2="285" y2="45" stroke="#aaa" strokeWidth="2"/><circle cx="80" cy="45" r="7" fill="#8961c4"/><circle cx="240" cy="45" r="7" fill="#e3984e"/><text x="80" y="25" textAnchor="middle">mean = 50</text><text x="240" y="25" textAnchor="middle">test = 70</text><text x="160" y="82" textAnchor="middle">std = 10 · z = (test − mean) / std</text></svg></figure>;
  }
  if (lesson === 'ML03' && question === 'Train=[10,20]. Giá trị test=5 được Min–Max bằng bao nhiêu?') {
    return <figure className="question-visual"><figcaption>Dữ kiện trên một trục số</figcaption><svg viewBox="0 0 320 95" role="img" aria-label="Test bằng 5, min tập train bằng 10, max tập train bằng 20"><line x1="30" y1="45" x2="290" y2="45" stroke="#aaa" strokeWidth="2"/>{[[55,'5','test'],[125,'10','train min'],[265,'20','train max']].map(([x,n,label])=><g key={label}><circle cx={x} cy="45" r="7" fill={label==='test'?'#e3984e':'#8961c4'}/><text x={x} y="25" textAnchor="middle">{label}</text><text x={x} y="72" textAnchor="middle">{n}</text></g>)}</svg><p>Dùng min và max của train để biến đổi test.</p></figure>;
  }
  if (lesson === 'ML12' && question === 'Khoảng cách Euclid giữa (0,0) và (3,4) là?') {
    return <figure className="question-visual"><figcaption>Hai điểm trong đề bài</figcaption><svg viewBox="0 0 240 165" role="img" aria-label="Tam giác vuông với hai cạnh dài 3 và 4"><path d="M45 125H165V25Z" fill="#eee7fa" stroke="#8961c4" strokeWidth="2"/><circle cx="45" cy="125" r="5" fill="#e3984e"/><circle cx="165" cy="25" r="5" fill="#8961c4"/><text x="35" y="148">(0,0)</text><text x="170" y="25">(3,4)</text><text x="100" y="145">3</text><text x="172" y="82">4</text><text x="88" y="65">?</text></svg><p>Đường chéo nối hai điểm là khoảng cách cần tìm.</p></figure>;
  }
  if (lesson === 'ML15' && question === 'True=1,pred=0 thuộc count nào?') {
    return <figure className="question-visual"><figcaption>Một mẫu cần phân loại</figcaption><div className="visual-pair"><div><small>Nhãn thực tế</small><b>1</b></div><span>→</span><div><small>Mô hình dự đoán</small><b>0</b></div></div><p>Đối chiếu nhãn thực tế với dự đoán để gọi tên trường hợp.</p></figure>;
  }
  if (lesson === 'ML23' && question === 'Nếu một cụm chỉ chứa mẫu [2,5],tâm mean mới là gì?') {
    return <figure className="question-visual"><figcaption>Cụm chỉ có một điểm</figcaption><svg viewBox="0 0 240 155" role="img" aria-label="Một điểm có tọa độ 2, 5"><path d="M35 15V125H220" fill="none" stroke="#aaa"/><circle cx="100" cy="45" r="7" fill="#8961c4"/><text x="112" y="43">[2, 5]</text><text x="45" y="145">Thuộc tính 1 →</text><text x="40" y="15">Thuộc tính 2</text></svg><p>Tâm mới được tính bằng trung bình từng tọa độ của các điểm trong cụm.</p></figure>;
  }
  return null;
}
