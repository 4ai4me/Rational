import React from 'react';
import { reduce, type Rational } from './rational';

/**
 * 수직선 (1~3차시 공용, SVG)
 * ------------------------------------------------------------------
 * - 정수 눈금과 이름(+1, −1 …), 원점 0
 * - subdivisions: 두 정수 사이를 등분한 작은 눈금 (교과서처럼 등분한 곳을 보여 줌)
 * - points: 점과 이름(A, B, ①…)
 * - pick: 누르면(또는 ← → 키) 가장 가까운 1/snapDen 위치를 고름 — 학생이 수를 직접 찍는 활동
 * 화면이 좁으면 바깥 상자가 가로로 스크롤됩니다(minWidthPx).
 */

export interface NumberLinePoint {
  value: number;
  label: string;
  /** 점 아래(눈금 이름 줄 밑)에 적을 글 */
  below?: string;
  tone?: 'violet' | 'rose' | 'sky' | 'emerald' | 'slate' | 'amber';
}

export interface NumberLineProps {
  min: number;
  max: number;
  unitPx?: number;
  /** 정수 이름을 몇 칸마다 쓸지 (연대표처럼 넓은 범위면 10) */
  labelEvery?: number;
  /** 정수 눈금을 몇 칸마다 그을지 */
  tickEvery?: number;
  subdivisions?: { from: number; parts: number }[];
  points?: NumberLinePoint[];
  pick?: { snapDen: number; onPick: (r: Rational) => void; value?: Rational | null };
  ariaLabel: string;
  minWidthPx?: number;
  testId?: string;
}

const TONE: Record<NonNullable<NumberLinePoint['tone']>, string> = {
  violet: '#7c3aed',
  rose: '#e11d48',
  sky: '#0284c7',
  emerald: '#059669',
  slate: '#334155',
  amber: '#d97706',
};

const PAD = 28;
const LINE_Y = 58;

function intLabel(n: number): string {
  if (n === 0) return '0';
  return n > 0 ? `+${n}` : `−${-n}`;
}

export const NumberLine: React.FC<NumberLineProps> = ({
  min,
  max,
  unitPx = 56,
  labelEvery = 1,
  tickEvery = 1,
  subdivisions = [],
  points = [],
  pick,
  ariaLabel,
  minWidthPx,
  testId,
}) => {
  const width = (max - min) * unitPx + PAD * 2;
  const hasBelow = points.some((p) => p.below);
  const height = hasBelow ? 112 : 92;
  const xOf = (v: number) => PAD + (v - min) * unitPx;

  const commit = (v: number) => {
    if (!pick) return;
    const den = pick.snapDen;
    const clamped = Math.min(max, Math.max(min, v));
    pick.onPick(reduce(Math.round(clamped * den), den));
  };

  const onClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!pick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const x = ((e.clientX - rect.left) / rect.width) * width;
    commit(min + (x - PAD) / unitPx);
  };

  const onKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (!pick) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const cur = pick.value ? pick.value.n / pick.value.d : 0;
    commit(cur + (e.key === 'ArrowRight' ? 1 : -1) / pick.snapDen);
  };

  const ints: number[] = [];
  for (let i = Math.ceil(min); i <= Math.floor(max); i++) if (i % tickEvery === 0) ints.push(i);

  const minor: number[] = [];
  for (const s of subdivisions) for (let k = 1; k < s.parts; k++) minor.push(s.from + k / s.parts);
  if (pick && pick.snapDen > 1 && pick.snapDen <= 4) {
    for (let i = Math.ceil(min); i < Math.floor(max); i++) for (let k = 1; k < pick.snapDen; k++) minor.push(i + k / pick.snapDen);
  }
  const arcs: [number, number][] = [];
  for (const s of subdivisions) for (let k = 0; k < s.parts; k++) arcs.push([s.from + k / s.parts, s.from + (k + 1) / s.parts]);

  const picked = pick?.value ? pick.value.n / pick.value.d : null;

  return (
    <div className="overflow-x-auto -mx-1 px-1" data-testid={testId}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role={pick ? 'slider' : 'img'}
        aria-label={ariaLabel}
        aria-valuemin={pick ? min : undefined}
        aria-valuemax={pick ? max : undefined}
        aria-valuenow={pick && picked !== null ? picked : undefined}
        tabIndex={pick ? 0 : undefined}
        onClick={onClick}
        onKeyDown={onKeyDown}
        style={{ minWidth: minWidthPx ?? Math.min(width, 640), maxWidth: Math.max(width * 1.25, minWidthPx ?? 0), width: '100%', height: 'auto' }}
        className={`select-none ${pick ? 'cursor-crosshair focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-lg' : ''}`}
      >
        {pick && <rect x={0} y={0} width={width} height={height} fill="transparent" />}
        {/* 직선과 양쪽 화살표 */}
        <line x1={PAD - 18} y1={LINE_Y} x2={width - PAD + 18} y2={LINE_Y} stroke="#334155" strokeWidth={1.6} />
        <path d={`M ${width - PAD + 18} ${LINE_Y} l -8 -4 l 0 8 z`} fill="#334155" />
        <path d={`M ${PAD - 18} ${LINE_Y} l 8 -4 l 0 8 z`} fill="#334155" />

        {arcs.map(([a, b], i) => (
          <path
            key={`arc${i}`}
            d={`M ${xOf(a)} ${LINE_Y - 2} Q ${(xOf(a) + xOf(b)) / 2} ${LINE_Y - 12} ${xOf(b)} ${LINE_Y - 2}`}
            fill="none"
            stroke="#94a3b8"
            strokeWidth={1}
          />
        ))}
        {minor.map((v, i) => (
          <line key={`m${i}`} x1={xOf(v)} y1={LINE_Y - 4} x2={xOf(v)} y2={LINE_Y + 4} stroke="#94a3b8" strokeWidth={1} />
        ))}
        {ints.map((n) => (
          <g key={`t${n}`}>
            <line x1={xOf(n)} y1={LINE_Y - 7} x2={xOf(n)} y2={LINE_Y + 7} stroke="#334155" strokeWidth={n === 0 ? 2 : 1.3} />
            {n % labelEvery === 0 && (
              <text x={xOf(n)} y={LINE_Y + 24} textAnchor="middle" fontSize={13} fill="#334155" fontFamily="JetBrains Mono, monospace">
                {intLabel(n)}
              </text>
            )}
          </g>
        ))}

        {points.map((p, i) => {
          const c = TONE[p.tone ?? 'violet'];
          return (
            <g key={`p${i}`}>
              <circle cx={xOf(p.value)} cy={LINE_Y} r={5} fill={c} />
              <text x={xOf(p.value)} y={LINE_Y - 18} textAnchor="middle" fontSize={14} fontWeight={800} fill={c}>
                {p.label}
              </text>
              {p.below && (
                <text x={xOf(p.value)} y={LINE_Y + 44} textAnchor="middle" fontSize={12} fontWeight={700} fill={c}>
                  {p.below}
                </text>
              )}
            </g>
          );
        })}

        {picked !== null && (
          <g>
            <circle cx={xOf(picked)} cy={LINE_Y} r={7} fill="#7c3aed" stroke="white" strokeWidth={2} />
            <path d={`M ${xOf(picked)} ${LINE_Y - 12} l -6 -10 l 12 0 z`} fill="#7c3aed" />
          </g>
        )}
      </svg>
    </div>
  );
};
