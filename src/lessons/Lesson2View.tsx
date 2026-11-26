import React from 'react';
import { Flag, RotateCcw, Sparkles } from 'lucide-react';
import type { LessonViewProps } from './index';
import { ReflectionStep } from './ReflectionStep';
import { CheckBar, ChoiceGroup, ConceptBox, HintToggle, Note, Section, SignedCards, StepFooter, TextAnswer, toggleItem, withVerify } from './ui';
import { Frac, MathNum, MathSentence } from './MathNum';
import { CONCEPT_WORD_OPTIONS } from './lesson1Logic';
import {
  INT3_OPTIONS,
  L2_MIN_REASON,
  MAZE,
  P4_ITEMS,
  RIDE_LABEL,
  RV2_ITEMS,
  RV2_NUMBERS,
  RV3_IDS,
  RV3_ITEMS,
  T5_CELL_IDS,
  T5_NUMBERS,
  T5_ROWS,
  checkInteger2,
  checkMaze2,
  checkProblem5,
  checkRational2,
  checkReview2,
  checkReview3,
  checkReviewBlank2,
  patchLesson2,
  walkMaze,
  type Lesson2State,
  type MazeNodeId,
} from './lesson2Logic';
import { getCurriculumLesson } from './curriculum';

/**
 * 2차시 「정수와 유리수란 무엇일까?」 (교과서 중단원 1. 정수와 유리수 ②)
 * 0 정수 / 1 유리수 / 2 문제 5 / 3 배운 내용 확인하기 / 4 도전 · 진운이의 놀이기구 / 5 성찰
 */

type SetFn = (patch: Partial<Lesson2State>) => void;
type VerifyFn = (key: keyof Lesson2State) => void;
interface StepProps {
  s: Lesson2State;
  set: SetFn;
  verify: VerifyFn;
}

const T5_ORDER = [...T5_NUMBERS];
const RV2_ORDER = [...RV2_NUMBERS];

export const Lesson2View: React.FC<LessonViewProps<Lesson2State>> = ({ step, state: s, onStepChange, onUpdate, onGoToNextLesson }) => {
  const set: SetFn = (patch) => onUpdate((prev) => patchLesson2(prev, patch));
  const verify: VerifyFn = (key) => onUpdate((prev) => ({ ...prev, [key]: true }));
  const total = getCurriculumLesson(2).stages.length;

  return (
    <div className="space-y-5">
      {step === 0 && <IntegerStep s={s} set={set} verify={verify} />}
      {step === 1 && <RationalStep s={s} set={set} verify={verify} />}
      {step === 2 && <Problem5Step s={s} set={set} verify={verify} />}
      {step === 3 && <ReviewStep s={s} set={set} verify={verify} />}
      {step === 4 && <MazeStep s={s} set={set} verify={verify} />}
      {step === 5 && (
        <Section badge="성찰" title="이번 차시 돌아보기" tone="violet" testId="l2-reflection">
          <ReflectionStep lesson={2} state={s} onChange={(patch) => set(patch)} />
        </Section>
      )}
      <StepFooter step={step} total={total} onStepChange={onStepChange} onGoToNextLesson={onGoToNextLesson} />
    </div>
  );
};

const IntegerStep: React.FC<StepProps> = ({ s, set, verify }) => (
  <Section badge="개념" title="정수" tone="emerald" testId="l2-integer">
    <ConceptBox>
      <p>
        자연수에 +1, +2, +3, …과 같이 양의 부호 +를 붙인 수를 <strong className="text-rose-700">양의 정수</strong>라 하고, −1, −2, −3,
        …과 같이 음의 부호 −를 붙인 수를 <strong className="text-rose-700">음의 정수</strong>라고 한다. 이때 양의 정수, 0, 음의 정수를
        통틀어 <strong className="text-rose-700">정수</strong>라고 한다.
      </p>
      <p>양의 정수는 + 부호를 생략하여 나타내기도 하므로 양의 정수는 자연수와 같다.</p>
      <div className="mx-auto w-fit rounded-lg bg-white/70 px-4 py-2 mono text-sm">
        <div className="flex items-center gap-3">
          <span className="font-bold">정수</span>
          <span className="text-3xl font-light text-slate-400" aria-hidden="true">
            {'{'}
          </span>
          <div className="space-y-0.5">
            <div>양의 정수(자연수): +1, +2, +3, …</div>
            <div>0</div>
            <div>음의 정수: −1, −2, −3, …</div>
          </div>
        </div>
      </div>
    </ConceptBox>

    <div className="rounded-xl border-2 border-rose-200 bg-rose-50/40 p-3.5 space-y-2.5">
      <p className="text-xs font-extrabold text-rose-700">오개념 점검</p>
      <p className="text-sm font-bold text-slate-900 break-keep">양의 정수 +1, +2, +3, …과 자연수 1, 2, 3, …은 어떤 관계일까요?</p>
      <ChoiceGroup
        name="misNat"
        ariaLabel="양의 정수와 자연수"
        value={s.misNat}
        options={[
          { value: 'diff', label: '서로 다른 수이다' },
          { value: 'same', label: '서로 같은 수이다' },
        ]}
        onChange={(v) => set({ misNat: v })}
      />
    </div>

    <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
      <p className="text-sm font-extrabold text-slate-900 break-keep">문제 4 · 다음에서 양의 정수와 음의 정수를 각각 찾으시오.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {P4_ITEMS.map((it) => (
          <div key={it.key} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2">
            <MathNum text={it.text} className="w-12 text-lg font-extrabold" />
            <ChoiceGroup name={it.key} ariaLabel={`${it.text} 분류`} value={s[it.key]} options={INT3_OPTIONS} onChange={(v) => set({ [it.key]: v } as Partial<Lesson2State>)} />
          </div>
        ))}
      </div>
    </div>
    <HintToggle>20은 + 부호를 생략한 양의 정수예요. 0은 정수이지만 양의 정수도 음의 정수도 아니에요.</HintToggle>
    <CheckBar verified={s.intVerified} onCheck={() => withVerify(checkInteger2(s), () => verify('intVerified'))} />
  </Section>
);

/** □ 입력 칸 (분수 안에 넣는 작은 칸) */
const Blank: React.FC<{ id: string; value: string | undefined; onChange: (v: string) => void; label: string }> = ({ id, value, onChange, label }) => (
  <input
    id={id}
    aria-label={label}
    inputMode="numeric"
    autoComplete="off"
    value={value ?? ''}
    onChange={(e) => onChange(e.target.value.slice(0, 6))}
    className="w-11 rounded-md border border-slate-300 bg-white px-1 py-0.5 text-center text-base font-bold mono focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
  />
);

const RationalStep: React.FC<StepProps> = ({ s, set, verify }) => (
  <Section badge="개념" title="유리수" tone="emerald" testId="l2-rational">
    <ConceptBox>
      <p className="leading-loose">
        분자와 분모가 자연수인 분수에 <MathNum text="+3/4" />이나 <MathNum text="+6/5" />과 같이 양의 부호 +를 붙인 수를{' '}
        <strong className="text-rose-700">양의 유리수</strong>라 하고, <MathNum text="−1/5" />이나 <MathNum text="−2/3" />와 같이 음의 부호
        −를 붙인 수를 <strong className="text-rose-700">음의 유리수</strong>라고 한다.
      </p>
      <p>
        이때 양의 유리수, 0, 음의 유리수를 통틀어 <strong className="text-rose-700">유리수</strong>라고 한다.
      </p>
      <Note>양의 유리수도 양의 정수와 마찬가지로 + 부호를 생략하여 나타내기도 해요. 앞으로 '수'라고 하면 유리수를 말해요.</Note>
    </ConceptBox>

    <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
      <p className="text-sm font-extrabold text-slate-900 break-keep">1. 정수를 분수 꼴로 나타내 보세요. □ 안에 알맞은 수는?</p>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-lg font-bold mono">
        <span className="inline-flex items-center gap-1">
          +1 = +<Frac n={<Blank id="l2-fr1" label="+1 = +□/2의 □" value={s.fr1} onChange={(v) => set({ fr1: v })} />} d="2" />
        </span>
        <span className="inline-flex items-center gap-1">
          0 = <Frac n={<Blank id="l2-fr0" label="0 = □/5의 □" value={s.fr0} onChange={(v) => set({ fr0: v })} />} d="5" />
        </span>
        <span className="inline-flex items-center gap-1">
          −3 = −<Frac n="3" d={<Blank id="l2-frM3" label="−3 = −3/□의 □" value={s.frM3} onChange={(v) => set({ frM3: v })} />} />
        </span>
      </div>
      <p className="text-sm text-slate-700 break-keep">→ 이처럼 정수는 모두 분수로 나타낼 수 있으므로, <strong>정수는 모두 유리수</strong>이다.</p>
    </div>

    <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
      <p className="text-sm font-extrabold text-slate-900 break-keep">2. 소수를 분수로 나타내 보세요.</p>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-lg font-bold mono">
        <span className="inline-flex items-center gap-1">
          −0.1 = −<Frac n="1" d={<Blank id="l2-dec01" label="−0.1 = −1/□의 □" value={s.dec01} onChange={(v) => set({ dec01: v })} />} />
        </span>
        <span className="inline-flex items-center gap-1">
          1.7 = <Frac n={<Blank id="l2-dec17" label="1.7 = □/10의 □" value={s.dec17} onChange={(v) => set({ dec17: v })} />} d="10" />
        </span>
      </div>
      <p className="text-sm text-slate-700 break-keep">→ 그래서 −0.1과 1.7도 유리수이다.</p>
    </div>

    <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
      <p className="text-sm font-extrabold text-slate-900 break-keep">3. 유리수를 바르게 분류한 것은 어느 것일까요?</p>
      <ChoiceGroup
        name="classifyWay"
        ariaLabel="유리수의 분류"
        value={s.classifyWay}
        options={[
          { value: 'intFrac', label: '유리수 = 정수 + 분수' },
          { value: 'intNonInt', label: '유리수 = 정수 + 정수가 아닌 유리수' },
        ]}
        onChange={(v) => set({ classifyWay: v })}
      />
      {s.ratVerified && (
        <div className="mx-auto w-fit rounded-lg bg-teal-50 border border-teal-200 px-4 py-3 text-sm">
          <div className="flex items-center gap-3">
            <span className="font-bold">유리수</span>
            <span className="text-5xl font-light text-slate-400" aria-hidden="true">
              {'{'}
            </span>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold">정수</span>
                <span className="text-3xl font-light text-slate-400" aria-hidden="true">
                  {'{'}
                </span>
                <div className="mono">
                  <div>양의 정수(자연수): +1, +2, +3, …</div>
                  <div>0</div>
                  <div>음의 정수: −1, −2, −3, …</div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1 mono">
                정수가 아닌 유리수: <MathNum text="−1/2" />, −0.1, <MathNum text="+3/5" />, 1.7, …
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    <HintToggle>
      +2/2 = +1처럼 정수도 분수 꼴로 쓸 수 있어요. 그래서 '정수'와 '분수'는 서로 겹치므로, 유리수를 나눌 때는 겹치지 않게 나눠야 해요.
    </HintToggle>
    <CheckBar verified={s.ratVerified} onCheck={() => withVerify(checkRational2(s), () => verify('ratVerified'))} />
  </Section>
);

const Problem5Step: React.FC<StepProps> = ({ s, set, verify }) => {
  const cells = new Set(s.t5 ?? []);
  return (
    <Section badge="문제 5" title="주어진 수가 해당되는 곳에 모두 ○표를 하고, 다음에 답하시오." tone="violet" testId="l2-p5">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-200 px-2 py-2 w-20" />
              {T5_NUMBERS.map((n) => (
                <th key={n} className="border border-slate-200 px-2 py-2 text-base">
                  <MathNum text={n} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {T5_ROWS.map((r) => (
              <tr key={r.row}>
                <th className="border border-slate-200 bg-slate-50 px-2 py-2 font-bold">{r.label}</th>
                {T5_NUMBERS.map((n, i) => {
                  const id = `${r.row}${i}`;
                  const on = cells.has(id);
                  return (
                    <td key={id} className="border border-slate-200 p-1 text-center">
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-label={`${n}은(는) ${r.label}`}
                        onClick={() => set({ t5: toggleItem(s.t5, id, T5_CELL_IDS) })}
                        className={`h-10 w-full rounded-lg text-xl font-extrabold transition-colors ${on ? 'bg-sky-50 text-sky-600' : 'text-transparent hover:bg-slate-50'}`}
                      >
                        ○
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">칸을 누르면 ○표가 생기고, 다시 누르면 지워져요.</p>

      <div className="rounded-xl border border-slate-200 p-3.5 space-y-2.5">
        <p className="text-sm font-extrabold text-slate-900">(1) 자연수가 아닌 정수를 모두 고르시오.</p>
        <SignedCards items={T5_ORDER} picked={s.p5a} onToggle={(x) => set({ p5a: toggleItem(s.p5a, x, T5_ORDER) })} ariaLabel="자연수가 아닌 정수" render={(x) => <MathNum text={x} />} />
      </div>
      <div className="rounded-xl border border-slate-200 p-3.5 space-y-2.5">
        <p className="text-sm font-extrabold text-slate-900">(2) 정수가 아닌 유리수를 모두 고르시오.</p>
        <SignedCards items={T5_ORDER} picked={s.p5b} onToggle={(x) => set({ p5b: toggleItem(s.p5b, x, T5_ORDER) })} ariaLabel="정수가 아닌 유리수" render={(x) => <MathNum text={x} />} />
      </div>
      <HintToggle>자연수 ⊂ 정수 ⊂ 유리수예요. 자연수이면 정수이고, 정수이면 유리수예요.</HintToggle>
      <CheckBar verified={s.p5Verified} onCheck={() => withVerify(checkProblem5(s), () => verify('p5Verified'))} />
    </Section>
  );
};

const ReviewStep: React.FC<StepProps> = ({ s, set, verify }) => (
  <>
    <Section badge="배운 내용 확인하기" title="밑줄 친 부분에 알맞은 것을 써넣으시오." tone="violet" testId="l2-rv-blank">
      {(
        [
          ['blankInt', '❷ 양의 정수, 0, 음의 정수를 통틀어 (    )(이)라고 한다.'],
          ['blankRat', '❸ 양의 유리수, 0, 음의 유리수를 통틀어 (    )(이)라고 한다.'],
        ] as const
      ).map(([key, sentence]) => (
        <div key={key} className="space-y-1.5">
          <p className="text-sm text-slate-800 break-keep">{sentence}</p>
          <ChoiceGroup name={key} ariaLabel={sentence} value={s[key]} options={CONCEPT_WORD_OPTIONS.slice(0, 4)} onChange={(v) => set({ [key]: v } as Partial<Lesson2State>)} />
        </div>
      ))}
      <CheckBar verified={s.rvBlankVerified} onCheck={() => withVerify(checkReviewBlank2(s), () => verify('rvBlankVerified'))} />
    </Section>

    <Section badge="확인 2" title="다음 수를 보고, 해당하는 것을 모두 찾으시오." tone="violet" testId="l2-rv2">
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-lg font-bold">
        {RV2_NUMBERS.map((n) => (
          <MathNum key={n} text={n} />
        ))}
      </div>
      {RV2_ITEMS.map((it) => (
        <div key={it.key} className="space-y-2">
          <p className="text-sm font-extrabold text-slate-900">
            {it.tag} {it.ask}
          </p>
          <SignedCards items={RV2_ORDER} picked={s[it.key]} onToggle={(x) => set({ [it.key]: toggleItem(s[it.key], x, RV2_ORDER) } as Partial<Lesson2State>)} ariaLabel={it.ask} render={(x) => <MathNum text={x} />} />
        </div>
      ))}
      <HintToggle>+8/4를 약분하면 +2예요. 음의 정수도 음의 유리수에 들어가요.</HintToggle>
      <CheckBar verified={s.rv2Verified} onCheck={() => withVerify(checkReview2(s), () => verify('rv2Verified'))} />
    </Section>

    <Section badge="확인 3" title="다음 보기에서 옳은 것을 모두 찾으시오." tone="violet" testId="l2-rv3">
      <div role="group" aria-label="보기에서 옳은 것 고르기" className="space-y-2">
        {RV3_ITEMS.map((it) => {
          const on = (s.rv3 ?? []).includes(it.id);
          return (
            <button
              key={it.id}
              type="button"
              aria-pressed={on}
              onClick={() => set({ rv3: toggleItem(s.rv3, it.id, RV3_IDS) })}
              className={`flex w-full items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition-colors ${
                on ? 'border-violet-600 bg-violet-50 text-violet-900' : 'border-slate-200 bg-white text-slate-800 hover:border-violet-300'
              }`}
            >
              <span className={`h-6 w-6 shrink-0 rounded-full text-center leading-6 ${on ? 'bg-violet-600 text-white' : 'bg-slate-100'}`}>{it.id}</span>
              {it.text}
            </button>
          );
        })}
      </div>
      <CheckBar verified={s.rv3Verified} onCheck={() => withVerify(checkReview3(s), () => verify('rv3Verified'))} />
    </Section>
  </>
);

/** 미로 작은 지도: 3×3 갈림길 + 아래 놀이기구 3개 */
const MAZE_GRID: MazeNodeId[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

const MazeStep: React.FC<StepProps> = ({ s, set, verify }) => {
  const path = s.mazePath ?? '';
  const w = walkMaze(path);
  const current = w.arrived ? null : MAZE[w.at as MazeNodeId];
  const go = (ch: 'O' | 'X') => set({ mazePath: path + ch });

  return (
    <Section badge="도전 · 상" title="진운이가 타게 될 놀이기구는?" tone="rose" testId="l2-maze">
      <p className="text-sm text-slate-800 break-keep">
        진운이가 갈림길에 적힌 문장이 <strong>옳으면 O</strong> 방향, <strong>옳지 않으면 X</strong> 방향으로 이동할 때, 도착한 곳에서
        놀이기구를 타려고 한다. 진운이와 함께 출발해 보자!
      </p>

      <div className="grid grid-cols-3 gap-1.5 max-w-xs mx-auto" aria-label="미로 지도">
        {MAZE_GRID.map((id) => {
          const isNow = current?.id === id;
          const passed = w.visited.includes(id);
          return (
            <div
              key={id}
              className={`h-10 rounded-lg border text-center text-sm font-extrabold leading-10 ${
                isNow ? 'border-violet-600 bg-violet-600 text-white' : passed ? 'border-violet-300 bg-violet-50 text-violet-700' : 'border-slate-200 bg-white text-slate-400'
              }`}
            >
              {id === 'A' ? '출발 A' : id}
            </div>
          );
        })}
        {(['viking', 'roller', 'merry'] as const).map((r) => (
          <div
            key={r}
            className={`h-10 rounded-lg border text-center text-xs font-extrabold leading-10 ${
              w.arrived === r ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-dashed border-slate-300 text-slate-500'
            }`}
          >
            {RIDE_LABEL[r]}
          </div>
        ))}
      </div>

      {w.visited.length > 0 && (
        <ol className="space-y-1.5 text-sm">
          {w.visited.map((id, i) => (
            <li key={`${id}${i}`} className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-1.5">
              <span className="mono font-extrabold text-violet-700 w-5">{id}</span>
              <span className="flex-1 break-keep">
                <MathSentence text={MAZE[id].text} />
              </span>
              <span className={`shrink-0 rounded-md px-2 text-xs font-extrabold leading-6 ${path[i] === 'O' ? 'bg-sky-100 text-sky-700' : 'bg-rose-100 text-rose-700'}`}>
                {path[i] === 'O' ? 'O 옳다' : 'X 옳지 않다'}
              </span>
            </li>
          ))}
        </ol>
      )}

      {current ? (
        <div className="rounded-2xl border-2 border-violet-300 bg-violet-50/60 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-violet-700">
            <Flag className="h-4 w-4" /> 갈림길 {current.id}
          </div>
          <p className="text-base sm:text-lg font-extrabold text-slate-900 break-keep leading-relaxed">
            <MathSentence text={current.text} />
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => go('O')} className="min-h-[44px] rounded-xl bg-sky-600 px-5 text-sm font-extrabold text-white hover:bg-sky-700">
              O 옳다
            </button>
            <button type="button" onClick={() => go('X')} className="min-h-[44px] rounded-xl bg-rose-600 px-5 text-sm font-extrabold text-white hover:bg-rose-700">
              X 옳지 않다
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/60 p-4 space-y-3">
          <p className="flex items-center gap-1.5 text-sm font-extrabold text-emerald-800">
            <Sparkles className="h-4 w-4" /> 도착! 진운이가 타게 될 놀이기구를 골라 보세요.
          </p>
          <ChoiceGroup
            name="mazeRide"
            ariaLabel="도착한 놀이기구"
            value={s.mazeRide}
            options={(['viking', 'roller', 'merry'] as const).map((r) => ({ value: r, label: RIDE_LABEL[r] }))}
            onChange={(v) => set({ mazeRide: v })}
          />
        </div>
      )}
      {path.length > 0 && (
        <button
          type="button"
          onClick={() => set({ mazePath: '', mazeRide: '' })}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" /> 처음부터 다시
        </button>
      )}

      <TextAnswer
        id="l2-mazeReason"
        label="지나온 갈림길 중 옳지 않은 문장 하나를 골라, 왜 옳지 않은지 써 보세요."
        value={s.mazeReason}
        min={L2_MIN_REASON}
        onChange={(v) => set({ mazeReason: v })}
      />
      <HintToggle>분수 꼴의 수는 약분해 보세요. −27/3 = −9처럼 정수가 되는 수도 있어요. 0이 어디에 속하는지도 꼭 따져 보세요.</HintToggle>
      <CheckBar verified={s.mazeVerified} onCheck={() => withVerify(checkMaze2(s), () => verify('mazeVerified'))} />
    </Section>
  );
};
