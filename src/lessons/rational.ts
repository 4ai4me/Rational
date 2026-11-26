/**
 * 부호가 있는 수(정수·유리수) 읽기·비교 도구 — 1~3차시 공용
 * ------------------------------------------------------------------
 * 학생이 쓴 답 "−9/4", "+0.25", "-3", "+ 10" 등을 분수 {n, d}로 바꿔 값을 비교합니다.
 * - 부호는 −(유니코드 빼기), -(하이픈), ‒, – 모두 음의 부호로 읽습니다.
 * - 분수는 "분자/분모"로 씁니다. 대분수는 받지 않습니다.
 * - explicitSign: 학생이 부호(+ 또는 −)를 직접 썼는지 (부호를 써서 나타내라는 문제에 씀)
 */

export interface Rational {
  /** 분자 (부호 포함) */
  n: number;
  /** 분모 (항상 양수) */
  d: number;
}

export interface ParsedNumber extends Rational {
  explicitSign: boolean;
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

export function reduce(n: number, d: number): Rational {
  if (d === 0) throw new Error('분모가 0');
  const sign = d < 0 ? -1 : 1;
  const g = gcd(n, d);
  return { n: (sign * n) / g || 0, d: Math.abs(d) / g };
}

/** "−5/2" 같은 정답 표기를 분수로 (코드 안의 정답용 — 틀리면 오류) */
export function R(text: string): Rational {
  const p = parseSigned(text);
  if (!p) throw new Error(`수 표기 오류: ${text}`);
  return { n: p.n, d: p.d };
}

const MINUS = /[−‒–—-]/g;

/** 학생이 쓴 수를 읽습니다. 읽을 수 없으면 null */
export function parseSigned(text: string | undefined | null): ParsedNumber | null {
  if (typeof text !== 'string') return null;
  const t = text.replace(/\s+/g, '').replace(MINUS, '-').replace(/＋/g, '+');
  if (!t || t.length > 30) return null;
  const m = /^([+-])?(?:(\d+)(?:\.(\d+))?|(\d+)\/(\d+))$/.exec(t);
  if (!m) return null;
  const explicitSign = Boolean(m[1]);
  const neg = m[1] === '-';
  let n: number;
  let d: number;
  if (m[4] !== undefined) {
    n = Number(m[4]);
    d = Number(m[5]);
    if (d === 0) return null;
  } else {
    const frac = m[3] ?? '';
    d = 10 ** frac.length;
    n = Number(m[2]) * d + (frac ? Number(frac) : 0);
  }
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) return null;
  const r = reduce(neg ? -n : n, d);
  return { ...r, explicitSign };
}

export function sameValue(a: Rational | null, b: Rational | null): boolean {
  return Boolean(a && b && a.n * b.d === b.n * a.d);
}

/** 학생 답이 정답과 같은 값인지 (requireSign이면 + 또는 −를 직접 써야 함, 0은 부호 없음) */
export function answerIs(text: string | undefined, expected: Rational, requireSign = false): boolean {
  const p = parseSigned(text);
  if (!p || !sameValue(p, expected)) return false;
  if (requireSign && expected.n !== 0 && !p.explicitSign) return false;
  return true;
}

export function toNumber(r: Rational): number {
  return r.n / r.d;
}

/** 분수를 저장용 글자로 ("-5/2", "3", "0") */
export function encode(r: Rational): string {
  const x = reduce(r.n, r.d);
  return x.d === 1 ? String(x.n) : `${x.n}/${x.d}`;
}

/** 화면 표시용 글자 ("−5/2", "+3", "0") — 양수에 + 를 붙일지 선택 */
export function display(r: Rational, plus = true): string {
  const x = reduce(r.n, r.d);
  const sign = x.n < 0 ? '−' : x.n > 0 && plus ? '+' : '';
  const a = Math.abs(x.n);
  return sign + (x.d === 1 ? String(a) : `${a}/${x.d}`);
}

export function isInteger(r: Rational): boolean {
  return reduce(r.n, r.d).d === 1;
}

/** 쉼표로 나눈 여러 수 읽기 (읽을 수 없는 조각이 있으면 null) */
export function parseList(text: string | undefined): ParsedNumber[] | null {
  if (typeof text !== 'string' || !text.trim()) return null;
  const parts = text.split(/[,，、]/).map((x) => x.trim()).filter(Boolean);
  const out: ParsedNumber[] = [];
  for (const p of parts) {
    const v = parseSigned(p);
    if (!v) return null;
    out.push(v);
  }
  return out;
}
