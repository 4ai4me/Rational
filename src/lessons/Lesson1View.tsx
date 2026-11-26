import React from 'react';
import { CloudSun, Receipt, Sparkles } from 'lucide-react';
import type { LessonViewProps } from './index';
import { ReflectionStep } from './ReflectionStep';
import { CheckBar, ChoiceGroup, ConceptBox, HintToggle, Note, Section, ShortInput, StepFooter, TextAnswer, withVerify, toggleItem } from './ui';
import { MathNum } from './MathNum';
import {
  BILL_IDS,
  BILL_ROWS,
  CONCEPT_WORD_OPTIONS,
  L1_MIN_EXAMPLE,
  OPPOSITES,
  OPPOSITE_CHOICES,
  P1_ITEMS,
  P2_ITEMS,
  SIGN3_OPTIONS,
  WEATHER,
  checkExplore1,
  checkOpen1,
  checkProblem1,
  checkProblem2,
  checkSign1,
  checkZero1,
  patchLesson1,
  type Lesson1State,
} from './lesson1Logic';
import { getCurriculumLesson } from './curriculum';

/**
 * 1차시 「양수와 음수란 무엇일까?」 (교과서 중단원 1. 정수와 유리수 ①)
 * 0 생각 열기 / 1 양의 부호와 음의 부호 / 2 문제 1 / 3 양수와 음수 / 4 탐구 / 5 성찰
 */

type SetFn = (patch: Partial<Lesson1State>) => void;
type VerifyFn = (key: keyof Lesson1State) => void;
interface StepProps {
  s: Lesson1State;
  set: SetFn;
  verify: VerifyFn;
}

const tempText = (t: number) => (t < 0 ? `−${-t}` : String(t));

export const Lesson1View: React.FC<LessonViewProps<Lesson1State>> = ({ step, state: s, onStepChange, onUpdate, onGoToNextLesson }) => {
  const set: SetFn = (patch) => onUpdate((prev) => patchLesson1(prev, patch)); // 고친 문항의 ✓는 지움
  const verify: VerifyFn = (key) => onUpdate((prev) => ({ ...prev, [key]: true }));
  const total = getCurriculumLesson(1).stages.length;

  return (
    <div className="space-y-5">
      {step === 0 && <OpenStep s={s} set={set} verify={verify} />}
      {step === 1 && <SignStep s={s} set={set} verify={verify} />}
      {step === 2 && <Problem1Step s={s} set={set} verify={verify} />}
      {step === 3 && <PosNegStep s={s} set={set} verify={verify} />}
      {step === 4 && <ExploreStep s={s} set={set} verify={verify} />}
      {step === 5 && (
        <Section badge="성찰" title="이번 차시 돌아보기" tone="violet" testId="l1-reflection">
          <ReflectionStep lesson={1} state={s} onChange={(patch) => set(patch)} />
        </Section>
      )}
      <StepFooter step={step} total={total} onStepChange={onStepChange} onGoToNextLesson={onGoToNextLesson} />
    </div>
  );
};

const OpenStep: React.FC<StepProps> = ({ s, set, verify }) => (
  <Section badge="생각 열기" title="드디어 내일 놀이공원에 가는데, 날씨는 어떨까?" tone="sky" testId="l1-open">
    <div className="mx-auto max-w-sm rounded-2xl border-4 border-slate-800 bg-sky-50 p-3 shadow-sm">
      <div className="flex items-center gap-1.5 pb-2 text-xs font-bold text-slate-600">
        <CloudSun className="h-4 w-4 text-sky-600" /> 일기 예보
      </div>
      <table className="w-full text-sm">
        <thead className="text-xs text-slate-500">
          <tr>
            <th className="py-1 text-left">날짜</th>
            <th className="py-1">날씨</th>
            <th className="py-1 text-right">최저 / 최고</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-sky-100">
          {WEATHER.map((w) => (
            <tr key={w.day}>
              <td className="py-2 font-bold text-slate-800">{w.day}</td>
              <td className="py-2 text-center text-xl" aria-hidden="true">
                {w.icon}
              </td>
              <td className="py-2 text-right mono font-extrabold">
                <span className="text-sky-700">{tempText(w.low)}</span>
                <span className="text-slate-400"> / </span>
                <span className="text-rose-600">{tempText(w.high)}</span> ℃
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <div className="rounded-xl border border-slate-200 p-3.5 space-y-2.5">
      <p className="text-sm font-extrabold text-slate-900 break-keep">1. 오늘의 기온 −3 / 6 ℃에서 − 기호는 무엇을 뜻할까요?</p>
      <ChoiceGroup
        name="openMinus"
        ariaLabel="− 기호의 뜻"
        value={s.openMinus}
        options={[
          { value: 'subtract', label: '3을 뺀다' },
          { value: 'above', label: '영상 (0 ℃보다 높음)' },
          { value: 'below', label: '영하 (0 ℃보다 낮음)' },
        ]}
        onChange={(v) => set({ openMinus: v })}
      />
    </div>
    <div className="rounded-xl border border-slate-200 p-3.5 space-y-2.5">
      <p className="text-sm font-extrabold text-slate-900 break-keep">2. 모레의 최저 기온 −4 ℃를 말로 바르게 읽은 것은?</p>
      <ChoiceGroup
        name="openRead"
        ariaLabel="−4 ℃ 읽기"
        value={s.openRead}
        options={[
          { value: 'above4', label: '영상 4도' },
          { value: 'sub4', label: '4도 빼기' },
          { value: 'below4', label: '영하 4도' },
        ]}
        onChange={(v) => set({ openRead: v })}
      />
    </div>
    <HintToggle>0 ℃를 기준으로, 0 ℃보다 높은 온도를 영상, 낮은 온도를 영하라고 해요.</HintToggle>
    <CheckBar verified={s.openVerified} onCheck={() => withVerify(checkOpen1(s), () => verify('openVerified'))} />
  </Section>
);

const SignStep: React.FC<StepProps> = ({ s, set, verify }) => (
  <Section badge="개념" title="양의 부호와 음의 부호" tone="emerald" testId="l1-sign">
    <ConceptBox>
      <p>기온을 나타낼 때, 0 ℃를 기준으로 영상은 +, 영하는 −를 붙여서 나타낼 수 있다.</p>
      <div className="flex flex-wrap justify-center gap-x-8 gap-y-1 py-1 font-bold">
        <span>
          영상 6 ℃ → <span className="mono text-rose-600">+6 ℃</span>
        </span>
        <span>
          영하 3 ℃ → <span className="mono text-sky-700">−3 ℃</span>
        </span>
      </div>
      <p>
        영상과 영하, 지상과 지하, 이익과 손해 등과 같이 어떤 기준을 중심으로 서로 반대되는 성질을 갖는 수량을 한쪽에는 +, 다른 쪽에는
        −를 붙여서 구별하여 나타낼 수 있다.
      </p>
      <p>
        이때 '+'를 <strong className="text-rose-700">양의 부호</strong>, '−'를 <strong className="text-rose-700">음의 부호</strong>라고 한다.
      </p>
    </ConceptBox>
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/40 p-3 text-sm break-keep">
        <div className="text-xs font-bold text-teal-700 mb-1">보기</div>
        지상 15 m를 <span className="mono font-bold text-rose-600">+15</span>로 나타낼 때, 지하 15 m는{' '}
        <span className="mono font-bold text-sky-700">−15</span>로 나타낼 수 있다.
      </div>
      <div className="rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/40 p-3 text-sm break-keep">
        <div className="text-xs font-bold text-teal-700 mb-1">보기</div>
        300원 손해를 <span className="mono font-bold text-sky-700">−300</span>으로 나타낼 때, 500원 이익은{' '}
        <span className="mono font-bold text-rose-600">+500</span>으로 나타낼 수 있다.
      </div>
    </div>

    <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
      <p className="text-sm font-extrabold text-slate-900 break-keep">1. + 쪽 낱말과 서로 반대되는 − 쪽 낱말을 골라 짝을 지어 보세요.</p>
      <div className="space-y-2.5">
        {OPPOSITES.map((o) => (
          <div key={o.key} className="flex flex-wrap items-center gap-2">
            <span className="w-20 shrink-0 rounded-lg bg-rose-50 border border-rose-200 px-2 py-1.5 text-center text-sm font-extrabold text-rose-700">
              + {o.plus}
            </span>
            <span className="text-slate-400" aria-hidden="true">
              ↔
            </span>
            <ChoiceGroup
              name={o.key}
              ariaLabel={`${o.plus}와 반대되는 낱말`}
              value={s[o.key] as string}
              options={OPPOSITE_CHOICES.map((c) => ({ value: c, label: `− ${c}` }))}
              onChange={(v) => set({ [o.key]: v } as Partial<Lesson1State>)}
            />
          </div>
        ))}
      </div>
    </div>

    <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
      <p className="text-sm font-extrabold text-slate-900 break-keep">2. 부호가 붙은 수를 바르게 읽은 것을 고르세요.</p>
      <div className="flex flex-wrap items-center gap-3">
        <span className="mono text-xl font-extrabold w-12">+6</span>
        <ChoiceGroup
          name="readP6"
          ariaLabel="+6 읽기"
          value={s.readP6}
          options={[
            { value: 'add6', label: '더하기 6' },
            { value: 'pos6', label: '양의 6' },
          ]}
          onChange={(v) => set({ readP6: v })}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="mono text-xl font-extrabold w-12">−6</span>
        <ChoiceGroup
          name="readM6"
          ariaLabel="−6 읽기"
          value={s.readM6}
          options={[
            { value: 'neg6', label: '음의 6' },
            { value: 'sub6', label: '빼기 6' },
          ]}
          onChange={(v) => set({ readM6: v })}
        />
      </div>
      <Note>+와 −는 지금까지 덧셈과 뺄셈의 기호로 썼지만, 수 앞에 붙어 부호로 쓰일 때는 뜻이 달라요.</Note>
    </div>
    <CheckBar verified={s.signVerified} onCheck={() => withVerify(checkSign1(s), () => verify('signVerified'))} />
  </Section>
);

const Problem1Step: React.FC<StepProps> = ({ s, set, verify }) => (
  <Section badge="문제 1" title="양의 부호 + 또는 음의 부호 −를 사용하여 나타내시오." tone="violet" testId="l1-p1">
    <div className="space-y-3">
      {P1_ITEMS.map((it, i) => (
        <React.Fragment key={it.key}>
          {i === 2 && (
            <div className="pt-1 text-xs font-extrabold text-violet-700">배운 내용 확인하기 1 · 양수와 음수의 개념을 이해했는가?</div>
          )}
          <div className="rounded-xl border border-slate-200 p-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-xs font-extrabold text-slate-500 w-full sm:w-auto">{it.tag}</span>
            <span className="text-sm text-slate-800 break-keep">
              {it.given} <strong>{it.ask}</strong>
            </span>
            <ShortInput id={`l1-${it.key}`} ariaLabel={`${it.tag} ${it.ask}`} width="sm" value={s[it.key]} onChange={(v) => set({ [it.key]: v } as Partial<Lesson1State>)} />
          </div>
        </React.Fragment>
      ))}
    </div>
    <HintToggle>
      먼저 기준이 되는 쪽(+로 나타낸 쪽)을 찾고, 묻는 것이 같은 쪽이면 +, 반대쪽이면 −를 붙여요. 음의 부호는 키보드의 - 키로 써도 돼요.
    </HintToggle>
    <CheckBar verified={s.p1Verified} onCheck={() => withVerify(checkProblem1(s), () => verify('p1Verified'))} />
  </Section>
);

const PosNegStep: React.FC<StepProps> = ({ s, set, verify }) => (
  <>
    <Section badge="개념" title="양수와 음수" tone="emerald" testId="l1-posneg">
      <ConceptBox>
        <p className="leading-loose">
          <MathNum text="+4" />, <MathNum text="+1/5" />, <MathNum text="+0.9" />와 같이 0이 아닌 수에 양의 부호 +를 붙인 수를{' '}
          <strong className="text-rose-700">양수</strong>라 하고,
        </p>
        <p className="leading-loose">
          <MathNum text="−3" />, <MathNum text="−4/7" />, <MathNum text="−2.6" />과 같이 0이 아닌 수에 음의 부호 −를 붙인 수를{' '}
          <strong className="text-rose-700">음수</strong>라고 한다.
        </p>
        <p className="leading-loose">
          양수 <MathNum text="+4" />, <MathNum text="+1/5" />, <MathNum text="+0.9" />는 양의 부호를 생략하여 4, <MathNum text="1/5" />, 0.9와
          같이 나타내기도 한다.
        </p>
        <p className="font-bold">한편, 0은 양수도 아니고 음수도 아니다.</p>
      </ConceptBox>

      <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
        <p className="text-sm font-extrabold text-slate-900">개념 확인 · 빈칸에 알맞은 낱말을 고르세요.</p>
        <p className="text-sm text-slate-800 break-keep">0이 아닌 수에 양의 부호 +를 붙인 수를 (  ①  ), 음의 부호 −를 붙인 수를 (  ②  )(이)라고 한다.</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold w-6">①</span>
          <ChoiceGroup name="blankPos" ariaLabel="빈칸 ①" value={s.blankPos} options={CONCEPT_WORD_OPTIONS.slice(0, 4)} onChange={(v) => set({ blankPos: v })} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold w-6">②</span>
          <ChoiceGroup name="blankNeg" ariaLabel="빈칸 ②" value={s.blankNeg} options={CONCEPT_WORD_OPTIONS.slice(0, 4)} onChange={(v) => set({ blankNeg: v })} />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
        <p className="text-sm font-extrabold text-slate-900 break-keep">문제 2 · 다음 수를 양수와 음수로 분류하시오. (0도 하나 넣었어요!)</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {P2_ITEMS.map((it) => (
            <div key={it.key} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2">
              <MathNum text={it.text} className="w-14 text-lg font-extrabold text-slate-900" />
              <ChoiceGroup name={it.key} ariaLabel={`${it.text} 분류`} value={s[it.key]} options={SIGN3_OPTIONS} onChange={(v) => set({ [it.key]: v } as Partial<Lesson1State>)} />
            </div>
          ))}
        </div>
      </div>
      <HintToggle>부호가 없는 3.8은 + 부호를 생략한 수예요. 0은 기준이 되는 수예요.</HintToggle>
      <CheckBar verified={s.p2Verified} onCheck={() => withVerify(checkProblem2(s), () => verify('p2Verified'))} />
    </Section>

    <Section badge="읽기 자료" title="0의 여러 가지 뜻" tone="sky" testId="l1-zero">
      <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 text-sm leading-relaxed text-slate-800 space-y-2 break-keep">
        <p>수학의 역사에서 0은 크게 세 가지 뜻으로 쓰였어요.</p>
        <ul className="list-disc pl-5 space-y-0.5">
          <li>자릿값이 비어 있음을 알려 주는 <strong>빈자리</strong> (예: 202의 가운데 자리)</li>
          <li>아무것도 없는 상태인 <strong>없음</strong></li>
          <li>양수와 음수를 나누는 <strong>기준</strong></li>
        </ul>
        <p>
          옛날 바빌로니아에서는 빈자리를 갈고리 모양 기호로, 고대 그리스의 천문학자들은 '없음'을 O 모양으로 나타냈다고 해요. 6세기 인도에서는
          빈자리에 점을 찍어 202를 2·2처럼 썼고, 9세기 무렵부터 지금처럼 동그란 0을 쓰게 되었대요.
        </p>
        <p className="text-xs text-slate-500">(참고: Tom Jackson, 『수 이야기』)</p>
      </div>
      <div className="rounded-xl border border-slate-200 p-3.5 space-y-2.5">
        <p className="text-sm font-extrabold text-slate-900 break-keep">이번 차시에서 "0은 양수도 아니고 음수도 아니다"라고 할 때의 0은 어떤 뜻일까요?</p>
        <ChoiceGroup
          name="zeroMeaning"
          ariaLabel="0의 뜻"
          value={s.zeroMeaning}
          options={[
            { value: 'blank', label: '자릿값의 빈자리' },
            { value: 'nothing', label: '아무것도 없음' },
            { value: 'standard', label: '양수와 음수를 나누는 기준' },
          ]}
          onChange={(v) => set({ zeroMeaning: v })}
        />
      </div>
      <CheckBar verified={s.zeroVerified} onCheck={() => withVerify(checkZero1(s), () => verify('zeroVerified'))} />
    </Section>
  </>
);

const ExploreStep: React.FC<StepProps> = ({ s, set, verify }) => (
  <Section badge="탐구 · 문제 3" title="우리 주변에서 양수와 음수가 사용된 예를 찾아보자" tone="amber" testId="l1-explore">
    <p className="text-sm text-slate-800 break-keep">
      다음은 혜림이의 휴대 전화 요금 청구 내역이에요. 이용 금액은 양수로, 할인 금액은 음수로 나타냈어요.{' '}
      <strong>음수로 나타낸 금액을 모두 눌러 보세요.</strong>
    </p>
    <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-slate-300 bg-white shadow-xs">
      <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">
        <Receipt className="h-4 w-4" /> 휴대 전화 요금 청구서
      </div>
      <ul className="divide-y divide-slate-100" role="group" aria-label="음수로 나타낸 금액 고르기">
        {BILL_ROWS.map((r) => {
          const on = (s.billNeg ?? []).includes(r.id);
          return (
            <li key={r.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => set({ billNeg: toggleItem(s.billNeg, r.id, BILL_IDS) })}
                className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm transition-colors ${
                  on ? 'bg-violet-600 text-white' : r.part === '합계' ? 'bg-slate-50 hover:bg-slate-100' : 'hover:bg-violet-50'
                }`}
              >
                <span className={`text-xs w-16 shrink-0 ${on ? 'text-violet-100' : 'text-slate-500'}`}>{r.part}</span>
                <span className="flex-1 font-bold">{r.name}</span>
                <span className="mono font-extrabold">{r.amount}원</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
    <TextAnswer
      id="l1-myExample"
      label="우리 주변에서 양수와 음수가 사용되는 예를 하나 찾아, 무엇을 기준(0)으로 무엇을 +, −로 나타내는지 써 보세요."
      value={s.myExample}
      min={L1_MIN_EXAMPLE}
      onChange={(v) => set({ myExample: v })}
    />
    <HintToggle>
      운동 경기의 득점과 실점, 엘리베이터의 지상층과 지하층, 통장의 입금과 출금, 해발과 해저처럼 서로 반대되는 것을 떠올려 보세요.
    </HintToggle>
    <CheckBar verified={s.exploreVerified} onCheck={() => withVerify(checkExplore1(s), () => verify('exploreVerified'))} />
    {s.exploreVerified && (
      <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-700 break-keep">
        <Sparkles className="h-4 w-4" /> 다음 차시에는 양수, 0, 음수를 묶어 정수와 유리수로 분류해 봐요.
      </p>
    )}
  </Section>
);
