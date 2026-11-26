import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { getCurriculumLesson } from './curriculum';
import { isLessonReady } from './index';
import { LESSON_FIELD_LABELS, lessonAnswerRows } from './answerLabels';
import { COMMON_SPEC } from './fieldSpec';
import * as L1 from './lesson1Logic';
import * as L2 from './lesson2Logic';
import * as L3 from './lesson3Logic';
import { Lesson1View } from './Lesson1View';
import { Lesson2View } from './Lesson2View';
import { Lesson3View } from './Lesson3View';
import { answerIs, display, encode, parseSigned, R } from './rational';
import { cleanStudentState, createInitialStudentState } from '../utils/studentRecord';

const REFLECT = '양수와 음수는 0을 기준으로 반대되는 성질을 나타낸다는 것을 알았다';

function full1(): L1.Lesson1State {
  return {
    openMinus: 'below', openRead: 'below4', openVerified: true,
    oppIncrease: '감소', oppScore: '실점', oppSurplus: '부족', oppIncome: '지출', readP6: 'pos6', readM6: 'neg6', signVerified: true,
    p1a: '−2', p1b: '+10', c1a: '-10', c1b: '+ 8', c1c: '+75', c1d: '−500', p1Verified: true,
    blankPos: 'positive', blankNeg: 'negative',
    clsM9: 'neg', clsP3_4: 'pos', clsP11: 'pos', clsM5_1: 'neg', clsM7_6: 'neg', cls3_8: 'pos', cls0: 'none', p2Verified: true,
    zeroMeaning: 'standard', zeroVerified: true,
    billNeg: ['discount', 'vatDiscount', 'discountTotal'], myExample: '엘리베이터에서 1층을 기준으로 지하 2층을 −2로 나타낸다', exploreVerified: true,
    reflection1: REFLECT,
  };
}

function full2(): L2.Lesson2State {
  return {
    misNat: 'same', p4M8: 'neg', p4_20: 'pos', p4_0: 'none', p4P13: 'pos', p4M6: 'neg', intVerified: true,
    fr1: '2', fr0: '0', frM3: '1', dec01: '10', dec17: '17', classifyWay: 'intNonInt', ratVerified: true,
    t5: ['nat2', 'int1', 'int2', 'int3', 'rat0', 'rat1', 'rat2', 'rat3', 'rat4'], p5a: ['0', '−5'], p5b: ['−0.17', '4/9'], p5Verified: true,
    blankInt: 'integer', blankRat: 'rational', rvBlankVerified: true,
    rv2a: ['+3', '14', '+8/4'], rv2b: ['0', '+3', '14', '+8/4', '−10'], rv2c: ['−5.1', '−10'], rv2d: ['−5.1'], rv2Verified: true,
    rv3: ['ㄱ', 'ㄴ'], rv3Verified: true,
    mazePath: L2.correctMazePath(), mazeRide: 'roller', mazeReason: '−27/3은 −9이므로 정수이다', mazeVerified: true,
    reflection1: REFLECT,
  };
}

function full3(): L3.Lesson3State {
  return {
    blankOrigin: 'origin', rightSide: 'pos', placeM3: '-3', placeP2: '2', partsM2_3: '3', partsP4_5: '2', lineVerified: true,
    q6a: '-4', q6b: '-5/2', q6c: '1/4', q6d: '14/3', p6Verified: true,
    p7A: '−9/4', p7B: '-3/2', p7C: '+2', p7D: '10/3', p7Verified: true,
    gCondor: '−4', gAlbatross: '−3', gEagle: '−2', gBirdie: '−1', gDouble: '+2', gTriple: '3', gQuad: '+4', golfVerified: true,
    blankLine: 'numberline', rvBlankVerified: true,
    rv4A: '−5/3', rv4B: '−1/2', rv4C: '7/4', rv4D: '+3', rv4Verified: true,
    rv5a: '-7/3', rv5b: '3/2', rv5Ints: ['−2', '−1', '0', '+1'], rv5Verified: true,
    ev1: '−34', ev2: '+19', ev3: '46', ev4: '−16', ev5: '+13', ev6: '+27', ev7: '−54', ev8: '−4', ev9: '+34',
    timelineNote: '사건의 순서가 한눈에 보인다', timelineVerified: true,
    reflection1: REFLECT,
  };
}

test('부호 있는 수 읽기: 여러 가지 빼기 기호·분수·소수, 값 비교, 부호 필수', () => {
  assert.deepEqual(parseSigned('−9/4'), { n: -9, d: 4, explicitSign: true });
  assert.deepEqual(parseSigned('+0.25'), { n: 1, d: 4, explicitSign: true });
  assert.deepEqual(parseSigned(' - 3 '), { n: -3, d: 1, explicitSign: true });
  assert.deepEqual(parseSigned('8/4'), { n: 2, d: 1, explicitSign: false });
  assert.equal(parseSigned('3/0'), null);
  assert.equal(parseSigned('2와 1/2'), null);
  assert.equal(parseSigned('--3'), null);
  assert.ok(answerIs('-2.25', R('-9/4')), '같은 값이면 소수도 정답');
  assert.ok(!answerIs('10', R('+10'), true), '부호를 써야 하는 문제');
  assert.ok(answerIs('0', R('0'), true), '0은 부호 없음');
  assert.equal(encode(R('-10/4')), '-5/2');
  assert.equal(display(R('7/4')), '+7/4');
  assert.equal(display(R('-3')), '−3');
});

test('1~3차시: 모든 점검 통과·단계 완료, 빈 기록은 미완료, 단계 수 = curriculum', () => {
  const s1 = full1();
  for (const f of [L1.checkOpen1, L1.checkSign1, L1.checkProblem1, L1.checkProblem2, L1.checkZero1, L1.checkExplore1]) {
    assert.equal(f(s1).ok, true, f.name + ' ' + f(s1).messages.join());
  }
  assert.equal(L1.evaluateLesson1Completion(s1).length, getCurriculumLesson(1).stages.length);
  assert.ok(L1.evaluateLesson1Completion(s1).every(Boolean));
  assert.ok(L1.evaluateLesson1Completion({}).every((x) => !x));

  const s2 = full2();
  for (const f of [L2.checkInteger2, L2.checkRational2, L2.checkProblem5, L2.checkReviewBlank2, L2.checkReview2, L2.checkReview3, L2.checkMaze2]) {
    assert.equal(f(s2).ok, true, f.name + ' ' + f(s2).messages.join());
  }
  assert.equal(L2.evaluateLesson2Completion(s2).length, getCurriculumLesson(2).stages.length);
  assert.ok(L2.evaluateLesson2Completion(s2).every(Boolean));
  assert.ok(L2.evaluateLesson2Completion({}).every((x) => !x));

  const s3 = full3();
  for (const f of [L3.checkLine3, L3.checkProblem6, L3.checkProblem7, L3.checkGolf3, L3.checkReviewBlank3, L3.checkReview4, L3.checkReview5, L3.checkTimeline3]) {
    assert.equal(f(s3).ok, true, f.name + ' ' + f(s3).messages.join());
  }
  assert.equal(L3.evaluateLesson3Completion(s3).length, getCurriculumLesson(3).stages.length);
  assert.ok(L3.evaluateLesson3Completion(s3).every(Boolean));
  assert.ok(L3.evaluateLesson3Completion({}).every((x) => !x));

  for (const n of [1, 2, 3] as const) assert.equal(isLessonReady(n), true);
  assert.equal(isLessonReady(4), false);
});

test('1차시 오답 안내', () => {
  const s = full1();
  assert.equal(L1.checkOpen1({ ...s, openMinus: 'subtract' }).ok, false);
  const signless = L1.checkProblem1({ ...s, p1b: '10' });
  assert.equal(signless.ok, false);
  assert.ok(signless.messages[0].includes('꼭 붙여서'), '값은 맞고 부호만 빠짐');
  assert.equal(L1.checkProblem1({ ...s, c1d: '+500' }).ok, false);
  assert.equal(L1.checkSign1({ ...s, readP6: 'add6' }).ok, false);
  const zero = L1.checkProblem2({ ...s, cls0: 'pos' });
  assert.ok(!zero.ok && zero.messages.some((m) => m.includes('0')));
  assert.equal(L1.checkExplore1({ ...s, billNeg: ['discount'] }).ok, false);
  assert.equal(L1.checkExplore1({ ...s, myExample: '짧음' }).ok, false);
});

test('2차시: 놀이기구 미로 — 옳게 판단하면 롤러코스터, 판단이 틀리면 다른 길', () => {
  assert.equal(L2.correctMazePath(), 'OXXOXO');
  assert.deepEqual(L2.walkMaze('OXXOXO'), { visited: ['A', 'B', 'C', 'E', 'G', 'H'], at: 'roller', arrived: 'roller', wrongAt: [] });
  assert.equal(L2.walkMaze('OXXOO').arrived, 'viking', 'G를 옳다고 판단하면 바이킹');
  assert.deepEqual(L2.walkMaze('OXXOO').wrongAt, ['G']);
  assert.equal(L2.walkMaze('OX').arrived, null);
  // 모든 갈림길에서 O·X 어느 쪽이든 결국 놀이기구에 도착 (막다른 길·무한 반복 없음)
  const ends = new Set<string>();
  const explore = (p: string) => {
    const w = L2.walkMaze(p);
    if (w.arrived) return ends.add(w.arrived);
    assert.ok(p.length < 10, '길이 끝나지 않음: ' + p);
    explore(p + 'O');
    explore(p + 'X');
  };
  explore('');
  assert.deepEqual([...ends].sort(), ['merry', 'roller', 'viking']);
  // 문장의 참·거짓 근거: 약분하면 정수
  assert.equal(L2.MAZE.C.truth, false);
  assert.equal(L2.MAZE.G.truth, false);

  const s = full2();
  const wrongRoute = L2.checkMaze2({ ...s, mazePath: 'OXXOO', mazeRide: 'viking' });
  assert.ok(!wrongRoute.ok && wrongRoute.messages[0].includes('1곳'));
  assert.equal(L2.checkMaze2({ ...s, mazePath: '' }).ok, false);
  assert.equal(L2.checkMaze2({ ...s, mazeRide: 'merry' }).ok, false);
  assert.equal(L2.checkReview2({ ...s, rv2b: ['0', '+3', '14', '−10'] }).ok, false, '+8/4도 정수');
  assert.equal(L2.checkReview3({ ...s, rv3: ['ㄱ', 'ㄴ', 'ㄷ'] }).ok, false);
  assert.equal(L2.checkProblem5({ ...s, t5: s.t5!.filter((c) => c !== 'nat2') }).ok, false);
  assert.equal(L2.checkRational2({ ...s, classifyWay: 'intFrac' }).ok, false);
  assert.equal(L2.checkInteger2({ ...s, p4_0: 'pos' }).ok, false);
});

test('3차시 오답 안내: 수직선 위치·읽기·골프·연대표', () => {
  const s = full3();
  assert.equal(L3.checkProblem6({ ...s, q6b: '-3/2' }).ok, false);
  assert.equal(L3.checkProblem6({ ...s, q6c: '0.25' }).ok, true, '0.25와 1/4는 같은 위치');
  assert.equal(L3.checkProblem7({ ...s, p7A: '−7/4' }).ok, false);
  assert.equal(L3.checkProblem7({ ...s, p7A: '−2.25' }).ok, true);
  assert.equal(L3.checkLine3({ ...s, partsM2_3: '2' }).ok, false);
  assert.equal(L3.checkLine3({ ...s, placeM3: '3' }).ok, false);
  assert.equal(L3.checkGolf3({ ...s, gEagle: '+2' }).ok, false);
  assert.equal(L3.checkReview5({ ...s, rv5Ints: ['−1', '0', '+1'] }).ok, false);
  const tl = L3.checkTimeline3({ ...s, ev7: '54' });
  assert.ok(!tl.ok && tl.messages[0].includes('⑦'));
});

test('저장 정리: 정답 기록은 그대로, 모르는 칸·이상한 값은 버림', () => {
  const r = createInitialStudentState();
  r.l1 = full1();
  r.l2 = full2();
  r.l3 = full3();
  const back = cleanStudentState(JSON.parse(JSON.stringify(r)));
  assert.deepEqual(back.l1, full1());
  assert.deepEqual(back.l2, full2());
  assert.deepEqual(back.l3, full3());
  const messy = cleanStudentState({
    kind: 'rational-lessons-v1',
    l1: { openMinus: 'hack', billNeg: ['discount', 'evil'], unknown: 1 },
    l2: { mazePath: 'OX<script>O', t5: ['nat2', 'zzz'] },
  });
  assert.equal(messy.l1.openMinus, '');
  assert.deepEqual(messy.l1.billNeg, ['discount']);
  assert.equal((messy.l1 as Record<string, unknown>).unknown, undefined);
  assert.equal(messy.l2.mazePath, 'OXO');
  assert.deepEqual(messy.l2.t5, ['nat2']);
});

test('교사 화면 이름표: 1~3차시 모든 입력 칸에 이름표, 고르기 값은 글로', () => {
  const specs = { l1: L1.LESSON1_SPEC, l2: L2.LESSON2_SPEC, l3: L3.LESSON3_SPEC } as const;
  for (const [key, spec] of Object.entries(specs)) {
    const labels = LESSON_FIELD_LABELS[key as 'l1'];
    for (const field of Object.keys(spec)) {
      if (field in COMMON_SPEC) continue;
      assert.ok(labels[field], `${key}.${field} 이름표`);
    }
  }
  const { rows, extra } = lessonAnswerRows('l1', full1());
  assert.deepEqual(extra, []);
  assert.equal(rows.find((r) => r.field === 'openMinus')?.text, '영하');
  assert.equal(rows.find((r) => r.field === 'cls0')?.text, '둘 다 아님');
  assert.equal(rows.find((r) => r.field === 'billNeg')?.text, '결합 할인, 부가 가치세(할인), 할인 금액 계');
  const r2 = lessonAnswerRows('l2', full2()).rows;
  assert.equal(r2.find((r) => r.field === 'mazeRide')?.text, '롤러코스터');
  assert.ok(r2.find((r) => r.field === 't5')?.text.startsWith('+8→자연수'));
  const r3 = lessonAnswerRows('l3', full3()).rows;
  assert.equal(r3.find((r) => r.field === 'partsM2_3')?.text, '삼등분');
});

test('화면: 1~3차시 모든 단계가 오류 없이 그려지고, 입력 칸에 예시 답이 없음', () => {
  const noop = () => undefined;
  const cases: [React.FC<any>, number, object][] = [
    [Lesson1View, 1, full1()],
    [Lesson2View, 2, full2()],
    [Lesson3View, 3, full3()],
  ];
  for (const [View, lesson, state] of cases) {
    const n = getCurriculumLesson(lesson as 1).stages.length;
    for (let step = 0; step < n; step++) {
      for (const st of [{}, state]) {
        const html = renderToStaticMarkup(
          <View lesson={lesson} state={st} step={step} onStepChange={noop} onUpdate={noop} onRequestConfirm={noop} />
        );
        assert.ok(html.length > 200, `${lesson}차시 ${step}단계`);
        assert.ok(!/placeholder=/.test(html), `${lesson}차시 ${step}단계 예시 답 없음`);
      }
    }
  }
  // 미로: 처음에는 갈림길 A, 도착하면 놀이기구 고르기
  const start = renderToStaticMarkup(<Lesson2View lesson={2} state={{}} step={4} onStepChange={noop} onUpdate={noop} onRequestConfirm={noop} />);
  assert.ok(start.includes('갈림길 A') && start.includes('모든 정수는 유리수이다.'));
  const done = renderToStaticMarkup(<Lesson2View lesson={2} state={full2()} step={4} onStepChange={noop} onUpdate={noop} onRequestConfirm={noop} />);
  assert.ok(done.includes('도착!'));
  // 연대표: 쓴 수가 수직선의 점으로
  const tl = renderToStaticMarkup(<Lesson3View lesson={3} state={full3()} step={5} onStepChange={noop} onUpdate={noop} onRequestConfirm={noop} />);
  assert.ok((tl.match(/<circle/g) ?? []).length >= 9);
});
