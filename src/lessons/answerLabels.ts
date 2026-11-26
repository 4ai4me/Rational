import { HELP_SOURCE_OPTIONS, type LessonKey } from '../utils/studentRecord';

/**
 * 교사 화면 [전체 답안 보기]·CSV에 쓰는 문항 이름표
 * ------------------------------------------------------------------
 * 차시에 입력 칸을 추가하면 그 칸의 이름표를 LESSON_FIELD_LABELS에 꼭 추가합니다.
 * 이름표가 없는 칸도 값이 있으면 '기타 기록'으로 보이지만, 교사가 알아보기 어렵습니다.
 * (answerLabels.test.ts가 각 차시 상태의 칸 이름과 이 표를 비교합니다.)
 */

export const HELP_SOURCE_FIELD = 'helpSource';

/** 모든 차시에 공통인 성찰 칸 (표시 순서대로) */
export const COMMON_FIELD_LABELS: Record<string, string> = {
  reflection1: '성찰 1 · 이번 차시에서 알게 된 것',
  reflection2: '성찰 2 · 더 궁금한 점이나 어려웠던 점',
  [HELP_SOURCE_FIELD]: '해결 방법 (도움 받은 정도)',
};

/** 차시별 문항 이름표 (자료를 채울 때 추가) */
export const LESSON_FIELD_LABELS: Record<LessonKey, Record<string, string>> = {
  l1: {
    openMinus: '[생각 열기 1] −3 ℃의 − 기호의 뜻',
    openRead: '[생각 열기 2] −4 ℃ 읽기',
    openVerified: '점검 통과 · 생각 열기',
    oppIncrease: '[부호 1] 증가 ↔',
    oppScore: '[부호 1] 득점 ↔',
    oppSurplus: '[부호 1] 과잉 ↔',
    oppIncome: '[부호 1] 수입 ↔',
    readP6: '[부호 2] +6 읽기',
    readM6: '[부호 2] −6 읽기',
    signVerified: '점검 통과 · 양의 부호와 음의 부호',
    p1a: '[문제 1-(1)] 2시간 전',
    p1b: '[문제 1-(2)] 동쪽으로 10 m',
    c1a: '[확인 1-(1)] 10점 실점',
    c1b: '[확인 1-(2)] 8 kg 증가',
    c1c: '[확인 1-(3)] 해발 75 m',
    c1d: '[확인 1-(4)] 500원 지출',
    p1Verified: '점검 통과 · 문제 1',
    blankPos: '[개념 확인 ①] +를 붙인 수',
    blankNeg: '[개념 확인 ②] −를 붙인 수',
    clsM9: '[문제 2] −9',
    clsP3_4: '[문제 2] +3/4',
    clsP11: '[문제 2] +11',
    clsM5_1: '[문제 2] −5.1',
    clsM7_6: '[문제 2] −7/6',
    cls3_8: '[문제 2] 3.8',
    cls0: '[문제 2] 0',
    p2Verified: '점검 통과 · 양수와 음수',
    zeroMeaning: '[읽기 자료] 이번 차시의 0의 뜻',
    zeroVerified: '점검 통과 · 0의 뜻',
    billNeg: '[탐구] 청구서에서 고른 음수 금액',
    myExample: '[탐구] 우리 주변의 양수와 음수 예',
    exploreVerified: '점검 통과 · 탐구',
  },
  l2: {
    misNat: '[오개념] 양의 정수와 자연수',
    p4M8: '[문제 4] −8',
    p4_20: '[문제 4] 20',
    p4_0: '[문제 4] 0',
    p4P13: '[문제 4] +13',
    p4M6: '[문제 4] −6',
    intVerified: '점검 통과 · 정수',
    fr1: '[유리수 1] +1 = +□/2',
    fr0: '[유리수 1] 0 = □/5',
    frM3: '[유리수 1] −3 = −3/□',
    dec01: '[유리수 2] −0.1 = −1/□',
    dec17: '[유리수 2] 1.7 = □/10',
    classifyWay: '[유리수 3] 유리수의 분류',
    ratVerified: '점검 통과 · 유리수',
    t5: '[문제 5] 분류표에 ○한 칸',
    p5a: '[문제 5-(1)] 자연수가 아닌 정수',
    p5b: '[문제 5-(2)] 정수가 아닌 유리수',
    p5Verified: '점검 통과 · 문제 5',
    blankInt: '[확인 ❷] 양의 정수, 0, 음의 정수 → (  )',
    blankRat: '[확인 ❸] 양의 유리수, 0, 음의 유리수 → (  )',
    rvBlankVerified: '점검 통과 · 확인 빈칸',
    rv2a: '[확인 2-(1)] 양수',
    rv2b: '[확인 2-(2)] 정수',
    rv2c: '[확인 2-(3)] 음의 유리수',
    rv2d: '[확인 2-(4)] 정수가 아닌 유리수',
    rv2Verified: '점검 통과 · 확인 2',
    rv3: '[확인 3] 옳은 보기',
    rv3Verified: '점검 통과 · 확인 3',
    mazePath: '[도전] 갈림길 판단 (A부터 O·X)',
    mazeRide: '[도전] 도착한 놀이기구',
    mazeReason: '[도전] 옳지 않은 문장과 이유',
    mazeVerified: '점검 통과 · 도전',
  },
  l3: {
    blankOrigin: '[수직선 1] 0을 나타내는 점',
    rightSide: '[수직선 1] 원점의 오른쪽',
    placeM3: '[수직선 2] −3을 찍은 곳',
    placeP2: '[수직선 2] +2를 찍은 곳',
    partsM2_3: '[수직선 3] −2/3: −1과 0 사이 등분',
    partsP4_5: '[수직선 3] +4.5: +4와 +5 사이 등분',
    lineVerified: '점검 통과 · 수직선 만들기',
    q6a: '[문제 6-(1)] −4를 찍은 곳',
    q6b: '[문제 6-(2)] −5/2를 찍은 곳',
    q6c: '[문제 6-(3)] +0.25를 찍은 곳',
    q6d: '[문제 6-(4)] 14/3을 찍은 곳',
    p6Verified: '점검 통과 · 문제 6',
    p7A: '[문제 7] 점 A',
    p7B: '[문제 7] 점 B',
    p7C: '[문제 7] 점 C',
    p7D: '[문제 7] 점 D',
    p7Verified: '점검 통과 · 문제 7',
    gCondor: '[골프] 콘도르',
    gAlbatross: '[골프] 알바트로스',
    gEagle: '[골프] 이글',
    gBirdie: '[골프] 버디',
    gDouble: '[골프] 더블보기',
    gTriple: '[골프] 트리플보기',
    gQuad: '[골프] 쿼드러플보기',
    golfVerified: '점검 통과 · 골프',
    blankLine: '[확인 ❹] 원점의 오른쪽에 양수, 왼쪽에 음수 → (  )',
    rvBlankVerified: '점검 통과 · 확인 빈칸',
    rv4A: '[확인 4] 점 A',
    rv4B: '[확인 4] 점 B',
    rv4C: '[확인 4] 점 C',
    rv4D: '[확인 4] 점 D',
    rv4Verified: '점검 통과 · 확인 4',
    rv5a: '[확인 5] −7/3을 찍은 곳',
    rv5b: '[확인 5] 3/2를 찍은 곳',
    rv5Ints: '[확인 5] 두 점 사이의 정수',
    rv5Verified: '점검 통과 · 확인 5',
    ev1: '[연대표] ① 고구려 기원전 34년',
    ev2: '[연대표] ② 고구려 19년',
    ev3: '[연대표] ③ 고구려 46년',
    ev4: '[연대표] ④ 백제 기원전 16년',
    ev5: '[연대표] ⑤ 백제 13년',
    ev6: '[연대표] ⑥ 백제 27년',
    ev7: '[연대표] ⑦ 신라 기원전 54년',
    ev8: '[연대표] ⑧ 신라 기원전 4년',
    ev9: '[연대표] ⑨ 신라 34년',
    timelineNote: '[연대표] 수직선 모양 연대표의 좋은 점',
    timelineVerified: '점검 통과 · 연대표',
  },
  l4: {},
  l5: {},
  l6: {},
  l7: {},
  l8: {},
  l9: {},
  l10: {},
  l11: {},
  l12: {},
  l13: {},
  l14: {},
};

export function fieldLabelsOf(key: LessonKey): Record<string, string> {
  return { ...LESSON_FIELD_LABELS[key], ...COMMON_FIELD_LABELS };
}

/** 고르기 문항의 저장 값 → 화면 글 (칸 이름의 앞부분으로 구분) */
const CODE_LABELS: Array<{ match: RegExp; labels: Record<string, string> }> = [
  { match: /^openMinus$/, labels: { above: '영상', below: '영하', subtract: '3을 뺀다' } },
  { match: /^openRead$/, labels: { above4: '영상 4도', below4: '영하 4도', sub4: '4도 빼기' } },
  { match: /^readP6$/, labels: { pos6: '양의 6', add6: '더하기 6' } },
  { match: /^readM6$/, labels: { neg6: '음의 6', sub6: '빼기 6' } },
  { match: /^cls\w+$/, labels: { pos: '양수', neg: '음수', none: '둘 다 아님' } },
  { match: /^p4\w+$/, labels: { pos: '양의 정수', neg: '음의 정수', none: '둘 다 아님' } },
  { match: /^zeroMeaning$/, labels: { blank: '자릿값의 빈자리', nothing: '아무것도 없음', standard: '양수와 음수를 나누는 기준' } },
  { match: /^blank\w+$/, labels: { positive: '양수', negative: '음수', integer: '정수', rational: '유리수', origin: '원점', numberline: '수직선' } },
  { match: /^misNat$/, labels: { same: '서로 같은 수', diff: '서로 다른 수' } },
  { match: /^classifyWay$/, labels: { intFrac: '정수 + 분수', intNonInt: '정수 + 정수가 아닌 유리수' } },
  { match: /^mazeRide$/, labels: { viking: '바이킹', roller: '롤러코스터', merry: '회전목마' } },
  { match: /^rightSide$/, labels: { pos: '양의 정수', neg: '음의 정수' } },
  { match: /^parts\w+$/, labels: { '2': '이등분', '3': '삼등분', '4': '사등분' } },
  { match: /^rvOx\d$/, labels: { o: '○', x: '×' } },
];

/** 청구서 칸 이름 (1차시 탐구) */
const BILL_NAMES: Record<string, string> = {
  fee: '월정액', vat: '부가 가치세(이용)', useTotal: '이용 금액 계', discount: '결합 할인', vatDiscount: '부가 가치세(할인)', discountTotal: '할인 금액 계', pay: '당월 납부 금액',
};
const T5_ROW_NAMES: Record<string, string> = { nat: '자연수', int: '정수', rat: '유리수' };
const T5_NUMBER_NAMES = ['−0.17', '0', '+8', '−5', '4/9'];

/** 저장된 값 → 교사가 읽을 글 */
export function formatAnswerValue(field: string, value: unknown): string {
  if (value === undefined || value === null) return '';
  const coded = CODE_LABELS.find((c) => c.match.test(field));
  if (coded && typeof value === 'string') return coded.labels[value] ?? '';
  if (field === HELP_SOURCE_FIELD) {
    const opt = HELP_SOURCE_OPTIONS.find((o) => o.value === value);
    return opt ? opt.label : '';
  }
  if (typeof value === 'boolean') return value ? (field.endsWith('Verified') ? '통과' : '예') : '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value) && field === 'billNeg') return value.map((v) => BILL_NAMES[String(v)] ?? '').filter(Boolean).join(', ');
  if (Array.isArray(value) && field === 't5') {
    return value
      .map((v) => {
        const m = /^(nat|int|rat)(\d)$/.exec(String(v));
        return m ? `${T5_NUMBER_NAMES[Number(m[2])]}→${T5_ROW_NAMES[m[1]]}` : '';
      })
      .filter(Boolean)
      .join(', ');
  }
  if (Array.isArray(value)) return value.map((v) => formatAnswerValue('', v)).filter(Boolean).join(', ');
  try {
    return JSON.stringify(value);
  } catch {
    return '';
  }
}

export interface AnswerRow {
  field: string;
  label: string;
  text: string;
}

/** 한 차시 답안 → 표시할 줄 목록 (이름표 순서 + 이름표 없는 칸은 '기타 기록') */
export function lessonAnswerRows(key: LessonKey, state: unknown): { rows: AnswerRow[]; extra: AnswerRow[] } {
  const obj = state && typeof state === 'object' ? (state as Record<string, unknown>) : {};
  const labels = fieldLabelsOf(key);
  const rows: AnswerRow[] = Object.entries(labels).map(([field, label]) => ({
    field,
    label,
    text: formatAnswerValue(field, obj[field]),
  }));
  const extra: AnswerRow[] = Object.keys(obj)
    .filter((f) => !(f in labels))
    .map((field) => ({ field, label: field, text: formatAnswerValue(field, obj[field]) }))
    .filter((r) => r.text.trim() !== '');
  return { rows, extra };
}
