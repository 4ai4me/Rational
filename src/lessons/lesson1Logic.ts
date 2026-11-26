import { COMMON_SPEC, cleanBySpec, fail, pass, patchWithVerify, verifyMap, type CheckResult, type FieldSpec } from './fieldSpec';
import { isReflectionDone, type LessonCommonState } from '../utils/lessonCommon';
import { R, answerIs, parseSigned, type Rational } from './rational';

/**
 * 1차시 「양수와 음수란 무엇일까?」 — 형식·점검·완료 (화면과 분리)
 * 단계: 0 생각 열기(일기 예보) / 1 양의 부호와 음의 부호 / 2 문제 1(+확인 1) / 3 양수와 음수(문제 2, 0의 의미)
 *       / 4 탐구(우리 주변의 양수와 음수) / 5 성찰
 */

export type Sign3 = '' | 'pos' | 'neg' | 'none';
/** 개념 빈칸 낱말 (1~3차시 공용 목록) */
export type ConceptWord = '' | 'positive' | 'negative' | 'integer' | 'rational' | 'numberline' | 'origin';

export interface Lesson1State extends LessonCommonState {
  // 0. 생각 열기
  openMinus?: '' | 'above' | 'below' | 'subtract';
  openRead?: '' | 'above4' | 'below4' | 'sub4';
  openVerified?: boolean;
  // 1. 양의 부호와 음의 부호
  oppIncrease?: string;
  oppScore?: string;
  oppSurplus?: string;
  oppIncome?: string;
  readP6?: '' | 'pos6' | 'add6';
  readM6?: '' | 'neg6' | 'sub6';
  signVerified?: boolean;
  // 2. 문제 1 + 확인 1
  p1a?: string;
  p1b?: string;
  c1a?: string;
  c1b?: string;
  c1c?: string;
  c1d?: string;
  p1Verified?: boolean;
  // 3. 양수와 음수
  blankPos?: ConceptWord;
  blankNeg?: ConceptWord;
  clsM9?: Sign3;
  clsP3_4?: Sign3;
  clsP11?: Sign3;
  clsM5_1?: Sign3;
  clsM7_6?: Sign3;
  cls3_8?: Sign3;
  cls0?: Sign3;
  p2Verified?: boolean;
  zeroMeaning?: '' | 'blank' | 'nothing' | 'standard';
  zeroVerified?: boolean;
  // 4. 탐구
  billNeg?: string[];
  myExample?: string;
  exploreVerified?: boolean;
}

export const L1_MIN_EXAMPLE = 15;

/** 생각 열기: 일기 예보 (최저/최고, ℃) */
export const WEATHER: { day: string; low: number; high: number; icon: string }[] = [
  { day: '오늘', low: -3, high: 6, icon: '☀️' },
  { day: '내일', low: -2, high: 8, icon: '⛅' },
  { day: '모레', low: -4, high: 3, icon: '🌥️' },
];

/** 서로 반대되는 성질 (왼쪽 +, 오른쪽 −) */
export const OPPOSITES: { key: 'oppIncrease' | 'oppScore' | 'oppSurplus' | 'oppIncome'; plus: string; minus: string }[] = [
  { key: 'oppIncrease', plus: '증가', minus: '감소' },
  { key: 'oppScore', plus: '득점', minus: '실점' },
  { key: 'oppSurplus', plus: '과잉', minus: '부족' },
  { key: 'oppIncome', plus: '수입', minus: '지출' },
];
/** 고르는 순서는 정답 순서와 다르게 */
export const OPPOSITE_CHOICES = ['지출', '실점', '감소', '부족'] as const;

export const P1_ITEMS: { key: 'p1a' | 'p1b' | 'c1a' | 'c1b' | 'c1c' | 'c1d'; tag: string; given: string; ask: string; answer: Rational }[] = [
  { key: 'p1a', tag: '문제 1-(1)', given: '3시간 후를 +3으로 나타낼 때,', ask: '2시간 전', answer: R('-2') },
  { key: 'p1b', tag: '문제 1-(2)', given: '서쪽으로 17 m 떨어진 지점을 −17로 나타낼 때,', ask: '동쪽으로 10 m 떨어진 지점', answer: R('+10') },
  { key: 'c1a', tag: '확인 1-(1)', given: '6점 득점을 +6으로 나타낼 때,', ask: '10점 실점', answer: R('-10') },
  { key: 'c1b', tag: '확인 1-(2)', given: '7 kg 감소를 −7로 나타낼 때,', ask: '8 kg 증가', answer: R('+8') },
  { key: 'c1c', tag: '확인 1-(3)', given: '해저 30 m를 −30으로 나타낼 때,', ask: '해발 75 m', answer: R('+75') },
  { key: 'c1d', tag: '확인 1-(4)', given: '1000원 수입을 +1000으로 나타낼 때,', ask: '500원 지출', answer: R('-500') },
];

/** 문제 2 (+ 0을 하나 더 넣어 '어느 쪽도 아닌 수'를 생각해 보게 함) */
export const P2_ITEMS: { key: 'clsM9' | 'clsP3_4' | 'clsP11' | 'clsM5_1' | 'clsM7_6' | 'cls3_8' | 'cls0'; text: string; answer: Exclude<Sign3, ''> }[] = [
  { key: 'clsM9', text: '−9', answer: 'neg' },
  { key: 'clsP3_4', text: '+3/4', answer: 'pos' },
  { key: 'clsP11', text: '+11', answer: 'pos' },
  { key: 'clsM5_1', text: '−5.1', answer: 'neg' },
  { key: 'clsM7_6', text: '−7/6', answer: 'neg' },
  { key: 'cls3_8', text: '3.8', answer: 'pos' },
  { key: 'cls0', text: '0', answer: 'none' },
];

export const SIGN3_OPTIONS: { value: Exclude<Sign3, ''>; label: string }[] = [
  { value: 'pos', label: '양수' },
  { value: 'neg', label: '음수' },
  { value: 'none', label: '둘 다 아님' },
];

export const CONCEPT_WORD_OPTIONS: { value: Exclude<ConceptWord, ''>; label: string }[] = [
  { value: 'positive', label: '양수' },
  { value: 'negative', label: '음수' },
  { value: 'integer', label: '정수' },
  { value: 'rational', label: '유리수' },
  { value: 'origin', label: '원점' },
  { value: 'numberline', label: '수직선' },
];

/** 탐구: 휴대 전화 요금 청구 내역 (원) */
export const BILL_ROWS: { id: string; part: '이용 금액' | '할인 금액' | '합계'; name: string; amount: string }[] = [
  { id: 'fee', part: '이용 금액', name: '월정액', amount: '41000' },
  { id: 'vat', part: '이용 금액', name: '부가 가치세', amount: '4100' },
  { id: 'useTotal', part: '이용 금액', name: '이용 금액 계', amount: '45100' },
  { id: 'discount', part: '할인 금액', name: '결합 할인', amount: '−25000' },
  { id: 'vatDiscount', part: '할인 금액', name: '부가 가치세', amount: '−2500' },
  { id: 'discountTotal', part: '할인 금액', name: '할인 금액 계', amount: '−27500' },
  { id: 'pay', part: '합계', name: '당월 납부 금액', amount: '17600' },
];
export const BILL_IDS = BILL_ROWS.map((r) => r.id);
const BILL_NEG = BILL_ROWS.filter((r) => r.amount.startsWith('−')).map((r) => r.id);

export function checkOpen1(s: Lesson1State): CheckResult {
  const msgs: string[] = [];
  if (s.openMinus !== 'below') msgs.push('일기 예보의 −3 ℃에서 − 기호가 무엇을 뜻하는지 다시 생각해 보세요. 0 ℃보다 높을까요, 낮을까요?');
  if (s.openRead !== 'below4') msgs.push('모레의 최저 기온 −4 ℃를 말로 바르게 읽은 것을 다시 골라 보세요.');
  if (msgs.length) return fail(...msgs);
  return pass('−3 ℃는 0 ℃보다 3 ℃ 낮은 영하 3 ℃예요. 기온처럼 0을 기준으로 반대 방향을 나타낼 때 +, −를 붙여요.');
}

export function checkSign1(s: Lesson1State): CheckResult {
  const msgs: string[] = [];
  const wrong = OPPOSITES.filter((o) => s[o.key] !== o.minus).map((o) => o.plus);
  if (wrong.length) msgs.push(`${wrong.join(', ')}와(과) 반대되는 낱말을 다시 골라 보세요.`);
  if (s.readP6 !== 'pos6' || s.readM6 !== 'neg6') msgs.push('+6과 −6을 읽는 방법을 다시 골라 보세요. 여기의 +, −는 더하기·빼기가 아니라 부호예요.');
  if (msgs.length) return fail(...msgs);
  return pass('증가↔감소, 득점↔실점, 과잉↔부족, 수입↔지출! +6은 "양의 6", −6은 "음의 6"이라고 읽어요.');
}

export function checkProblem1(s: Lesson1State): CheckResult {
  const msgs: string[] = [];
  for (const it of P1_ITEMS) {
    const text = s[it.key];
    if (answerIs(text, it.answer, true)) continue;
    const p = parseSigned(text);
    if (p && answerIs(text, it.answer, false) && !p.explicitSign) {
      msgs.push(`${it.tag}: 값은 맞아요. 이 문제는 양의 부호 + 또는 음의 부호 −를 꼭 붙여서 써요.`);
    } else {
      msgs.push(`${it.tag}: 기준과 같은 쪽인지, 반대쪽인지 다시 생각해 보세요.`);
    }
  }
  if (msgs.length) return fail(...msgs);
  return pass('기준과 반대되는 성질을 가진 수량은 부호를 바꿔 나타내요. 2시간 전 −2, 동쪽 10 m +10, 10점 실점 −10, 8 kg 증가 +8, 해발 75 m +75, 500원 지출 −500!');
}

export function checkProblem2(s: Lesson1State): CheckResult {
  const msgs: string[] = [];
  if (s.blankPos !== 'positive' || s.blankNeg !== 'negative') msgs.push('개념 정리 빈칸의 낱말을 다시 확인해 보세요.');
  const wrong = P2_ITEMS.filter((it) => s[it.key] !== it.answer);
  if (wrong.some((it) => it.key === 'cls0')) msgs.push('0은 어느 쪽일까요? 0에는 부호를 붙이지 않아요.');
  const other = wrong.filter((it) => it.key !== 'cls0');
  if (other.length) msgs.push(`${other.length}개의 수를 다시 분류해 보세요. 부호가 없는 수는 + 부호를 생략한 수예요.`);
  if (msgs.length) return fail(...msgs);
  return pass('양수: +3/4, +11, 3.8 / 음수: −9, −5.1, −7/6. 3.8은 + 부호를 생략한 양수이고, 0은 양수도 음수도 아니에요.');
}

export function checkZero1(s: Lesson1State): CheckResult {
  if (s.zeroMeaning !== 'standard') return fail('이번 시간에 배운 0은 무엇과 무엇을 나누는 역할을 했는지 다시 생각해 보세요.');
  return pass('맞아요. 0은 양수와 음수를 나누는 기준이에요. 그래서 0에는 부호를 붙이지 않아요.');
}

export function checkExplore1(s: Lesson1State): CheckResult {
  const msgs: string[] = [];
  const picked = [...(s.billNeg ?? [])].sort();
  if (JSON.stringify(picked) !== JSON.stringify([...BILL_NEG].sort())) msgs.push('청구서에서 음수로 나타낸 금액을 모두 다시 골라 보세요. − 부호가 붙은 금액을 찾아요.');
  if ((s.myExample ?? '').trim().length < L1_MIN_EXAMPLE) msgs.push(`우리 주변에서 양수와 음수가 쓰이는 예를 ${L1_MIN_EXAMPLE}자 이상 써 주세요.`);
  if (msgs.length) return fail(...msgs);
  return pass('할인처럼 내야 할 돈을 줄이는 금액은 음수로 나타냈어요. 내가 찾은 예에서도 무엇을 기준(0)으로 했는지 생각해 보세요.');
}

export function evaluateLesson1Completion(state: LessonCommonState): boolean[] {
  const s = state as Lesson1State;
  return [
    Boolean(s.openVerified),
    Boolean(s.signVerified),
    Boolean(s.p1Verified),
    Boolean(s.p2Verified && s.zeroVerified),
    Boolean(s.exploreVerified),
    isReflectionDone(s),
  ];
}

const sign3 = { oneOf: ['pos', 'neg', 'none'] } as const;
const word = { oneOf: ['positive', 'negative', 'integer', 'rational', 'numberline', 'origin'] } as const;
const opp = { oneOf: OPPOSITE_CHOICES } as const;
export const LESSON1_SPEC: FieldSpec = {
  openMinus: { oneOf: ['above', 'below', 'subtract'] },
  openRead: { oneOf: ['above4', 'below4', 'sub4'] },
  openVerified: 'bool',
  oppIncrease: opp, oppScore: opp, oppSurplus: opp, oppIncome: opp,
  readP6: { oneOf: ['pos6', 'add6'] },
  readM6: { oneOf: ['neg6', 'sub6'] },
  signVerified: 'bool',
  p1a: 'string', p1b: 'string', c1a: 'string', c1b: 'string', c1c: 'string', c1d: 'string', p1Verified: 'bool',
  blankPos: word, blankNeg: word,
  clsM9: sign3, clsP3_4: sign3, clsP11: sign3, clsM5_1: sign3, clsM7_6: sign3, cls3_8: sign3, cls0: sign3,
  p2Verified: 'bool',
  zeroMeaning: { oneOf: ['blank', 'nothing', 'standard'] },
  zeroVerified: 'bool',
  billNeg: 'strArray',
  myExample: 'string',
  exploreVerified: 'bool',
  ...COMMON_SPEC,
};

export function cleanLesson1State(raw: unknown): Lesson1State {
  const s = cleanBySpec<Lesson1State>(raw, LESSON1_SPEC);
  if (s.billNeg) s.billNeg = s.billNeg.filter((x) => BILL_IDS.includes(x));
  return s;
}

const VERIFY_OF = verifyMap<Lesson1State>([
  ['openVerified', ['openMinus', 'openRead']],
  ['signVerified', ['oppIncrease', 'oppScore', 'oppSurplus', 'oppIncome', 'readP6', 'readM6']],
  ['p1Verified', ['p1a', 'p1b', 'c1a', 'c1b', 'c1c', 'c1d']],
  ['p2Verified', ['blankPos', 'blankNeg', 'clsM9', 'clsP3_4', 'clsP11', 'clsM5_1', 'clsM7_6', 'cls3_8', 'cls0']],
  ['zeroVerified', ['zeroMeaning']],
  ['exploreVerified', ['billNeg', 'myExample']],
]);

export function patchLesson1(prev: Lesson1State, patch: Partial<Lesson1State>): Lesson1State {
  return patchWithVerify(prev, patch, VERIFY_OF);
}
