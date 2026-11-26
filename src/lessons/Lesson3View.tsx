import React from 'react';
import { CalendarRange, Flag, Sparkles } from 'lucide-react';
import type { LessonViewProps } from './index';
import { ReflectionStep } from './ReflectionStep';
import { CheckBar, ChoiceGroup, ConceptBox, HintToggle, Note, Section, ShortInput, SignedCards, StepFooter, TextAnswer, toggleItem, withVerify } from './ui';
import { MathNum } from './MathNum';
import { NumberLine, type NumberLinePoint } from './NumberLine';
import { CONCEPT_WORD_OPTIONS } from './lesson1Logic';
import { display, encode, parseSigned, toNumber } from './rational';
import {
  EVENTS,
  GOLF_TERMS,
  L3_MIN_NOTE,
  LINE_PLACE_ITEMS,
  P6_ITEMS,
  P7_POINTS,
  P7_SUBDIVISIONS,
  RV4_POINTS,
  RV4_SUBDIVISIONS,
  RV5_INT_CHOICES,
  RV5_ITEMS,
  checkGolf3,
  checkLine3,
  checkProblem6,
  checkProblem7,
  checkReview4,
  checkReview5,
  checkReviewBlank3,
  checkTimeline3,
  patchLesson3,
  placed,
  type Lesson3State,
  type PlaceItem,
  type ReadPoint,
} from './lesson3Logic';
import { getCurriculumLesson } from './curriculum';

/**
 * 3차시 「수를 수직선 위에 어떻게 나타낼까?」 (교과서 중단원 1. 정수와 유리수 ③)
 * 0 수직선 만들기 / 1 문제 6 / 2 문제 7 / 3 골프 점수(중) / 4 배운 내용 확인하기 / 5 창의적 탐구 & 활동 · 연대표 / 6 성찰
 */

type SetFn = (patch: Partial<Lesson3State>) => void;
type VerifyFn = (key: keyof Lesson3State) => void;
interface StepProps {
  s: Lesson3State;
  set: SetFn;
  verify: VerifyFn;
}

const RV5_ORDER = [...RV5_INT_CHOICES];

export const Lesson3View: React.FC<LessonViewProps<Lesson3State>> = ({ step, state: s, onStepChange, onUpdate, onGoToNextLesson }) => {
  const set: SetFn = (patch) => onUpdate((prev) => patchLesson3(prev, patch));
  const verify: VerifyFn = (key) => onUpdate((prev) => ({ ...prev, [key]: true }));
  const total = getCurriculumLesson(3).stages.length;

  return (
    <div className="space-y-5">
      {step === 0 && <LineStep s={s} set={set} verify={verify} />}
      {step === 1 && <Problem6Step s={s} set={set} verify={verify} />}
      {step === 2 && <Problem7Step s={s} set={set} verify={verify} />}
      {step === 3 && <GolfStep s={s} set={set} verify={verify} />}
      {step === 4 && <ReviewStep s={s} set={set} verify={verify} />}
      {step === 5 && <TimelineStep s={s} set={set} verify={verify} />}
      {step === 6 && (
        <Section badge="성찰" title="이번 차시 돌아보기" tone="violet" testId="l3-reflection">
          <ReflectionStep lesson={3} state={s} onChange={(patch) => set(patch)} />
        </Section>
      )}
      <StepFooter step={step} total={total} onStepChange={onStepChange} onGoToNextLesson={onGoToNextLesson} />
    </div>
  );
};

/** 수직선 위에 수 하나 찍기 */
const Placer: React.FC<{ item: PlaceItem; s: Lesson3State; set: SetFn }> = ({ item, s, set }) => {
  const value = placed(s[item.key]);
  return (
    <div className="rounded-xl border border-slate-200 p-3 space-y-1.5">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-extrabold text-slate-500">{item.tag}</span>
        <MathNum text={item.text} className="text-lg font-extrabold text-violet-700" />
        <span className="text-slate-600">을(를) 수직선 위에 찍어 보세요.</span>
        <span className={`ml-auto rounded-md px-2 py-0.5 text-xs font-bold ${value ? 'bg-violet-50 text-violet-700' : 'bg-slate-100 text-slate-500'}`}>
          {value ? <>찍은 곳: <MathNum text={display(value)} /></> : '아직 안 찍음'}
        </span>
      </div>
      <NumberLine
        min={item.min}
        max={item.max}
        ariaLabel={`${item.text}을(를) 찍을 수직선 (← → 키로도 움직일 수 있음)`}
        pick={{ snapDen: item.snapDen, value, onPick: (r) => set({ [item.key]: encode(r) } as Partial<Lesson3State>) }}
        testId={`l3-place-${item.key}`}
      />
    </div>
  );
};

/** 점이 나타내는 수 읽기 (수직선 + 입력 칸) */
const Reader: React.FC<{
  points: ReadPoint[];
  min: number;
  max: number;
  subdivisions: { from: number; parts: number }[];
  s: Lesson3State;
  set: SetFn;
  idPrefix: string;
}> = ({ points, min, max, subdivisions, s, set, idPrefix }) => (
  <>
    <NumberLine
      min={min}
      max={max}
      subdivisions={subdivisions}
      points={points.map((p) => ({ value: toNumber(p.answer), label: p.label, tone: 'violet' }))}
      ariaLabel={`점 ${points.map((p) => p.label).join(', ')}이 찍힌 수직선`}
    />
    <div className="flex flex-wrap gap-3">
      {points.map((p) => (
        <ShortInput key={p.key} id={`${idPrefix}-${p.key}`} label={`점 ${p.label}`} width="xs" value={s[p.key]} onChange={(v) => set({ [p.key]: v } as Partial<Lesson3State>)} />
      ))}
    </div>
  </>
);

const LineStep: React.FC<StepProps> = ({ s, set, verify }) => (
  <Section badge="개념" title="수를 직선 위에 나타내 보자" tone="emerald" testId="l3-line">
    <ConceptBox>
      <ol className="list-decimal pl-5 space-y-1">
        <li>직선 위에 0을 나타내는 점을 정하고, 이를 원점이라고 한다.</li>
        <li>원점을 기준으로 좌우에 일정한 간격으로 점을 찍는다.</li>
        <li>원점의 오른쪽 점에 양의 정수, 왼쪽 점에 음의 정수를 차례대로 대응시켜 나타낸다.</li>
      </ol>
      <NumberLine min={-5} max={5} points={[{ value: 0, label: '원점', tone: 'amber' }]} ariaLabel="원점이 표시된 수직선" />
      <p>
        이와 같은 방법으로 직선 위에 원점을 정한 후 원점의 오른쪽에 양수, 왼쪽에 음수를 나타낸 것을{' '}
        <strong className="text-rose-700">수직선</strong>이라고 한다.
      </p>
    </ConceptBox>

    <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
      <p className="text-sm font-extrabold text-slate-900">1. 빈칸에 알맞은 것을 고르세요.</p>
      <p className="text-sm text-slate-800 break-keep">직선 위에서 0을 나타내는 점을 (    )(이)라고 한다.</p>
      <ChoiceGroup name="blankOrigin" ariaLabel="0을 나타내는 점" value={s.blankOrigin} options={CONCEPT_WORD_OPTIONS.slice(2)} onChange={(v) => set({ blankOrigin: v })} />
      <p className="text-sm text-slate-800 break-keep">원점의 오른쪽에는 (    )을(를) 나타낸다.</p>
      <ChoiceGroup
        name="rightSide"
        ariaLabel="원점의 오른쪽"
        value={s.rightSide}
        options={[
          { value: 'pos', label: '양의 정수' },
          { value: 'neg', label: '음의 정수' },
        ]}
        onChange={(v) => set({ rightSide: v })}
      />
    </div>

    <div className="space-y-2">
      <p className="text-sm font-extrabold text-slate-900">2. 수직선을 눌러 두 정수를 나타내 보세요.</p>
      {LINE_PLACE_ITEMS.map((it) => (
        <Placer key={it.key} item={it} s={s} set={set} />
      ))}
    </div>

    <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
      <p className="text-sm font-extrabold text-slate-900 break-keep">3. 정수와 마찬가지로 유리수도 수직선 위에 나타낼 수 있어요.</p>
      <NumberLine
        min={-5}
        max={5}
        subdivisions={[
          { from: -1, parts: 3 },
          { from: 4, parts: 2 },
        ]}
        points={[
          { value: -3, label: '', tone: 'slate' },
          { value: -2 / 3, label: '−2/3', tone: 'sky' },
          { value: 1, label: '', tone: 'slate' },
          { value: 4.5, label: '+4.5', tone: 'rose' },
        ]}
        ariaLabel="−3, −2/3, +1, +4.5를 나타낸 수직선"
      />
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <MathNum text="−2/3" className="font-extrabold" />
        <span>을 나타내려면 −1과 0 사이를</span>
        <ChoiceGroup
          name="partsM2_3"
          ariaLabel="−2/3를 나타낼 때 등분 수"
          value={s.partsM2_3}
          options={[
            { value: '2', label: '이등분' },
            { value: '3', label: '삼등분' },
            { value: '4', label: '사등분' },
          ]}
          onChange={(v) => set({ partsM2_3: v })}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="mono font-extrabold">+4.5</span>
        <span>를 나타내려면 +4와 +5 사이를</span>
        <ChoiceGroup
          name="partsP4_5"
          ariaLabel="+4.5를 나타낼 때 등분 수"
          value={s.partsP4_5}
          options={[
            { value: '2', label: '이등분' },
            { value: '3', label: '삼등분' },
            { value: '4', label: '사등분' },
          ]}
          onChange={(v) => set({ partsP4_5: v })}
        />
      </div>
      <Note>보통 눈금 한 칸의 간격은 1로 하고, 큰 수를 나타낼 때는 10이나 100으로 하기도 해요. 이때에도 눈금의 간격은 모두 같게 해요.</Note>
    </div>
    <HintToggle>−2/3은 분모가 3이므로 −1과 0 사이를 3칸으로 나누고, 0에서 왼쪽으로 2칸 간 곳이에요. 4.5 = 4와 1/2이에요.</HintToggle>
    <CheckBar verified={s.lineVerified} onCheck={() => withVerify(checkLine3(s), () => verify('lineVerified'))} />
  </Section>
);

const Problem6Step: React.FC<StepProps> = ({ s, set, verify }) => (
  <Section badge="문제 6" title="다음 수를 수직선 위에 나타내시오." tone="violet" testId="l3-p6">
    <p className="text-xs text-slate-500 break-keep">수직선을 누르면 가장 가까운 눈금에 점이 찍혀요. 다시 누르면 옮겨지고, 키보드의 ← → 키로도 움직일 수 있어요.</p>
    <div className="space-y-2">
      {P6_ITEMS.map((it) => (
        <Placer key={it.key} item={it} s={s} set={set} />
      ))}
    </div>
    <HintToggle>
      −5/2 = −2.5 → −3과 −2 사이의 가운데 / +0.25 = 1/4 → 0과 +1 사이를 사등분 / 14/3 = 4와 2/3 → +4와 +5 사이를 삼등분
    </HintToggle>
    <CheckBar verified={s.p6Verified} onCheck={() => withVerify(checkProblem6(s), () => verify('p6Verified'))} />
  </Section>
);

const Problem7Step: React.FC<StepProps> = ({ s, set, verify }) => (
  <Section badge="문제 7" title="다음 수직선에서 네 점 A, B, C, D가 나타내는 수를 각각 말하시오." tone="violet" testId="l3-p7">
    <Reader points={P7_POINTS} min={-4} max={4} subdivisions={P7_SUBDIVISIONS} s={s} set={set} idPrefix="l3" />
    <HintToggle>점이 있는 두 정수 사이가 몇 칸으로 나뉘었는지 세어 보세요. 분수는 −9/4처럼 써요. 음의 부호는 키보드의 - 키로 써도 돼요.</HintToggle>
    <CheckBar verified={s.p7Verified} onCheck={() => withVerify(checkProblem7(s), () => verify('p7Verified'))} />
  </Section>
);

const GolfStep: React.FC<StepProps> = ({ s, set, verify }) => {
  const points: NumberLinePoint[] = [];
  GOLF_TERMS.forEach((t, i) => {
    const text = t.key ? s[t.key] : t.given;
    const p = parseSigned(text);
    if (p && p.d === 1 && p.n >= -4 && p.n <= 4) {
      points.push({ value: p.n, label: i % 2 === 0 ? t.name : '', below: i % 2 === 1 ? t.name : undefined, tone: p.n < 0 ? 'sky' : p.n > 0 ? 'rose' : 'amber' });
    }
  });
  return (
    <Section badge="활동 · 중" title="골프 점수를 수직선 위에 나타내기" tone="amber" testId="l3-golf">
      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 text-sm leading-relaxed text-slate-800 break-keep space-y-1.5">
        <p className="flex items-center gap-1.5 font-extrabold text-amber-800">
          <Flag className="h-4 w-4" /> 골프는 가장 적은 타수로 공을 홀에 넣는 사람이 이기는 경기예요.
        </p>
        <p>
          홀마다 기준 타수가 있어서, 기준 타수에 맞게 넣으면 '파(PAR)'라고 하고 0점을 받아요. 기준보다 많이 치면 플러스 점수, 적게 치면
          마이너스 점수를 받아요. 예를 들어 기준 타수가 3타인 홀에서 5타에 넣으면 +2점, 2타에 넣으면 −1점이에요.
        </p>
      </div>
      <p className="text-sm font-extrabold text-slate-900 break-keep">활동 1 · 파를 기준으로 보기를 +1로 나타낼 때, 골프 용어에 따른 점수를 써 보자.</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {GOLF_TERMS.map((t) => (
          <div key={t.name} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
            <span className="text-sm font-bold text-slate-800">{t.name}</span>
            {t.key ? (
              <ShortInput id={`l3-${t.key}`} ariaLabel={`${t.name} 점수`} width="xs" value={s[t.key]} onChange={(v) => set({ [t.key as string]: v } as Partial<Lesson3State>)} />
            ) : (
              <span className="w-16 text-center mono text-base font-extrabold text-slate-500">{t.given}</span>
            )}
          </div>
        ))}
      </div>
      <HintToggle>
        <ul className="space-y-0.5">
          {GOLF_TERMS.map((t) => (
            <li key={t.name}>
              <strong>{t.name}</strong>: {t.meaning}
            </li>
          ))}
        </ul>
      </HintToggle>
      <p className="text-sm font-extrabold text-slate-900 break-keep">활동 2 · 내가 쓴 점수가 수직선 위에 나타나요.</p>
      <NumberLine min={-5} max={5} unitPx={64} points={points} ariaLabel="골프 용어 점수를 나타낸 수직선" />
      <CheckBar verified={s.golfVerified} onCheck={() => withVerify(checkGolf3(s), () => verify('golfVerified'))} />
    </Section>
  );
};

const ReviewStep: React.FC<StepProps> = ({ s, set, verify }) => (
  <>
    <Section badge="배운 내용 확인하기" title="밑줄 친 부분에 알맞은 것을 써넣으시오." tone="violet" testId="l3-rv-blank">
      <p className="text-sm text-slate-800 break-keep">❹ 직선 위에 원점을 정한 후 원점의 오른쪽에 양수, 왼쪽에 음수를 나타낸 것을 (    )(이)라고 한다.</p>
      <ChoiceGroup name="blankLine" ariaLabel="❹ 빈칸" value={s.blankLine} options={CONCEPT_WORD_OPTIONS.slice(2)} onChange={(v) => set({ blankLine: v })} />
      <CheckBar verified={s.rvBlankVerified} onCheck={() => withVerify(checkReviewBlank3(s), () => verify('rvBlankVerified'))} />
    </Section>

    <Section badge="확인 4" title="다음 수직선에서 네 점 A, B, C, D가 나타내는 수를 각각 말하시오." tone="violet" testId="l3-rv4">
      <Reader points={RV4_POINTS} min={-3} max={3} subdivisions={RV4_SUBDIVISIONS} s={s} set={set} idPrefix="l3" />
      <CheckBar verified={s.rv4Verified} onCheck={() => withVerify(checkReview4(s), () => verify('rv4Verified'))} />
    </Section>

    <Section badge="확인 5" title="두 수 −7/3과 3/2를 나타내는 점을 수직선 위에 각각 찍고, 그 사이에 있는 정수를 모두 말하시오." tone="violet" testId="l3-rv5">
      <div className="space-y-2">
        {RV5_ITEMS.map((it) => (
          <Placer key={it.key} item={it} s={s} set={set} />
        ))}
      </div>
      <p className="text-sm font-extrabold text-slate-900">두 점 사이에 있는 정수를 모두 고르세요.</p>
      <SignedCards items={RV5_ORDER} picked={s.rv5Ints} onToggle={(x) => set({ rv5Ints: toggleItem(s.rv5Ints, x, RV5_ORDER) })} ariaLabel="두 점 사이의 정수" render={(x) => <MathNum text={x} />} />
      <HintToggle>−7/3 = −2와 1/3, 3/2 = 1과 1/2이에요.</HintToggle>
      <CheckBar verified={s.rv5Verified} onCheck={() => withVerify(checkReview5(s), () => verify('rv5Verified'))} />
    </Section>
  </>
);

const KINGDOM_STYLE: Record<string, string> = {
  고구려: 'border-sky-300 bg-sky-50/60',
  백제: 'border-amber-300 bg-amber-50/60',
  신라: 'border-emerald-300 bg-emerald-50/60',
};

const TimelineStep: React.FC<StepProps> = ({ s, set, verify }) => {
  const points: NumberLinePoint[] = [];
  for (const e of EVENTS) {
    const p = parseSigned(s[e.key]);
    if (p && p.d === 1 && p.n >= -60 && p.n <= 50) points.push({ value: p.n, label: e.mark, tone: e.kingdom === '고구려' ? 'sky' : e.kingdom === '백제' ? 'amber' : 'emerald' });
  }
  return (
    <Section badge="창의적 탐구 & 활동" title="연대표를 만들어 보자!" tone="rose" testId="l3-timeline">
      <p className="text-sm text-slate-800 break-keep">
        우리 조상들은 수천 년 전부터 하늘과 땅, 해와 별의 변화를 세밀히 관찰하여 기록해 왔어요. 다음은 『삼국사기』에 나타난 기상, 천문,
        지진에 대한 기록이에요.
      </p>
      <div className="grid gap-2 md:grid-cols-3">
        {(['고구려', '백제', '신라'] as const).map((k) => (
          <div key={k} className={`rounded-xl border-2 p-3 space-y-2 ${KINGDOM_STYLE[k]}`}>
            <div className="text-center text-sm font-extrabold text-slate-800">{k}</div>
            {EVENTS.filter((e) => e.kingdom === k).map((e) => (
              <div key={e.key} className="rounded-lg bg-white/80 p-2 text-sm space-y-1.5">
                <p className="break-keep">
                  <strong>
                    {e.mark} {e.when}
                  </strong>{' '}
                  {e.what}
                </p>
                <ShortInput id={`l3-${e.key}`} ariaLabel={`${e.mark} ${e.when}을 나타내는 수`} width="sm" value={s[e.key]} onChange={(v) => set({ [e.key]: v } as Partial<Lesson3State>)} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500">(출처: 기상청, 『한국 기상기록집 ①』)</p>

      <p className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 break-keep">
        <CalendarRange className="h-4 w-4 text-rose-600" /> 활동 1 · 기원전 12년을 −12로 나타낼 때, 각 사건이 일어난 때를 수로 써 보자. 쓴 수가
        아래 연대표에 나타나요.
      </p>
      <div className="flex justify-between px-6 text-xs font-bold">
        <span className="text-sky-700">← 기원전</span>
        <span className="text-rose-600">기원후 →</span>
      </div>
      <NumberLine min={-60} max={50} unitPx={7} labelEvery={10} tickEvery={10} points={points} minWidthPx={640} ariaLabel="삼국사기 기록 연대표" />
      <TextAnswer
        id="l3-timelineNote"
        label="연대표를 수직선 모양으로 나타내면 어떤 점이 좋은지 써 보세요."
        value={s.timelineNote}
        min={L3_MIN_NOTE}
        onChange={(v) => set({ timelineNote: v })}
      />
      <HintToggle>기원전 ○년은 −○, 기원후 ○년은 +○(또는 ○)로 나타내요. 기원전 54년 → −54</HintToggle>
      <CheckBar verified={s.timelineVerified} onCheck={() => withVerify(checkTimeline3(s), () => verify('timelineVerified'))} />
      {s.timelineVerified && (
        <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-700 break-keep">
          <Sparkles className="h-4 w-4" /> 수직선 덕분에 어느 사건이 먼저인지 한눈에 보이죠? 다음 시간에는 수의 크기를 비교해 봐요.
        </p>
      )}
    </Section>
  );
};
