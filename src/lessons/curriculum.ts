/**
 * 중학교 1학년 「Ⅱ. 정수와 유리수」 단원 구성 (교과서 대단원 구성 표 기준)
 * ------------------------------------------------------------------
 * 중단원 6개 · 14차시 (교과서 소단원 1개 = 1차시).
 * 창의적 탐구 & 활동, 신나는 놀이 & 수학, 교구 & 공학 도구는 각 중단원 마지막 차시 안의 단계로 넣습니다.
 * 이 파일 한 곳에서 단원·차시 이름을 관리합니다.
 * 화면의 차시 탭, 교사 화면, 평가 항목 이름이 모두 여기서 만들어집니다.
 *
 * 차시 자료를 채울 때:
 *  1) 해당 차시의 `status`를 'ready'로 바꾸고 `stages`(단계 이름)를 실제 단계로 고칩니다.
 *  2) src/lessons/LessonNView.tsx 를 만들고 src/lessons/index.tsx 에 연결합니다.
 *  3) 저장 칸(l1~l14)은 차시 번호와 같습니다. 한 번 정한 뒤에는 바꾸지 않습니다(학생 기록과 보안 규칙의 약속).
 */

export type LessonNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

/** 차시 수 (보안 규칙의 l1~l14, 잠금 문서 칸 수와 같아야 함) */
export const LESSON_COUNT = 14;

export interface CurriculumUnit {
  /** 중단원 번호 (1~6) */
  num: number;
  title: string;
  lessons: LessonNumber[];
}

export interface CurriculumLesson {
  num: LessonNumber;
  /** 중단원 번호 */
  unit: number;
  /** 탭에 들어갈 짧은 이름 */
  shortTitle: string;
  /** 교과서 소단원 질문 */
  question: string;
  /** 교과서의 덧붙임 활동 (창의적 탐구 & 활동, 신나는 놀이 & 수학, 교구 & 공학 도구) */
  extra?: { label: string; title: string };
  /**
   * 차시 안의 단계 이름. 자료가 오기 전에는 계획한 활동을 적어 두고,
   * 자료를 채울 때 실제 단계로 고칩니다. 마지막 단계는 항상 '성찰'.
   */
  stages: string[];
  /** placeholder: 자료 준비 중 / ready: 활동지 완성 */
  status: 'placeholder' | 'ready';
}

export const COURSE_INFO = {
  grade: '중학교 1학년',
  unitRoman: 'Ⅱ',
  unitTitle: '정수와 유리수',
  /** 사이트 머리 제목 */
  headline: '0 아래의 세계로!',
  subtitle: '양수와 음수에서 시작해 수의 대소 관계와 사칙계산까지 탐구하는 프로젝트',
} as const;

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  { num: 1, title: '정수와 유리수', lessons: [1, 2, 3] },
  { num: 2, title: '정수와 유리수의 대소 관계', lessons: [4, 5] },
  { num: 3, title: '정수와 유리수의 덧셈', lessons: [6, 7] },
  { num: 4, title: '정수와 유리수의 뺄셈', lessons: [8] },
  { num: 5, title: '정수와 유리수의 곱셈', lessons: [9, 10, 11] },
  { num: 6, title: '정수와 유리수의 나눗셈', lessons: [12, 13, 14] },
];

export const CURRICULUM_LESSONS: CurriculumLesson[] = [
  // ── 1. 정수와 유리수 ──
  {
    num: 1,
    unit: 1,
    shortTitle: '양수와 음수',
    question: '양수와 음수란 무엇일까?',
    stages: ['생각 열기 · 일기 예보', '양의 부호와 음의 부호', '문제 1 · 부호로 나타내기', '양수와 음수', '탐구 · 우리 주변의 양수와 음수', '성찰'],
    status: 'ready',
  },
  {
    num: 2,
    unit: 1,
    shortTitle: '정수와 유리수',
    question: '정수와 유리수란 무엇일까?',
    stages: ['정수', '유리수', '문제 5 · 수의 분류표', '배운 내용 확인하기', '도전 · 진운이의 놀이기구', '성찰'],
    status: 'ready',
  },
  {
    num: 3,
    unit: 1,
    shortTitle: '수직선',
    question: '수를 수직선 위에 어떻게 나타낼까?',
    extra: { label: '창의적 탐구 & 활동', title: '연대표를 만들어 보자!' },
    stages: [
      '수직선 만들기',
      '문제 6 · 수직선 위에 나타내기',
      '문제 7 · 점이 나타내는 수',
      '활동 · 골프 점수',
      '배운 내용 확인하기',
      '창의적 탐구 & 활동 · 연대표',
      '성찰',
    ],
    status: 'ready',
  },
  // ── 2. 정수와 유리수의 대소 관계 ──
  {
    num: 4,
    unit: 2,
    shortTitle: '절댓값',
    question: '절댓값이란 무엇일까?',
    stages: ['절댓값 알아보기', '성찰'],
    status: 'placeholder',
  },
  {
    num: 5,
    unit: 2,
    shortTitle: '수의 대소',
    question: '수의 대소는 어떻게 비교할까?',
    stages: ['수의 대소 비교하기', '성찰'],
    status: 'placeholder',
  },
  // ── 3. 정수와 유리수의 덧셈 ──
  {
    num: 6,
    unit: 3,
    shortTitle: '덧셈',
    question: '정수와 유리수의 덧셈은 어떻게 할까?',
    stages: ['덧셈하기', '성찰'],
    status: 'placeholder',
  },
  {
    num: 7,
    unit: 3,
    shortTitle: '덧셈의 계산 법칙',
    question: '덧셈의 계산 법칙에는 어떤 것이 있을까?',
    extra: { label: '창의적 탐구 & 활동', title: '수직선에서 덧셈이 보여요!' },
    stages: ['덧셈의 계산 법칙', '창의적 탐구 & 활동 · 수직선 덧셈', '성찰'],
    status: 'placeholder',
  },
  // ── 4. 정수와 유리수의 뺄셈 ──
  {
    num: 8,
    unit: 4,
    shortTitle: '뺄셈',
    question: '정수와 유리수의 뺄셈은 어떻게 할까?',
    extra: { label: '신나는 놀이 & 수학', title: '0을 훔쳐 간 범인은?' },
    stages: ['뺄셈하기', '신나는 놀이 & 수학 · 0을 훔쳐 간 범인', '성찰'],
    status: 'placeholder',
  },
  // ── 5. 정수와 유리수의 곱셈 ──
  {
    num: 9,
    unit: 5,
    shortTitle: '곱셈',
    question: '정수와 유리수의 곱셈은 어떻게 할까?',
    stages: ['곱셈하기', '성찰'],
    status: 'placeholder',
  },
  {
    num: 10,
    unit: 5,
    shortTitle: '곱셈의 계산 법칙',
    question: '곱셈의 계산 법칙에는 어떤 것이 있을까?',
    stages: ['곱셈의 계산 법칙', '성찰'],
    status: 'placeholder',
  },
  {
    num: 11,
    unit: 5,
    shortTitle: '분배법칙',
    question: '분배법칙이란 무엇일까?',
    stages: ['분배법칙 알아보기', '성찰'],
    status: 'placeholder',
  },
  // ── 6. 정수와 유리수의 나눗셈 ──
  {
    num: 12,
    unit: 6,
    shortTitle: '나눗셈',
    question: '정수와 유리수의 나눗셈은 어떻게 할까?',
    stages: ['나눗셈하기', '성찰'],
    status: 'placeholder',
  },
  {
    num: 13,
    unit: 6,
    shortTitle: '역수와 나눗셈',
    question: '역수를 이용한 나눗셈은 어떻게 할까?',
    stages: ['역수를 이용한 나눗셈', '성찰'],
    status: 'placeholder',
  },
  {
    num: 14,
    unit: 6,
    shortTitle: '혼합 계산',
    question: '덧셈, 뺄셈, 곱셈, 나눗셈의 혼합 계산은 어떻게 할까?',
    extra: { label: '교구 & 공학 도구', title: '계산기 활용하기' },
    stages: ['혼합 계산하기', '교구 & 공학 도구 · 계산기', '성찰'],
    status: 'placeholder',
  },
];

export function getCurriculumLesson(num: LessonNumber): CurriculumLesson {
  const found = CURRICULUM_LESSONS.find((l) => l.num === num);
  if (!found) throw new Error(`없는 차시: ${num}`);
  return found;
}

export function getCurriculumUnit(num: number): CurriculumUnit {
  const found = CURRICULUM_UNITS.find((u) => u.num === num);
  if (!found) throw new Error(`없는 중단원: ${num}`);
  return found;
}

/** "02차시" 같은 두 자리 표시 */
export function lessonBadge(num: number): string {
  return String(num).padStart(2, '0');
}
