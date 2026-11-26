# 작업 기록 (log.md)

> 이 저장소는 `4ai4me/Prime`(중1 소인수분해)을 복사해 시작했습니다. Prime 시절의 기록은 Prime 저장소의 log.md에 있습니다.

## 2026-11-25 — 중1 정수와 유리수 사이트 큰 틀 만들기 (Tier 3)

**시작**
- Tier: 3 (새 사이트 + Func·Props·Prime과 함께 쓰는 Firebase 보안 규칙에 Rational 칸 추가)
- 목표: Prime과 같은 구조로 중1 「Ⅱ. 정수와 유리수」 사이트의 틀을 만든다. 차시 내용은 교과서 자료를 받는 대로 채운다.
- 선생님이 정한 것: 단원별로 차시 구분(교과서 대단원 구성 표), 큰 틀만 먼저, 세부 자료는 차례대로 올림
- 완료 기준: 중단원 6개 아래 1~14차시 탭, 탭을 누르면 차시 질문과 "자료 준비 중" 화면, 휴대폰 폭에서 넘치지 않음, Func·Props·Prime 학생 기록과 잠금 설정은 건드리지 않음
- 회귀 위험: 함께 쓰는 가입 문서·비밀번호·보안 규칙(Func·Props·Prime)

**완료**
- 변경 파일
  - `src/lessons/curriculum.ts`: 중단원 6개 · 14차시(소단원 1개 = 1차시). 덧붙임 활동은 중단원 마지막 차시 안의 단계 — 3차시 창의적 탐구(연대표), 7차시 창의적 탐구(수직선 덧셈), 8차시 신나는 놀이(0을 훔쳐 간 범인), 14차시 교구 & 공학 도구(계산기). `LESSON_COUNT = 14`
  - 지운 것: Prime 1~4차시 화면·채점·테스트(`Lesson1~4View`, `lesson1~4Logic`, `TileBoard`, `SplitBuilder`, `powerExpr`, fixture), 차시 문항 이름표
  - `studentRecord.ts`: l1~l14, 기록 종류 `rational-lessons-v1`, 브라우저 보관 키 `rational_`
  - `lessonAccess.ts`·`classLessonAccess.ts`·`lessonMerge.ts`·`lessonStore.ts`: 저장 칸 `rational_lessons`, 잠금 문서 `rational_lesson_access`, `rational_lesson_access_classes`
  - `mathSymbols.ts`: 추천 기호를 +, −, ×, ÷, =, <, >, 절댓값, 분수, 괄호, ≤·≥로 바꿈(14차시)
  - `App.tsx`: 머리 문구, 인쇄 머리글, 진행 현황 줄(준비 중 차시는 "준비 중 N개 차시"로 묶음 — 14개를 다 쓰면 너무 길어서)
  - `TeacherView.tsx`·`AuthGateView.tsx`: 문구, CSV 파일 이름(`정수와유리수_…`)
  - `firestore.rules`: Rational 부분만 **추가** — `rational_lessons`는 `l1`~`l14`만 허용(정규식 `^l([1-9]|1[0-4])$`), 교사 전체 조회, 잠금 문서 2개. 기존 `l[1-7]` 규칙과 Func·Props·Prime 부분은 그대로
  - 테스트: `rationalStructure.test.tsx`(단원 구성·저장 칸 분리·규칙·14차시 잠금), `classLessonAccess.test.ts`(14칸), `HelpSourcePicker.test.tsx` 예시 문장
  - `index.html`(제목·± 아이콘·`?v=20261125-skeleton`), `package.json` 이름, `README.md`, `AGENTS.md`
- 판단해서 정한 것
  - 저장소 이름 `4ai4me/Rational`, 저장 칸 이름 `rational_` — 학생이 쓰기 시작하기 전이라 바꿀 수 있음
  - 기존 `isLessonCollection`(l1~l7)을 고치지 않고 `rational_lessons` 규칙을 따로 둠 → Func·Props·Prime 동작에 영향 없음
- 확인한 것
  - `npx tsc --noEmit` → 오류 없음
  - `npx tsx --test src/**/*.test.ts src/**/*.test.tsx` → 52개 통과, 실패 0
  - `npm run build` → 성공, `ghpages-app.js`·`ghpages-app.css` 갱신
  - 개발 서버 화면(`?mode=student`)을 PC 폭(1280)·휴대폰 폭(390)으로 캡처: 중단원 6묶음·14개 탭, 3차시·8차시 준비 중 화면과 덧붙임 활동 표시, 가로 넘침 없음
- 확인하지 못한 것
  - 실제 로그인·저장·교사 화면 (작업 환경에서 Firebase에 접속할 수 없음)
  - 보안 규칙을 Firebase 콘솔에 게시한 뒤의 실제 저장 (게시는 선생님이 할 일)
- 남은 위험·후속 작업
  - **보안 규칙 게시 전에는 학생 답안·잠금 설정이 저장되지 않음.** 이 저장소의 `firestore.rules`를 콘솔에 게시하고, Func·Props·Prime 저장소의 `firestore.rules`에도 같은 내용을 넣어야 함
  - 교사 화면의 학생 표가 14차시로 넓어짐 — 실제 학생 기록이 생긴 뒤 화면 확인 필요
- 다음 세션 인계: 1차시 「양수와 음수란 무엇일까?」 자료부터 받아 채움. 순서는 `AGENTS.md`의 「차시 자료 채우는 순서」

## 2026-11-26 — 1~3차시(중단원 1. 정수와 유리수) 활동지 채우기 (Tier 2)

**시작**
- Tier: 2 (차시 화면·채점 추가, 저장 칸 l1~l3에 칸 추가 — 아직 학생 기록 없음)
- 목표: 선생님이 올린 교과서·지도서 자료 9장(소단원 3개, 수준별 상·중 활동, 읽기 자료, 배운 내용 확인하기, 창의적 탐구 연대표)을 소단원 주제별로 1·2·3차시에 나눠 직접 누르는 활동지로 만든다.
- 완료 기준: 세 차시 모든 단계가 열리고 [점검]으로 맞고 틀림이 안내되며, 정답 기록은 저장 정리 후에도 그대로, 교사 화면에 모든 칸의 이름표
- 회귀 위험: 4~14차시(준비 중) 저장 방식, 교사 화면·CSV

**완료**
- 변경 파일: `lessons/rational.ts`·`MathNum.tsx`·`NumberLine.tsx`(새 공용), `ui.tsx`(SignedCards·toggleItem 추가), `lesson1~3Logic.ts`·`Lesson1~3View.tsx`(새), `curriculum.ts`(1~3차시 단계·ready), `index.tsx`, `studentRecord.ts`, `answerLabels.ts`, 테스트 `lesson123.test.tsx`(새)·`rationalStructure.test.tsx`·`lessonMerge.test.ts`(모르는 칸 보존 검사를 준비 중인 5차시로 옮김), `index.html`(?v=20261126-lesson1-3), `README.md`
- 판단해서 정한 것
  - 배운 내용 확인하기는 체크 항목 주제대로 나눔: 확인 1 → 1차시, ❷❸·확인 2·3 → 2차시, ❹·확인 4·5 → 3차시
  - 수준별 지도 자료: 상(진운이의 놀이기구) → 2차시 도전, 중(골프 점수) → 3차시 활동
  - 문제 2에 0을 하나 더 넣음(지도서 본문 설명 ④ "0은 양수도 음수도 아니다")
  - 읽기 자료(0의 의미, 『수 이야기』)는 책 문장을 옮기지 않고 짧게 요약하고 출처만 적음
  - 부호로 나타내라는 문제(문제 1·확인 1)는 + 를 생략하면 "부호를 꼭 붙여서" 안내, 그 밖의 문제는 값이 같으면 정답(−2.25 = −9/4)
  - 수직선 찍기는 그 수의 분모만큼 등분 눈금을 보여 주고 가장 가까운 눈금에 붙음
- 확인한 것
  - `npx tsc --noEmit` → 오류 없음
  - `npx tsx --test …` → 60개 통과, 실패 0 (미로는 모든 O·X 갈래가 놀이기구 3곳 중 하나에 도착하는지 끝까지 확인)
  - `npm run build` → 성공
  - 브라우저(개발 서버, `?mode=student`)에서 각 단계 화면 캡처, 수직선을 눌러 −5/2·+0.25·14/3이 찍히는지, ← → 키 이동, 미로를 O X X O X O로 걸어 롤러코스터 도착 후 [점검] 통과까지 확인. 휴대폰 폭 390에서 페이지 가로 넘침 없음(수직선은 상자 안에서 가로 스크롤)
- 확인하지 못한 것: 실제 로그인 후 저장·교사 화면 표시 (작업 환경에서 Firebase 접속 불가)
- 남은 위험·후속 작업
  - 휴대폰에서 수직선이 화면보다 넓어 오른쪽(양수 쪽)은 옆으로 밀어서 찍어야 함
  - 화면 아래 고정된 수식 키패드가 맨 아래 수직선을 가릴 수 있음(접기 버튼으로 해결, Prime과 같음)
- 다음 세션 인계: 4차시 「절댓값이란 무엇일까?」 자료를 받아 채움
