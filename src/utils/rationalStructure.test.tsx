import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { CURRICULUM_LESSONS, CURRICULUM_UNITS, LESSON_COUNT } from '../lessons/curriculum';
import {
  ALL_LESSON_NUMBERS,
  LESSON_ACCESS_PRESETS,
  LESSON_TAB_METADATA,
  RATIONAL_LESSON_ACCESS_DOC,
  STORAGE_KEY_LESSON_ACCESS,
  buildLessonAccessFirestoreFields,
  createLessonAccessPreset,
  evaluateStudentLessonRenderGate,
  normalizeLessonAccess,
} from './lessonAccess';
import {
  EVAL_CRITERIA,
  LESSON_KEYS,
  STORAGE_KEY_STUDENT,
  cleanStudentState,
  createInitialStudentState,
  ensureTeacherEval,
  getTeacherEvaluationProgress,
  initialWorksheetJson,
} from './studentRecord';
import { LESSON_COLLECTION } from './lessonMerge';
import { RATIONAL_CLASS_LESSON_ACCESS_DOC, STORAGE_KEY_CLASS_LESSON_ACCESS } from './classLessonAccess';
import { LESSON_FIELD_LABELS, lessonAnswerRows } from '../lessons/answerLabels';
import { getLessonModule, isLessonReady, lessonProgressOf } from '../lessons';
import { LessonPlaceholderView } from '../lessons/LessonPlaceholderView';
import { buildRecordsCsv } from './teacherRecords';

const NUMS_1_TO_14 = Array.from({ length: 14 }, (_, i) => i + 1);

test('단원 구성: 중단원 6개 · 14차시, 교과서 순서와 이름', () => {
  assert.deepEqual(
    CURRICULUM_UNITS.map((u) => u.title),
    [
      '정수와 유리수',
      '정수와 유리수의 대소 관계',
      '정수와 유리수의 덧셈',
      '정수와 유리수의 뺄셈',
      '정수와 유리수의 곱셈',
      '정수와 유리수의 나눗셈',
    ]
  );
  assert.equal(LESSON_COUNT, 14);
  assert.deepEqual(ALL_LESSON_NUMBERS, NUMS_1_TO_14);
  assert.deepEqual(
    CURRICULUM_UNITS.map((u) => u.lessons.length),
    [3, 2, 2, 1, 3, 3],
    '중단원별 소단원 수 (교과서 대단원 구성)'
  );
  assert.deepEqual(CURRICULUM_UNITS.flatMap((u) => u.lessons), NUMS_1_TO_14, '모든 차시가 정확히 한 중단원에 순서대로 속함');
  for (const l of CURRICULUM_LESSONS) {
    assert.ok(CURRICULUM_UNITS.find((u) => u.num === l.unit)!.lessons.includes(l.num), `${l.num}차시 중단원 일치`);
    assert.equal(l.stages[l.stages.length - 1], '성찰', `${l.num}차시 마지막 단계는 성찰`);
    if (l.extra) assert.ok(l.stages.some((st) => st.startsWith(l.extra!.label)), `${l.num}차시 덧붙임 활동이 단계에 있음`);
  }
  // 덧붙임 활동은 각 중단원 마지막 차시 안의 단계
  assert.deepEqual(
    CURRICULUM_LESSONS.filter((l) => l.extra).map((l) => [l.num, l.extra!.title]),
    [
      [3, '연대표를 만들어 보자!'],
      [7, '수직선에서 덧셈이 보여요!'],
      [8, '0을 훔쳐 간 범인은?'],
      [14, '계산기 활용하기'],
    ]
  );
  assert.equal(CURRICULUM_LESSONS[10].question, '분배법칙이란 무엇일까?');
  assert.equal(LESSON_TAB_METADATA[3].fullTitle, '절댓값 (4차시)');
  assert.equal(EVAL_CRITERIA.length, 14);
});

test('Func·Props·Prime과 저장 칸이 겹치지 않음 (학생 기록·잠금 설정 분리)', () => {
  assert.equal(LESSON_COLLECTION, 'rational_lessons');
  assert.equal(RATIONAL_LESSON_ACCESS_DOC, 'rational_lesson_access');
  assert.equal(RATIONAL_CLASS_LESSON_ACCESS_DOC, 'rational_lesson_access_classes');
  for (const k of [STORAGE_KEY_LESSON_ACCESS, STORAGE_KEY_CLASS_LESSON_ACCESS, STORAGE_KEY_STUDENT]) {
    assert.ok(k.startsWith('rational_'), k);
  }
  assert.deepEqual(LESSON_KEYS, NUMS_1_TO_14.map((n) => `l${n}`));
});

test('보안 규칙: Rational 저장 칸(l1~l14)·잠금 문서가 들어 있고, Func·Props·Prime 규칙은 그대로', () => {
  const rules = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
  assert.match(rules, /course == 'func_lessons' \|\| course == 'props_lessons' \|\| course == 'prime_lessons'/);
  assert.match(rules, /match \/\{path=\*\*\}\/rational_lessons\/\{docId\}/);
  assert.match(rules, /settingId == 'rational_lesson_access' &&/);
  assert.match(rules, /settingId == 'rational_lesson_access_classes' &&/);
  // 기존 규칙 유지 (Func·Props·Prime의 l1~l7 제한은 그대로)
  assert.match(rules, /docId\.matches\('\^l\[1-7\]\$'\)/);
  assert.match(rules, /settingId == 'func_lesson_access' &&/);
  assert.match(rules, /settingId == 'prime_lesson_access' &&/);
  assert.match(rules, /settingId == 'prime_lesson_access_classes' &&/);
  assert.match(rules, /match \/\{path=\*\*\}\/props_lessons\/\{docId\}/);
  assert.match(rules, /match \/\{path=\*\*\}\/prime_lessons\/\{docId\}/);
  // Rational 차시 문서 이름 규칙: l1~l14만 허용 (l0, l15는 거부)
  const m = rules.match(/course == 'rational_lessons' &&\s*docId\.matches\('([^']+)'\)/);
  assert.ok(m, 'rational_lessons 문서 이름 규칙');
  const re = new RegExp(m![1].replace(/\\\\/g, '\\'));
  for (const n of NUMS_1_TO_14) assert.ok(re.test(`l${n}`), `l${n} 허용`);
  for (const bad of ['l0', 'l15', 'l01', 'teacher', 'l1x']) assert.ok(!re.test(bad), `${bad} 거부`);
  // 잠금 문서 칸 l1~l14
  for (const n of NUMS_1_TO_14) assert.ok(rules.includes(`data.l${n} is bool`), `잠금 칸 l${n}`);
});

test('차시 잠금: 서버 칸은 l1~l14, 일괄 버튼은 1차시만 ~ 전체 열기', () => {
  const fields = buildLessonAccessFirestoreFields(createLessonAccessPreset('upTo2'), 'someone@else.com');
  assert.deepEqual(Object.keys(fields), [...NUMS_1_TO_14.map((n) => `l${n}`), 'updatedBy']);
  assert.equal(fields.l2, true);
  assert.equal(fields.l3, false);
  assert.equal(fields.l14, false);
  assert.equal(fields.updatedBy, 'liha1634@gmail.com', '관리자 메일이 아니면 기본 관리자 메일');
  const labels = LESSON_ACCESS_PRESETS.map((p) => p.label);
  assert.equal(labels.length, 14);
  assert.equal(labels[0], '1차시만 열기');
  assert.equal(labels[12], '1~13차시 열기');
  assert.equal(labels[13], '전체 열기');
  const upTo11 = createLessonAccessPreset('upTo11');
  assert.equal(upTo11[11], true);
  assert.equal(upTo11[12], false, '두 자리 차시도 정확히 끊김');
  const all = createLessonAccessPreset('allOpen');
  assert.ok(ALL_LESSON_NUMBERS.every((n) => all[n]));
  const none = createLessonAccessPreset('allLocked');
  assert.ok(ALL_LESSON_NUMBERS.every((n) => !none[n]));
  // 서버 문서 읽기: l칸 / 숫자 칸 모두, 빠진 칸은 열림
  const read = normalizeLessonAccess({ l1: true, l2: false, l10: false, 14: false });
  assert.equal(read[1], true);
  assert.equal(read[2], false);
  assert.equal(read[10], false);
  assert.equal(read[14], false);
  assert.equal(read[13], true);
});

test('학생 화면 열기 판단: 확인 전·모두 잠김·이 차시 잠김·허용', () => {
  const upTo2 = createLessonAccessPreset('upTo2');
  assert.equal(evaluateStudentLessonRenderGate(upTo2, 1, false).reason, 'syncing');
  assert.equal(evaluateStudentLessonRenderGate(createLessonAccessPreset('allLocked'), 1, true).reason, 'all_locked');
  const locked = evaluateStudentLessonRenderGate(upTo2, 5, true);
  assert.equal(locked.reason, 'lesson_locked');
  assert.equal(locked.redirectLesson, 1);
  assert.equal(evaluateStudentLessonRenderGate(upTo2, 2, true).canRender, true);
  assert.equal(evaluateStudentLessonRenderGate(upTo2, 14, true).reason, 'lesson_locked');
});

test('자료 준비 중 차시: 화면에 질문·활동 계획이 보이고 입력 칸이 없음, 진행은 시작 전', () => {
  assert.equal(CURRICULUM_LESSONS.filter((x) => x.status === 'placeholder').length, 11, '1~3차시 완성, 나머지는 자료 준비 중');
  for (const l of CURRICULUM_LESSONS.filter((x) => x.status === 'placeholder')) {
    assert.equal(isLessonReady(l.num), false);
    const html = renderToStaticMarkup(<LessonPlaceholderView lesson={l.num} />);
    assert.ok(html.includes(l.question), `${l.num}차시 질문`);
    assert.ok(html.includes('활동지를 준비하고 있어요'));
    assert.ok(!/<(input|textarea|select)/.test(html), '입력 칸 없음');
    if (l.extra) assert.ok(html.includes(l.extra.title));
    const done = getLessonModule(l.num).evaluateCompletion({});
    assert.equal(done.length, l.stages.length);
    assert.equal(lessonProgressOf(l.num, {}, false), 'none');
  }
});

test('학생 기록: 형식이 틀린 값은 빈 기록, 모르는 칸도 보존(자료 채울 때 쓰기 위해), 너무 큰 차시는 버림', () => {
  assert.deepEqual(cleanStudentState('엉망').l1, {});
  const r = createInitialStudentState();
  (r.l6 as Record<string, unknown>).sumAnswer = '−3'; // 자료 준비 중 차시는 모르는 칸도 보존
  (r.l14 as Record<string, unknown>).sumAnswer = '1/2'; // 두 자리 차시도 같은 방식
  (r.l5 as Record<string, unknown>).huge = 'x'.repeat(200000);
  const back = cleanStudentState(JSON.parse(JSON.stringify(r)));
  assert.equal((back.l6 as Record<string, unknown>).sumAnswer, '−3');
  assert.equal((back.l14 as Record<string, unknown>).sumAnswer, '1/2');
  assert.deepEqual(back.l5, {});
  // 가입 문서 worksheetJson: 규칙의 크기 제한(2자 이상) 만족, 답안은 넣지 않음
  const ws = initialWorksheetJson(r);
  assert.ok(ws.length >= 2 && ws.length < 300);
});

test('교사 평가 진행: 14개 차시 점수 + 피드백이 모두 있어야 완료', () => {
  const r = createInitialStudentState();
  assert.equal(getTeacherEvaluationProgress(r).status, 'none');
  const ev = ensureTeacherEval(r);
  assert.equal(ev.scores.length, 14);
  ev.scores[0] = 3;
  assert.equal(getTeacherEvaluationProgress(r).status, 'partial');
  ev.scores = NUMS_1_TO_14.map(() => 2);
  assert.equal(getTeacherEvaluationProgress(r).status, 'partial', '피드백이 없으면 진행 중');
  ev.feedback = '잘했어요';
  assert.equal(getTeacherEvaluationProgress(r).status, 'complete');
});

test('교사 답안 보기·CSV: 공통 성찰 칸 이름표, 이름표 없는 칸은 기타 기록, 수식 실행 막기', () => {
  for (const k of LESSON_KEYS) assert.ok(LESSON_FIELD_LABELS[k], k);
  const { rows, extra } = lessonAnswerRows('l2', { reflection1: '유리수는 분수로 나타낼 수 있는 수', helpSource: 'peer', mystery: '7' });
  assert.equal(rows.find((r) => r.field === 'reflection1')?.text, '유리수는 분수로 나타낼 수 있는 수');
  assert.equal(rows.find((r) => r.field === 'helpSource')?.text, '친구나 선생님의 도움을 받았어요');
  assert.deepEqual(extra.map((r) => r.field), ['mystery']);

  const r = createInitialStudentState();
  r.group = '테스트중 1학년 1반';
  r.code = '10101_가나다';
  r.l1.reflection1 = '=1+1';
  const csv = buildRecordsCsv([r]);
  assert.ok(csv.startsWith('﻿'));
  const [header, row] = csv.slice(1).split('\r\n');
  assert.ok(header.includes('"1차시 진행"') && header.includes('"14차시 성찰 1 · 이번 차시에서 알게 된 것"'));
  assert.ok(row.includes(`"'=1+1"`), '엑셀 수식으로 실행되지 않게 앞에 따옴표');
  assert.ok(row.includes('"진행 중"'), '내용이 있는 차시는 진행 중');
});
