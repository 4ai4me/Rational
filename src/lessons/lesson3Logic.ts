import { COMMON_SPEC, cleanBySpec, fail, pass, patchWithVerify, verifyMap, type CheckResult, type FieldSpec } from './fieldSpec';
import { isReflectionDone, type LessonCommonState } from '../utils/lessonCommon';
import type { ConceptWord } from './lesson1Logic';
import { R, answerIs, parseSigned, sameValue, type Rational } from './rational';

/**
 * 3차시 「수를 수직선 위에 어떻게 나타낼까?」 — 형식·점검·완료 (화면과 분리)
 * 단계: 0 수직선 만들기 / 1 문제 6 · 수직선 위에 나타내기 / 2 문제 7 · 점이 나타내는 수 / 3 활동 · 골프 점수와 수직선(중)
 *       / 4 배운 내용 확인하기 / 5 창의적 탐구 & 활동 · 연대표 / 6 성찰
 * 수직선에 찍은 위치는 "−5/2" 같은 글자(rational.encode)로 저장합니다.
 */

export interface Lesson3State extends LessonCommonState {
  // 0. 수직선 만들기
  blankOrigin?: ConceptWord;
  rightSide?: '' | 'pos' | 'neg';
  placeM3?: string;
  placeP2?: string;
  partsM2_3?: '' | '2' | '3' | '4';
  partsP4_5?: '' | '2' | '3' | '4';
  lineVerified?: boolean;
  // 1. 문제 6
  q6a?: string;
  q6b?: string;
  q6c?: string;
  q6d?: string;
  p6Verified?: boolean;
  // 2. 문제 7
  p7A?: string;
  p7B?: string;
  p7C?: string;
  p7D?: string;
  p7Verified?: boolean;
  // 3. 골프
  gCondor?: string;
  gAlbatross?: string;
  gEagle?: string;
  gBirdie?: string;
  gDouble?: string;
  gTriple?: string;
  gQuad?: string;
  golfVerified?: boolean;
  // 4. 배운 내용 확인하기
  blankLine?: ConceptWord;
  rvBlankVerified?: boolean;
  rv4A?: string;
  rv4B?: string;
  rv4C?: string;
  rv4D?: string;
  rv4Verified?: boolean;
  rv5a?: string;
  rv5b?: string;
  rv5Ints?: string[];
  rv5Verified?: boolean;
  // 5. 연대표
  ev1?: string;
  ev2?: string;
  ev3?: string;
  ev4?: string;
  ev5?: string;
  ev6?: string;
  ev7?: string;
  ev8?: string;
  ev9?: string;
  timelineNote?: string;
  timelineVerified?: boolean;
}

export const L3_MIN_NOTE = 10;

/** 수직선에 찍는 문항 (snapDen = 등분 수) */
export interface PlaceItem {
  key: 'placeM3' | 'placeP2' | 'q6a' | 'q6b' | 'q6c' | 'q6d' | 'rv5a' | 'rv5b';
  tag: string;
  text: string;
  answer: Rational;
  snapDen: number;
  min: number;
  max: number;
}

export const LINE_PLACE_ITEMS: PlaceItem[] = [
  { key: 'placeM3', tag: '①', text: '−3', answer: R('-3'), snapDen: 1, min: -5, max: 5 },
  { key: 'placeP2', tag: '②', text: '+2', answer: R('+2'), snapDen: 1, min: -5, max: 5 },
];
export const P6_ITEMS: PlaceItem[] = [
  { key: 'q6a', tag: '(1)', text: '−4', answer: R('-4'), snapDen: 1, min: -5, max: 5 },
  { key: 'q6b', tag: '(2)', text: '−5/2', answer: R('-5/2'), snapDen: 2, min: -5, max: 5 },
  { key: 'q6c', tag: '(3)', text: '+0.25', answer: R('+0.25'), snapDen: 4, min: -5, max: 5 },
  { key: 'q6d', tag: '(4)', text: '14/3', answer: R('14/3'), snapDen: 3, min: -5, max: 5 },
];
export const RV5_ITEMS: PlaceItem[] = [
  { key: 'rv5a', tag: '①', text: '−7/3', answer: R('-7/3'), snapDen: 3, min: -3, max: 3 },
  { key: 'rv5b', tag: '②', text: '3/2', answer: R('3/2'), snapDen: 2, min: -3, max: 3 },
];
export const RV5_INT_CHOICES = ['−3', '−2', '−1', '0', '+1', '+2', '+3'] as const;
export const RV5_INT_ANSWER = ['−2', '−1', '0', '+1'];

/** 점이 나타내는 수 읽기 */
export interface ReadPoint {
  key: 'p7A' | 'p7B' | 'p7C' | 'p7D' | 'rv4A' | 'rv4B' | 'rv4C' | 'rv4D';
  label: string;
  answer: Rational;
}
export const P7_POINTS: ReadPoint[] = [
  { key: 'p7A', label: 'A', answer: R('-9/4') },
  { key: 'p7B', label: 'B', answer: R('-3/2') },
  { key: 'p7C', label: 'C', answer: R('+2') },
  { key: 'p7D', label: 'D', answer: R('+10/3') },
];
export const P7_SUBDIVISIONS = [
  { from: -3, parts: 4 },
  { from: -2, parts: 2 },
  { from: 3, parts: 3 },
];
export const RV4_POINTS: ReadPoint[] = [
  { key: 'rv4A', label: 'A', answer: R('-5/3') },
  { key: 'rv4B', label: 'B', answer: R('-1/2') },
  { key: 'rv4C', label: 'C', answer: R('+7/4') },
  { key: 'rv4D', label: 'D', answer: R('+3') },
];
export const RV4_SUBDIVISIONS = [
  { from: -2, parts: 3 },
  { from: -1, parts: 2 },
  { from: 1, parts: 4 },
];

/** 골프 점수 (파를 기준 0, 보기를 +1) */
export const GOLF_TERMS: { key: 'gCondor' | 'gAlbatross' | 'gEagle' | 'gBirdie' | 'gDouble' | 'gTriple' | 'gQuad' | null; name: string; score: number; given?: string; meaning: string }[] = [
  { key: 'gCondor', name: '콘도르', score: -4, meaning: '기준 타수보다 4타 적게' },
  { key: 'gAlbatross', name: '알바트로스', score: -3, meaning: '기준 타수보다 3타 적게' },
  { key: 'gEagle', name: '이글', score: -2, meaning: '기준 타수보다 2타 적게' },
  { key: 'gBirdie', name: '버디', score: -1, meaning: '기준 타수보다 1타 적게' },
  { key: null, name: '파', score: 0, given: '0', meaning: '기준 타수와 같게' },
  { key: null, name: '보기', score: 1, given: '+1', meaning: '기준 타수보다 1타 많게' },
  { key: 'gDouble', name: '더블보기', score: 2, meaning: '기준 타수보다 2타 많게' },
  { key: 'gTriple', name: '트리플보기', score: 3, meaning: '기준 타수보다 3타 많게' },
  { key: 'gQuad', name: '쿼드러플보기', score: 4, meaning: '기준 타수보다 4타 많게' },
];

/** 연대표: 『삼국사기』의 기상·천문·지진 기록 (출처: 기상청, 『한국 기상기록집 ①』) */
export const EVENTS: { key: 'ev1' | 'ev2' | 'ev3' | 'ev4' | 'ev5' | 'ev6' | 'ev7' | 'ev8' | 'ev9'; mark: string; kingdom: '고구려' | '백제' | '신라'; when: string; what: string; year: number }[] = [
  { key: 'ev1', mark: '①', kingdom: '고구려', when: '기원전 34년 여름', what: '구름과 안개로 7일 동안 빛을 분별하지 못함', year: -34 },
  { key: 'ev2', mark: '②', kingdom: '고구려', when: '19년 봄', what: '지진이 남', year: 19 },
  { key: 'ev3', mark: '③', kingdom: '고구려', when: '46년 겨울', what: '혜성이 남쪽에 나타났다가 20일 만에 사라짐', year: 46 },
  { key: 'ev4', mark: '④', kingdom: '백제', when: '기원전 16년 겨울', what: '천둥이 치고 복숭아나무와 자두나무에 꽃이 핌', year: -16 },
  { key: 'ev5', mark: '⑤', kingdom: '백제', when: '13년 여름', what: '우박이 내리고 지진이 남', year: 13 },
  { key: 'ev6', mark: '⑥', kingdom: '백제', when: '27년 겨울', what: '지진으로 백성들의 집이 기울고 무너짐', year: 27 },
  { key: 'ev7', mark: '⑦', kingdom: '신라', when: '기원전 54년 여름', what: '일식이 있었음', year: -54 },
  { key: 'ev8', mark: '⑧', kingdom: '신라', when: '기원전 4년 봄', what: '혜성이 나타남', year: -4 },
  { key: 'ev9', mark: '⑨', kingdom: '신라', when: '34년 여름', what: '경주에 땅이 갈라져 샘물이 솟음', year: 34 },
];

/** 저장된 위치 글자 → 분수 (없거나 잘못되면 null) */
export function placed(text: string | undefined): Rational | null {
  const p = parseSigned(text);
  return p ? { n: p.n, d: p.d } : null;
}

function wrongPlaced(s: Lesson3State, items: PlaceItem[]): PlaceItem[] {
  return items.filter((it) => !sameValue(placed(s[it.key]), it.answer));
}

export function checkLine3(s: Lesson3State): CheckResult {
  const msgs: string[] = [];
  if (s.blankOrigin !== 'origin') msgs.push('0을 나타내는 점의 이름을 다시 골라 보세요.');
  if (s.rightSide !== 'pos') msgs.push('원점의 오른쪽에 오는 수를 다시 골라 보세요.');
  const wp = wrongPlaced(s, LINE_PLACE_ITEMS);
  if (wp.length) msgs.push(`${wp.map((it) => it.text).join(', ')}을(를) 수직선 위에 다시 찍어 보세요. 음수는 원점의 왼쪽이에요.`);
  if (s.partsM2_3 !== '3' || s.partsP4_5 !== '2') msgs.push('몇 등분해야 하는지 다시 생각해 보세요. 분모가 등분하는 수를 알려 줘요.');
  if (msgs.length) return fail(...msgs);
  return pass('−2/3은 −1과 0 사이를 삼등분하여 0에서 왼쪽으로 두 번째 점, +4.5는 +4와 +5 사이를 이등분한 점이에요.');
}

export function checkProblem6(s: Lesson3State): CheckResult {
  const wp = wrongPlaced(s, P6_ITEMS);
  if (wp.length) return fail(`${wp.map((it) => it.tag).join(', ')}의 위치를 다시 찍어 보세요. 먼저 어느 두 정수 사이에 있는지 찾아요.`);
  return pass('−4, −5/2(−3과 −2 사이의 가운데), +0.25(0과 +1 사이를 사등분한 첫째 점), 14/3(+4와 +5 사이를 삼등분한 둘째 점)!');
}

function checkRead(s: Lesson3State, points: ReadPoint[], tag: string): string[] {
  return points.filter((p) => !answerIs(s[p.key], p.answer)).map((p) => `${tag} 점 ${p.label}`);
}

export function checkProblem7(s: Lesson3State): CheckResult {
  const wrong = checkRead(s, P7_POINTS, '문제 7');
  if (wrong.length) return fail(`${wrong.join(', ')}이(가) 나타내는 수를 다시 확인해 보세요. 두 정수 사이를 몇 등분했는지 세어 보고, 분수는 3/4처럼 써요.`);
  return pass('A: −9/4, B: −3/2, C: +2, D: +10/3. 원점에서 왼쪽은 음수, 오른쪽은 양수예요.');
}

export function checkGolf3(s: Lesson3State): CheckResult {
  const wrong = GOLF_TERMS.filter((t) => t.key && !answerIs(s[t.key], R(String(t.score)))).map((t) => t.name);
  if (wrong.length) return fail(`${wrong.join(', ')}의 점수를 다시 확인해 보세요. 기준 타수보다 적게 치면 −, 많이 치면 +예요.`);
  return pass('파를 0으로 두면 기준보다 적게 친 이글·버디 등은 음수, 많이 친 보기·더블보기 등은 양수예요. 골프에서는 점수가 작을수록 잘한 거예요!');
}

export function checkReviewBlank3(s: Lesson3State): CheckResult {
  if (s.blankLine !== 'numberline') return fail('❹ 빈칸의 낱말을 다시 골라 보세요.');
  return pass('원점의 오른쪽에 양수, 왼쪽에 음수를 나타낸 직선이 수직선이에요.');
}

export function checkReview4(s: Lesson3State): CheckResult {
  const wrong = checkRead(s, RV4_POINTS, '확인 4');
  if (wrong.length) return fail(`${wrong.join(', ')}을(를) 다시 확인해 보세요.`);
  return pass('A: −5/3, B: −1/2, C: +7/4, D: +3!');
}

export function checkReview5(s: Lesson3State): CheckResult {
  const msgs: string[] = [];
  const wp = wrongPlaced(s, RV5_ITEMS);
  if (wp.length) msgs.push(`${wp.map((it) => it.text).join(', ')}의 위치를 다시 찍어 보세요.`);
  const picked = [...(s.rv5Ints ?? [])].sort();
  if (JSON.stringify(picked) !== JSON.stringify([...RV5_INT_ANSWER].sort())) msgs.push('두 점 사이에 있는 정수를 모두 다시 골라 보세요. 0도 정수예요.');
  if (msgs.length) return fail(...msgs);
  return pass('−7/3은 −3과 −2 사이, 3/2는 +1과 +2 사이에 있으므로 그 사이의 정수는 −2, −1, 0, +1이에요.');
}

export function checkTimeline3(s: Lesson3State): CheckResult {
  const msgs: string[] = [];
  const wrong = EVENTS.filter((e) => !answerIs(s[e.key], R(String(e.year))));
  if (wrong.length) msgs.push(`${wrong.map((e) => e.mark).join(', ')} 사건의 수를 다시 확인해 보세요. 기원전은 음수, 기원후는 양수예요.`);
  if ((s.timelineNote ?? '').trim().length < L3_MIN_NOTE) msgs.push(`연대표를 수직선 모양으로 나타내면 좋은 점을 ${L3_MIN_NOTE}자 이상 써 주세요.`);
  if (msgs.length) return fail(...msgs);
  return pass('기원전 12년을 −12로 나타내면 기원전은 음수, 기원후는 양수가 되어 사건의 순서가 수직선 위에 한눈에 보여요.');
}

export function evaluateLesson3Completion(state: LessonCommonState): boolean[] {
  const s = state as Lesson3State;
  return [
    Boolean(s.lineVerified),
    Boolean(s.p6Verified),
    Boolean(s.p7Verified),
    Boolean(s.golfVerified),
    Boolean(s.rvBlankVerified && s.rv4Verified && s.rv5Verified),
    Boolean(s.timelineVerified),
    isReflectionDone(s),
  ];
}

const word = { oneOf: ['positive', 'negative', 'integer', 'rational', 'numberline', 'origin'] } as const;
const parts = { oneOf: ['2', '3', '4'] } as const;
export const LESSON3_SPEC: FieldSpec = {
  blankOrigin: word,
  rightSide: { oneOf: ['pos', 'neg'] },
  placeM3: 'string', placeP2: 'string',
  partsM2_3: parts, partsP4_5: parts,
  lineVerified: 'bool',
  q6a: 'string', q6b: 'string', q6c: 'string', q6d: 'string', p6Verified: 'bool',
  p7A: 'string', p7B: 'string', p7C: 'string', p7D: 'string', p7Verified: 'bool',
  gCondor: 'string', gAlbatross: 'string', gEagle: 'string', gBirdie: 'string', gDouble: 'string', gTriple: 'string', gQuad: 'string',
  golfVerified: 'bool',
  blankLine: word, rvBlankVerified: 'bool',
  rv4A: 'string', rv4B: 'string', rv4C: 'string', rv4D: 'string', rv4Verified: 'bool',
  rv5a: 'string', rv5b: 'string', rv5Ints: 'strArray', rv5Verified: 'bool',
  ev1: 'string', ev2: 'string', ev3: 'string', ev4: 'string', ev5: 'string', ev6: 'string', ev7: 'string', ev8: 'string', ev9: 'string',
  timelineNote: 'string',
  timelineVerified: 'bool',
  ...COMMON_SPEC,
};

export function cleanLesson3State(raw: unknown): Lesson3State {
  const s = cleanBySpec<Lesson3State>(raw, LESSON3_SPEC);
  if (s.rv5Ints) s.rv5Ints = s.rv5Ints.filter((x) => (RV5_INT_CHOICES as readonly string[]).includes(x));
  return s;
}

const VERIFY_OF = verifyMap<Lesson3State>([
  ['lineVerified', ['blankOrigin', 'rightSide', 'placeM3', 'placeP2', 'partsM2_3', 'partsP4_5']],
  ['p6Verified', ['q6a', 'q6b', 'q6c', 'q6d']],
  ['p7Verified', ['p7A', 'p7B', 'p7C', 'p7D']],
  ['golfVerified', ['gCondor', 'gAlbatross', 'gEagle', 'gBirdie', 'gDouble', 'gTriple', 'gQuad']],
  ['rvBlankVerified', ['blankLine']],
  ['rv4Verified', ['rv4A', 'rv4B', 'rv4C', 'rv4D']],
  ['rv5Verified', ['rv5a', 'rv5b', 'rv5Ints']],
  ['timelineVerified', ['ev1', 'ev2', 'ev3', 'ev4', 'ev5', 'ev6', 'ev7', 'ev8', 'ev9', 'timelineNote']],
]);

export function patchLesson3(prev: Lesson3State, patch: Partial<Lesson3State>): Lesson3State {
  return patchWithVerify(prev, patch, VERIFY_OF);
}
