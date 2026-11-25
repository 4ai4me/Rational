# 이하연 수학 교실 — 중1 「Ⅱ. 정수와 유리수」 탐구 프로젝트 (Rational)

중학교 1학년 정수와 유리수 단원 수업을 위한 **학생·교사 승인제 탐구 활동지 사이트**입니다.
중1 소인수분해 사이트 [`4ai4me/Prime`](https://4ai4me.github.io/Prime/)과 같은 구조(가입 승인, 클라우드 자동 저장, 차시 잠금, 교사 기록실)를 그대로 옮겨 왔고, 학생 답안과 잠금 설정은 Rational 전용 칸에 따로 저장합니다.

- 주소: `https://4ai4me.github.io/Rational/` (GitHub Pages 설정 후)
- 현재 상태: **큰 틀 완성** (2026-11-25). 14차시 모두 "활동지 준비 중" 화면이며, 교과서 자료를 받는 대로 한 차시씩 채웁니다.

---

## 1. 단원 구성 (중단원 6개 · 14차시)

| 중단원 | 차시 | 교과서 소단원 | 덧붙임 활동 |
|---|---|---|---|
| 1. 정수와 유리수 | 1차시 | 양수와 음수란 무엇일까? | |
| | 2차시 | 정수와 유리수란 무엇일까? | |
| | 3차시 | 수를 수직선 위에 어떻게 나타낼까? | 창의적 탐구 & 활동 · 연대표를 만들어 보자! |
| 2. 정수와 유리수의 대소 관계 | 4차시 | 절댓값이란 무엇일까? | |
| | 5차시 | 수의 대소는 어떻게 비교할까? | |
| 3. 정수와 유리수의 덧셈 | 6차시 | 정수와 유리수의 덧셈은 어떻게 할까? | |
| | 7차시 | 덧셈의 계산 법칙에는 어떤 것이 있을까? | 창의적 탐구 & 활동 · 수직선에서 덧셈이 보여요! |
| 4. 정수와 유리수의 뺄셈 | 8차시 | 정수와 유리수의 뺄셈은 어떻게 할까? | 신나는 놀이 & 수학 · 0을 훔쳐 간 범인은? |
| 5. 정수와 유리수의 곱셈 | 9차시 | 정수와 유리수의 곱셈은 어떻게 할까? | |
| | 10차시 | 곱셈의 계산 법칙에는 어떤 것이 있을까? | |
| | 11차시 | 분배법칙이란 무엇일까? | |
| 6. 정수와 유리수의 나눗셈 | 12차시 | 정수와 유리수의 나눗셈은 어떻게 할까? | |
| | 13차시 | 역수를 이용한 나눗셈은 어떻게 할까? | |
| | 14차시 | 덧셈, 뺄셈, 곱셈, 나눗셈의 혼합 계산은 어떻게 할까? | 교구 & 공학 도구 · 계산기 활용하기 |

- 소단원 1개 = 1차시. 덧붙임 활동은 그 중단원 마지막 차시 안의 단계로 넣습니다.
- 단원·차시 이름과 단계는 `src/lessons/curriculum.ts` 한 곳에서 관리합니다. 지금 적힌 단계는 계획이며, 자료를 채울 때 실제 단계로 고칩니다(마지막 단계는 항상 `성찰`).

## 2. 주요 기능 (Func와 같음)

- **학생 가입·로그인**: 학교/학년/반/번호/생년월일/이름으로 가입 신청 → 선생님 승인 후 입장. 가입 정보는 Func·Props·Prime과 함께 써서, 이미 승인된 학생은 다시 가입하지 않아도 됩니다.
- **자동 저장**: 입력을 멈추고 10초 뒤, 단계·차시 이동, 탭 전환·닫기 때 바뀐 차시만 저장. [지금 저장] 버튼.
- **차시 잠금**: 교사가 1~14차시를 전체 또는 **반별로** 열고 잠급니다. 학생 화면에 새로고침 없이 바로 반영되고, 주소(`?lesson=5`) 직접 입력으로도 잠긴 차시에 들어갈 수 없습니다.
- **학생 화면**: 중단원별로 묶은 차시 탭, 진행 현황, 「평가 결과」 창(선생님 점수·피드백), 수학 기호 입력기(+, −, ×, ÷, 부등호, 절댓값, 분수 등 정수와 유리수용으로 줄임).
- **교사 기록실**: 차시 잠금, 가입 승인·반려·삭제·비밀번호 초기화, 실시간 접속 기록, 학생별 1~14차시 진행 표, [답안 · 평가](차시별 답안 + 0~3점 평정 + 피드백 + 저장 버튼), 평가서 인쇄, CSV 내려받기.

## 3. 저장 위치 (Firebase — Func·Props·Prime과 같은 프로젝트)

| 무엇 | 위치 |
|---|---|
| 가입 정보 (공용) | `student_registrations/{studentKey}` |
| 학생 답안 | `student_registrations/{studentKey}/rational_lessons/l1~l14` |
| 교사 평가·메모 | `student_registrations/{studentKey}/rational_lessons/teacher` |
| 전체 차시 잠금 | `app_settings/rational_lesson_access` |
| 반별 차시 잠금 | `app_settings/rational_lesson_access_classes` |

⚠️ **처음 쓰기 전에 보안 규칙 게시 필요**: 이 저장소의 `firestore.rules`를 Firebase 콘솔 → Firestore → 데이터베이스 `ai-studio-526dd59d-…` 선택 → 규칙 탭에 붙여 넣고 게시해야 Rational 답안·잠금이 저장됩니다. Func·Props·Prime의 기존 규칙은 그대로 두고 Rational 부분만 **추가**한 파일입니다(14차시라 `rational_lessons`만 `l1`~`l14` 허용). Func·Props·Prime 저장소의 `firestore.rules`에도 같은 내용을 넣어 네 파일을 같게 유지합니다.

## 4. 폴더 구조

```
src/
  App.tsx                    학생·교사 화면 전체 흐름 (로그인, 저장, 잠금)
  lessons/
    curriculum.ts            단원·차시 이름과 단계 (여기부터 고침)
    index.tsx                차시 화면 연결표 (준비된 차시만 등록)
    LessonPlaceholderView    "활동지 준비 중" 화면
    ReflectionStep.tsx       공용 성찰 단계 (서술 2칸 + 도움 받은 정도)
    answerLabels.ts          교사 화면·CSV 문항 이름표
  components/                Func에서 가져온 화면 부품 + 교사 화면(TeacherView)
  utils/
    lessonAccess.ts          차시 잠금 계산
    classLessonAccess.ts     반별 잠금
    studentRecord.ts         학생 기록 형식·교사 평가
    lessonStore.ts           Firebase 저장·불러오기
    teacherRecords.ts        교사 표·CSV 계산
```

차시 자료를 채우는 순서는 `AGENTS.md`의 「차시 자료 채우는 순서」를 봅니다.

## 5. 개발

```bash
bun install                 # 또는 npm install
npm run dev                 # 개발 서버
npx tsc --noEmit            # 타입 검사
npx tsx --test src/**/*.test.ts src/**/*.test.tsx   # 단위 테스트
npm run build               # 배포 파일(ghpages-app.js·css) 갱신
```

GitHub Pages는 `index.html` + `ghpages-app.js` + `ghpages-app.css`를 그대로 보여 줍니다. 화면을 바꿔 배포할 때마다 `index.html`의 `?v=` 값을 바꿉니다.
