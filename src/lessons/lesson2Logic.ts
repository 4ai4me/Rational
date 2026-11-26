import { COMMON_SPEC, cleanBySpec, fail, pass, patchWithVerify, verifyMap, type CheckResult, type FieldSpec } from './fieldSpec';
import { isReflectionDone, type LessonCommonState } from '../utils/lessonCommon';
import type { ConceptWord, Sign3 } from './lesson1Logic';

/**
 * 2차시 「정수와 유리수란 무엇일까?」 — 형식·점검·완료 (화면과 분리)
 * 단계: 0 정수(문제 4) / 1 유리수 / 2 문제 5 · 분류표 / 3 배운 내용 확인하기 / 4 도전 · 진운이의 놀이기구 / 5 성찰
 */

export interface Lesson2State extends LessonCommonState {
  // 0. 정수
  misNat?: '' | 'same' | 'diff';
  p4M8?: Sign3;
  p4_20?: Sign3;
  p4_0?: Sign3;
  p4P13?: Sign3;
  p4M6?: Sign3;
  intVerified?: boolean;
  // 1. 유리수
  fr1?: string;
  fr0?: string;
  frM3?: string;
  dec01?: string;
  dec17?: string;
  classifyWay?: '' | 'intFrac' | 'intNonInt';
  ratVerified?: boolean;
  // 2. 문제 5
  t5?: string[];
  p5a?: string[];
  p5b?: string[];
  p5Verified?: boolean;
  // 3. 배운 내용 확인하기
  blankInt?: ConceptWord;
  blankRat?: ConceptWord;
  rvBlankVerified?: boolean;
  rv2a?: string[];
  rv2b?: string[];
  rv2c?: string[];
  rv2d?: string[];
  rv2Verified?: boolean;
  rv3?: string[];
  rv3Verified?: boolean;
  // 4. 도전 · 놀이기구 미로
  mazePath?: string;
  mazeRide?: '' | 'viking' | 'roller' | 'merry';
  mazeReason?: string;
  mazeVerified?: boolean;
}

export const L2_MIN_REASON = 10;

/** 문제 4 */
export const P4_ITEMS: { key: 'p4M8' | 'p4_20' | 'p4_0' | 'p4P13' | 'p4M6'; text: string; answer: Exclude<Sign3, ''> }[] = [
  { key: 'p4M8', text: '−8', answer: 'neg' },
  { key: 'p4_20', text: '20', answer: 'pos' },
  { key: 'p4_0', text: '0', answer: 'none' },
  { key: 'p4P13', text: '+13', answer: 'pos' },
  { key: 'p4M6', text: '−6', answer: 'neg' },
];
export const INT3_OPTIONS: { value: Exclude<Sign3, ''>; label: string }[] = [
  { value: 'pos', label: '양의 정수' },
  { value: 'neg', label: '음의 정수' },
  { value: 'none', label: '둘 다 아님' },
];

/** 정수·소수를 분수로 (□에 들어갈 수) */
export const FRACTION_BLANKS: { key: 'fr1' | 'fr0' | 'frM3' | 'dec01' | 'dec17'; answer: string }[] = [
  { key: 'fr1', answer: '2' },
  { key: 'fr0', answer: '0' },
  { key: 'frM3', answer: '1' },
  { key: 'dec01', answer: '10' },
  { key: 'dec17', answer: '17' },
];

/** 문제 5 분류표 */
export const T5_NUMBERS = ['−0.17', '0', '+8', '−5', '4/9'] as const;
export const T5_ROWS = [
  { row: 'nat', label: '자연수', yes: [2] },
  { row: 'int', label: '정수', yes: [1, 2, 3] },
  { row: 'rat', label: '유리수', yes: [0, 1, 2, 3, 4] },
] as const;
export const T5_CELL_IDS = T5_ROWS.flatMap((r) => T5_NUMBERS.map((_, i) => `${r.row}${i}`));
const T5_ANSWER = T5_ROWS.flatMap((r) => r.yes.map((i) => `${r.row}${i}`));
export const P5A_ANSWER = ['0', '−5'];
export const P5B_ANSWER = ['−0.17', '4/9'];

/** 확인 2 */
export const RV2_NUMBERS = ['−5.1', '0', '+3', '14', '+8/4', '−10'] as const;
export const RV2_ITEMS: { key: 'rv2a' | 'rv2b' | 'rv2c' | 'rv2d'; tag: string; ask: string; answer: string[] }[] = [
  { key: 'rv2a', tag: '(1)', ask: '양수', answer: ['+3', '14', '+8/4'] },
  { key: 'rv2b', tag: '(2)', ask: '정수', answer: ['0', '+3', '14', '+8/4', '−10'] },
  { key: 'rv2c', tag: '(3)', ask: '음의 유리수', answer: ['−5.1', '−10'] },
  { key: 'rv2d', tag: '(4)', ask: '정수가 아닌 유리수', answer: ['−5.1'] },
];

/** 확인 3 보기 */
export const RV3_ITEMS: { id: 'ㄱ' | 'ㄴ' | 'ㄷ'; text: string; ok: boolean }[] = [
  { id: 'ㄱ', text: '자연수는 모두 정수이다.', ok: true },
  { id: 'ㄴ', text: '정수는 모두 유리수이다.', ok: true },
  { id: 'ㄷ', text: '양의 정수가 아닌 정수는 음의 정수이다.', ok: false },
];
export const RV3_IDS = RV3_ITEMS.map((x) => x.id);

// ------------------------------------------------------------------
// 도전 · 진운이가 타게 될 놀이기구는? (수준별 지도 자료 · 상)
// 갈림길의 문장이 옳으면 O, 옳지 않으면 X 방향으로 이동
// ------------------------------------------------------------------

export type MazeNodeId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';
export type Ride = 'viking' | 'roller' | 'merry';
export type MazeTarget = MazeNodeId | Ride;

export interface MazeNode {
  id: MazeNodeId;
  /** 문장 (분수는 a/b로 적고 화면에서 분수로 그림) */
  text: string;
  truth: boolean;
  /** 옳다고 판단했을 때 / 옳지 않다고 판단했을 때 가는 곳 */
  o: MazeTarget;
  x: MazeTarget;
  /** 옳지 않은 까닭 (교사 확인·힌트용) */
  why: string;
}

export const MAZE: Record<MazeNodeId, MazeNode> = {
  A: { id: 'A', text: '모든 정수는 유리수이다.', truth: true, o: 'B', x: 'D', why: '정수는 분수로 나타낼 수 있으므로 모두 유리수이다.' },
  B: { id: 'B', text: '+5, 0, 12는 모두 자연수이다.', truth: false, o: 'E', x: 'C', why: '0은 자연수가 아니다.' },
  C: { id: 'C', text: '+3.2, −27/3, +2/7는 모두 정수가 아닌 유리수이다.', truth: false, o: 'F', x: 'E', why: '−27/3 = −9이므로 정수이다.' },
  D: { id: 'D', text: '6과 −24/3는 모두 정수이다.', truth: true, o: 'G', x: 'E', why: '−24/3 = −8이므로 정수이다.' },
  E: { id: 'E', text: '정수 중에서 자연수가 아닌 수도 있다.', truth: true, o: 'G', x: 'H', why: '0, −1, −2, …는 정수이지만 자연수가 아니다.' },
  F: { id: 'F', text: '0은 정수가 아니다.', truth: false, o: 'I', x: 'H', why: '0은 정수이다.' },
  G: {
    id: 'G',
    text: '+4, 0, −3/2, +5/2, −12/4에서 정수가 아닌 음의 유리수는 2개이다.',
    truth: false,
    o: 'viking',
    x: 'H',
    why: '−12/4 = −3은 정수이므로 정수가 아닌 음의 유리수는 −3/2 하나뿐이다.',
  },
  H: { id: 'H', text: '−5, 9/2, −6.3은 모두 유리수이다.', truth: true, o: 'roller', x: 'I', why: '모두 분수로 나타낼 수 있으므로 유리수이다.' },
  I: { id: 'I', text: '양의 유리수와 음의 유리수를 통틀어 유리수라고 한다.', truth: false, o: 'roller', x: 'merry', why: '양의 유리수, 0, 음의 유리수를 통틀어 유리수라고 한다.' },
};

export const RIDE_LABEL: Record<Ride, string> = { viking: '바이킹', roller: '롤러코스터', merry: '회전목마' };
export const MAZE_ANSWER: Ride = 'roller';

export interface MazeWalk {
  /** 지나온 갈림길 */
  visited: MazeNodeId[];
  /** 지금 있는 곳 (갈림길이면 다음 판단을 기다림, 놀이기구면 도착) */
  at: MazeTarget;
  arrived: Ride | null;
  /** 판단이 틀린 갈림길 */
  wrongAt: MazeNodeId[];
}

function isRide(t: MazeTarget): t is Ride {
  return t === 'viking' || t === 'roller' || t === 'merry';
}

/** 'O'·'X' 기록으로 출발점부터 따라가기 (도착한 뒤의 남은 기록은 무시) */
export function walkMaze(path: string | undefined): MazeWalk {
  let at: MazeTarget = 'A';
  const visited: MazeNodeId[] = [];
  const wrongAt: MazeNodeId[] = [];
  for (const ch of (path ?? '').toUpperCase()) {
    if (isRide(at)) break;
    if (ch !== 'O' && ch !== 'X') continue;
    const node: MazeNode = MAZE[at];
    visited.push(node.id);
    if ((ch === 'O') !== node.truth) wrongAt.push(node.id);
    at = ch === 'O' ? node.o : node.x;
  }
  return { visited, at, arrived: isRide(at) ? at : null, wrongAt };
}

/** 옳게 판단하며 따라간 길 */
export function correctMazePath(): string {
  let at: MazeTarget = 'A';
  let path = '';
  while (!isRide(at)) {
    const n: MazeNode = MAZE[at];
    path += n.truth ? 'O' : 'X';
    at = n.truth ? n.o : n.x;
  }
  return path;
}

// ------------------------------------------------------------------
// 점검
// ------------------------------------------------------------------

const sameSet = (a: string[] | undefined, b: readonly string[]) => {
  const x = [...(a ?? [])].sort();
  const y = [...b].sort();
  return x.length === y.length && x.every((v, i) => v === y[i]);
};
const digits = (t: string | undefined) => (t ?? '').replace(/\s+/g, '');

export function checkInteger2(s: Lesson2State): CheckResult {
  const msgs: string[] = [];
  if (s.misNat !== 'same') msgs.push('양의 정수 +1, +2, +3, …과 자연수 1, 2, 3, …의 관계를 다시 생각해 보세요. + 부호를 생략할 수 있어요.');
  const wrong = P4_ITEMS.filter((it) => s[it.key] !== it.answer);
  if (wrong.some((it) => it.key === 'p4_0')) msgs.push('0은 양의 정수일까요, 음의 정수일까요? 0은 정수이지만 양의 정수도 음의 정수도 아니에요.');
  if (wrong.some((it) => it.key !== 'p4_0')) msgs.push(`문제 4에서 ${wrong.filter((it) => it.key !== 'p4_0').length}개의 수를 다시 분류해 보세요.`);
  if (msgs.length) return fail(...msgs);
  return pass('양의 정수: 20, +13 / 음의 정수: −8, −6. 양의 정수는 자연수와 같고, 0은 양의 정수도 음의 정수도 아닌 정수예요.');
}

export function checkRational2(s: Lesson2State): CheckResult {
  const msgs: string[] = [];
  const wrongFr = FRACTION_BLANKS.filter((b) => digits(s[b.key]) !== b.answer).map((b) => b.key);
  if (wrongFr.some((k) => k.startsWith('fr'))) msgs.push('정수를 분수로 나타낸 식의 □를 다시 확인해 보세요. 분모와 분자를 같게 하면 1, 분자가 0이면 0이에요.');
  if (wrongFr.some((k) => k.startsWith('dec'))) msgs.push('소수를 분수로 바꿀 때, 소수 한 자리이면 분모가 10이에요.');
  if (s.classifyWay !== 'intNonInt') msgs.push('유리수를 바르게 분류한 것을 다시 골라 보세요. 정수도 분수 꼴로 나타낼 수 있어요.');
  if (msgs.length) return fail(...msgs);
  return pass('+1 = +2/2, 0 = 0/5, −3 = −3/1처럼 정수는 모두 분수로 나타낼 수 있어서 유리수예요. −0.1 = −1/10, 1.7 = 17/10이므로 소수도 유리수예요.');
}

export function checkProblem5(s: Lesson2State): CheckResult {
  const msgs: string[] = [];
  const cells = s.t5 ?? [];
  const missing = T5_ROWS.filter((r) => !sameSet(cells.filter((c) => c.startsWith(r.row)), r.yes.map((i) => `${r.row}${i}`)));
  if (missing.length) msgs.push(`분류표의 '${missing.map((r) => r.label).join("', '")}' 줄을 다시 확인해 보세요.`);
  if (!sameSet(s.p5a, P5A_ANSWER)) msgs.push('(1) 자연수가 아닌 정수를 모두 다시 골라 보세요.');
  if (!sameSet(s.p5b, P5B_ANSWER)) msgs.push('(2) 정수가 아닌 유리수를 모두 다시 골라 보세요.');
  if (msgs.length) return fail(...msgs);
  return pass('자연수는 정수에, 정수는 유리수에 들어가요. 그래서 +8은 세 줄 모두에 ○! 주어진 수는 모두 유리수예요.');
}

export function checkReviewBlank2(s: Lesson2State): CheckResult {
  if (s.blankInt !== 'integer' || s.blankRat !== 'rational') return fail('❷, ❸ 빈칸의 낱말을 다시 확인해 보세요.');
  return pass('양의 정수, 0, 음의 정수 → 정수 / 양의 유리수, 0, 음의 유리수 → 유리수!');
}

export function checkReview2(s: Lesson2State): CheckResult {
  const wrong = RV2_ITEMS.filter((it) => !sameSet(s[it.key], it.answer)).map((it) => it.tag);
  if (wrong.length) return fail(`확인 2-${wrong.join(', ')}을(를) 다시 골라 보세요. +8/4는 약분하면 얼마일까요?`);
  return pass('+8/4 = +2이므로 정수예요. −10은 음의 정수이면서 음의 유리수이기도 해요.');
}

export function checkReview3(s: Lesson2State): CheckResult {
  if (!sameSet(s.rv3, RV3_ITEMS.filter((x) => x.ok).map((x) => x.id))) return fail('보기에서 옳은 것을 모두 다시 골라 보세요. 0은 어디에 속할까요?');
  return pass('ㄱ, ㄴ이 옳아요. ㄷ: 양의 정수가 아닌 정수에는 음의 정수뿐 아니라 0도 있어요.');
}

export function checkMaze2(s: Lesson2State): CheckResult {
  const w = walkMaze(s.mazePath);
  const msgs: string[] = [];
  if (!w.arrived) return fail('출발! 버튼을 눌러 갈림길마다 문장이 옳은지 판단하며 끝까지 가 보세요.');
  if (w.wrongAt.length) {
    msgs.push(`지나온 갈림길 중 ${w.wrongAt.length}곳에서 판단이 틀렸어요. [처음부터 다시]를 눌러 다시 출발해 보세요.`);
  } else if (s.mazeRide !== w.arrived) {
    msgs.push('도착한 놀이기구를 바르게 골라 보세요.');
  }
  if ((s.mazeReason ?? '').trim().length < L2_MIN_REASON) msgs.push(`옳지 않은 문장 하나를 골라 왜 옳지 않은지 ${L2_MIN_REASON}자 이상 써 주세요.`);
  if (msgs.length) return fail(...msgs);
  return pass(`진운이는 ${RIDE_LABEL[w.arrived]}를 타요! 분수 꼴의 수는 약분해 보고 정수인지 아닌지 판단하는 것이 핵심이에요.`);
}

export function evaluateLesson2Completion(state: LessonCommonState): boolean[] {
  const s = state as Lesson2State;
  return [
    Boolean(s.intVerified),
    Boolean(s.ratVerified),
    Boolean(s.p5Verified),
    Boolean(s.rvBlankVerified && s.rv2Verified && s.rv3Verified),
    Boolean(s.mazeVerified),
    isReflectionDone(s),
  ];
}

const sign3 = { oneOf: ['pos', 'neg', 'none'] } as const;
const word = { oneOf: ['positive', 'negative', 'integer', 'rational', 'numberline', 'origin'] } as const;
export const LESSON2_SPEC: FieldSpec = {
  misNat: { oneOf: ['same', 'diff'] },
  p4M8: sign3, p4_20: sign3, p4_0: sign3, p4P13: sign3, p4M6: sign3,
  intVerified: 'bool',
  fr1: 'string', fr0: 'string', frM3: 'string', dec01: 'string', dec17: 'string',
  classifyWay: { oneOf: ['intFrac', 'intNonInt'] },
  ratVerified: 'bool',
  t5: 'strArray', p5a: 'strArray', p5b: 'strArray', p5Verified: 'bool',
  blankInt: word, blankRat: word, rvBlankVerified: 'bool',
  rv2a: 'strArray', rv2b: 'strArray', rv2c: 'strArray', rv2d: 'strArray', rv2Verified: 'bool',
  rv3: 'strArray', rv3Verified: 'bool',
  mazePath: 'string',
  mazeRide: { oneOf: ['viking', 'roller', 'merry'] },
  mazeReason: 'string',
  mazeVerified: 'bool',
  ...COMMON_SPEC,
};

export function cleanLesson2State(raw: unknown): Lesson2State {
  const s = cleanBySpec<Lesson2State>(raw, LESSON2_SPEC);
  const keep = (list: string[] | undefined, allowed: readonly string[]) => (list ? list.filter((x) => allowed.includes(x)) : list);
  if (s.t5) s.t5 = keep(s.t5, T5_CELL_IDS);
  if (s.p5a) s.p5a = keep(s.p5a, T5_NUMBERS);
  if (s.p5b) s.p5b = keep(s.p5b, T5_NUMBERS);
  for (const k of ['rv2a', 'rv2b', 'rv2c', 'rv2d'] as const) if (s[k]) s[k] = keep(s[k], RV2_NUMBERS);
  if (s.rv3) s.rv3 = keep(s.rv3, RV3_IDS);
  if (s.mazePath !== undefined) s.mazePath = s.mazePath.replace(/[^OX]/g, '').slice(0, 12);
  return s;
}

const VERIFY_OF = verifyMap<Lesson2State>([
  ['intVerified', ['misNat', 'p4M8', 'p4_20', 'p4_0', 'p4P13', 'p4M6']],
  ['ratVerified', ['fr1', 'fr0', 'frM3', 'dec01', 'dec17', 'classifyWay']],
  ['p5Verified', ['t5', 'p5a', 'p5b']],
  ['rvBlankVerified', ['blankInt', 'blankRat']],
  ['rv2Verified', ['rv2a', 'rv2b', 'rv2c', 'rv2d']],
  ['rv3Verified', ['rv3']],
  ['mazeVerified', ['mazePath', 'mazeRide', 'mazeReason']],
]);

export function patchLesson2(prev: Lesson2State, patch: Partial<Lesson2State>): Lesson2State {
  return patchWithVerify(prev, patch, VERIFY_OF);
}
