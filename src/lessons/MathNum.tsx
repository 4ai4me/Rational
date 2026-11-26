import React from 'react';

/**
 * 부호 있는 수 표시 — "−5/2"를 부호 + 위아래 분수로 그립니다 (1~3차시 공용).
 * 화면 읽기 프로그램에는 "음의 2분의 5"처럼 읽히도록 aria-label을 붙입니다.
 */

export const Frac: React.FC<{ n: React.ReactNode; d: React.ReactNode; className?: string }> = ({ n, d, className = '' }) => (
  <span className={`inline-flex flex-col items-center align-middle leading-none mx-0.5 ${className}`}>
    <span className="px-0.5 pb-[2px] text-[0.85em]">{n}</span>
    <span className="w-full border-t-[1.5px] border-current" aria-hidden="true" />
    <span className="px-0.5 pt-[2px] text-[0.85em]">{d}</span>
  </span>
);

function spoken(text: string): string {
  const t = text.replace(/[−-]/g, '−');
  const sign = t.startsWith('−') ? '음의 ' : t.startsWith('+') ? '양의 ' : '';
  const body = t.replace(/^[+−]/, '');
  const m = /^(\d+)\/(\d+)$/.exec(body);
  return sign + (m ? `${m[2]}분의 ${m[1]}` : body);
}

/** "−5/2", "+0.25", "−3" 같은 글자를 수식 모양으로 */
export const MathNum: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  const t = text.replace(/-/g, '−');
  const m = /^([+−]?)(\d+)\/(\d+)$/.exec(t);
  if (!m) {
    return (
      <span className={`mono whitespace-nowrap ${className}`} aria-label={spoken(t)}>
        {t}
      </span>
    );
  }
  return (
    <span className={`mono inline-flex items-center whitespace-nowrap ${className}`} aria-label={spoken(t)}>
      {m[1] && <span aria-hidden="true">{m[1]}</span>}
      <span aria-hidden="true">
        <Frac n={m[2]} d={m[3]} />
      </span>
    </span>
  );
};

/** 문장 속의 "−27/3" 같은 분수만 분수 모양으로 바꿔 그림 */
export const MathSentence: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/([+−-]?\d+\/\d+)/);
  return (
    <>
      {parts.map((p, i) => (i % 2 === 1 ? <MathNum key={i} text={p} /> : <React.Fragment key={i}>{p}</React.Fragment>))}
    </>
  );
};
