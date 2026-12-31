import { useEffect, useState } from 'react';
import { DataTable } from './exhibits';
import './stockflow-case-demos.css';

// 원두를 사용한 시점과 출고를 등록한 시점이 다르다. 점주가 잰 97g에는 이미 사용량이 반영돼 있다.
const countSteps = [
  { action: '점원으로 2g 출고', book: '100g', change: '실사 시작', clerk: '입력 전', owner: '저장 전',
    result: '장부 100g · 실측 97g', note: '점주가 원두를 재기 전에 점원이 2g을 썼습니다. 지금 그 출고를 등록해 보세요.' },
  { action: '점주로 저장', book: '98g', change: '출고 −2g', clerk: '출고 완료', owner: '저장 전',
    result: '장부 100g → 98g', note: '점주가 열어 둔 화면에는 장부가 아직 100g으로 보입니다. 그대로 저장하면 어떻게 될까요?' },
  { action: '최신 재고 확인 후 다시 저장', book: '98g', change: '변동 없음', clerk: '출고 완료', owner: '재확인 요청',
    result: '409 · 실사 조정 0건', note: '점원이 등록한 출고 내역이 보입니다. 입력해 둔 97g은 그대로입니다. 최신 장부 98g에서 1g만 빼면 되겠네요.' },
  { action: '처음부터', book: '97g', change: '실사 −1g', clerk: '출고 완료', owner: '저장 완료',
    result: '장부 98g → 97g · 실사 조정 1건', note: '출고로 2g, 실사로 1g 줄었습니다. 점주가 직접 잰 수량과 장부가 맞습니다.' },
];

/** 두 계정에서 번갈아 저장해도 실측값은 보존되고 장부에만 출고와 조정이 순서대로 반영된다. */
export function StocktakeDemo() {
  const [step, setStep] = useState(0);
  const current = countSteps[step];
  const finished = step === countSteps.length - 1;
  return <figure className="sf-demo" data-testid="stocktake-demo" aria-label="점주와 점원의 원두 실사">
    <figcaption>원두가 얼마나 남았을까요? <small>실사 순서 예시</small></figcaption>
    <div className="sf-demo-screen">
      <div className="sf-count">
        <div><span>점주 · 실측</span><strong>97g</strong><small>{current.owner}</small></div>
        <div><span>점원 · 출고</span><strong>2g</strong><small>{current.clerk}</small></div>
        <div><span>재고 장부</span><strong key={current.book}>{current.book}</strong><small>{current.change}</small></div>
      </div>
      <div className="sf-reading" role="status" aria-atomic="true">
        <strong>{current.result}</strong><span>{current.note}</span>
      </div>
      <div className="sf-controls sf-count-actions">
        <button type="button" className="sf-advance" onClick={() => setStep(finished ? 0 : step + 1)}>{current.action}</button>
        {!finished && <button type="button" disabled={!step} onClick={() => setStep(0)}>처음부터</button>}
      </div>
    </div>
    <div className="sf-demo-print">
      <DataTable headings={['순서', '장부', '점주 화면']} rows={[
        ['실측 97g 입력', '100g', '저장 전'], ['점원 출고 등록', '98g', '실측값 유지'],
        ['점주 첫 저장', '98g', '출고 내역 재확인'], ['다시 저장', '97g', '실사 조정 −1g 한 건'],
      ]} />
    </div>
  </figure>;
}

const requests = ['A', 'B', 'C', 'D', 'E'];

/** 각 요청이 연결을 쥔 채 하나 더 기다리는 경우와, 반납하고 다시 빌리는 경우를 비교한다. */
export function ConnectionPoolDemo() {
  const [fixed, setFixed] = useState(false);
  const [replay, setReplay] = useState(0);
  return <figure className="sf-demo" data-testid="connection-pool-demo" aria-label="DB 커넥션 풀 수정 전후 비교">
    <figcaption>DB 연결 5개로 재고 20건 조회 <small>첫 다섯 요청의 처리 순서 예시</small></figcaption>
    <div className="sf-demo-screen">
      <div className="sf-controls" role="group" aria-label="DB 연결 사용 순서">
        <button type="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>수정 전</button>
        <button type="button" aria-pressed={fixed} onClick={() => setFixed(true)}>수정 후</button>
        <button type="button" className="sf-replay" onClick={() => setReplay(replay + 1)}>다시 재생</button>
      </div>
      <div className="sf-pool" key={String(fixed) + replay} data-fixed={fixed} aria-hidden="true">
        {requests.map(name => <div data-slot={name} key={name}>
          <b>요청 {name}</b>
          <span>{fixed ? '권한 검사' : '조회 시작'}</span>
          <small>{fixed ? '반납' : '점유 중'}</small>
          <span>{fixed ? '재고 조회' : '권한 대기'}</span>
        </div>)}
      </div>
      <div className="sf-reading" role="status" aria-atomic="true">
        {fixed ? <>
          <strong>20건 모두 성공</strong>
          <span>권한 검사를 마치면 먼저 연결을 돌려줍니다. 재고를 조회할 때 다시 빌립니다. 이제 다음 요청도 처리할 수 있습니다.</span>
        </> : <>
          <strong>20건 중 2건 성공</strong>
          <span>연결을 하나씩 쥔 다섯 요청이 권한 검사에 쓸 연결을 하나 더 기다립니다. 뒤에 줄을 선 열다섯 건까지 모두 스무 건이 기다립니다.</span>
        </>}
      </div>
    </div>
    <div className="sf-demo-print">
      <DataTable headings={['구분', '연결 사용 순서']} rows={[
        ['수정 전', '조회용 연결을 쥔 채 권한 검사용 연결 대기'],
        ['수정 후', '권한 검사 → 연결 반납 → 재고 조회'],
      ]} />
    </div>
  </figure>;
}

const before = { a: '이전 버전', b: '이전 버전', title: '교대 전', note: '두 서버가 함께 요청을 받습니다. B를 먼저 업데이트해 보세요.' };
const updateB = { a: '이전 버전', b: '교체 중', title: 'B 교체 중', note: 'A가 혼자 요청을 받는 동안 B에 새 버전을 적용합니다.' };
const shifts = {
  normal: [
    updateB,
    { a: '이전 버전', b: '새 버전', title: 'B 정상 복귀', note: 'B가 상태 검사를 통과했습니다. 이제 A를 교체할 수 있습니다.' },
    { a: '교체 중', b: '새 버전', title: 'A 교체 중', note: '이번에는 B가 혼자 요청을 받습니다.' },
    { a: '새 버전', b: '새 버전', title: '배포 성공', note: 'B가 먼저 복귀한 뒤 A도 교대를 마쳤습니다. 둘 다 새 버전입니다.' },
  ],
  recovery: [
    updateB,
    { a: '이전 버전', b: '검사 실패', title: '240초 경과', note: 'B가 상태 검사를 통과하지 못했습니다. A의 교대를 중단합니다.' },
    { a: '이전 버전', b: '복구 중', title: 'B 복구 중', note: 'A가 정상인지 확인하고 B에 이전 이미지를 다시 올립니다.' },
    { a: '이전 버전', b: '이전 버전', title: 'B 복구 완료 · 배포 실패', note: 'B가 240초 안에 복귀하지 못해 이전 버전으로 되돌렸습니다. A는 교대 없이 계속 일했습니다.' },
  ],
};
type Shift = { mode: keyof typeof shifts; step: number };

/** 로드 밸런서가 요청을 보낼 수 있는 서버에만 배선을 연결한다. */
function Backend({ name, state }: { name: string; state: string }) {
  const ready = state === '이전 버전' || state === '새 버전';
  return <div className="sf-backend" data-serving={ready}>
    <span>서버 {name}</span>
    <strong>{state}</strong>
    <small>{ready ? '요청 처리 중' : '요청 제외'}</small>
  </div>;
}

/** 실제 교체 시간을 축약한다. 새 교대를 시작하거나 화면을 나가면 진행 중인 타이머도 정리한다. */
export function RolloutDemo() {
  const [shift, setShift] = useState<Shift | null>(null);
  const current = shift ? shifts[shift.mode][shift.step] : before;
  const finished = shift && shift.step === shifts[shift.mode].length - 1;

  useEffect(() => {
    if (!shift || finished) return;
    const timer = window.setTimeout(() => setShift({ ...shift, step: shift.step + 1 }), 2300);
    return () => window.clearTimeout(timer);
  }, [shift, finished]);

  /** 동작 줄이기를 설정한 환경에서는 두 서버의 최종 상태와 교대 요약을 바로 읽을 수 있게 한다. */
  function start(mode: keyof typeof shifts) {
    const skip = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setShift({ mode, step: skip ? shifts[mode].length - 1 : 0 });
  }

  return <figure className="sf-demo" data-testid="rollout-demo" aria-label="서버 교대 근무와 실패 복구">
    <figcaption>오늘은 B가 먼저 교대합니다 <small>배포 시험을 축약한 예시</small></figcaption>
    <div className="sf-demo-screen">
      <div className="sf-controls sf-shift-actions" role="group" aria-label="서버 교대 방식">
        <button type="button" aria-pressed={shift?.mode === 'normal'} onClick={() => start('normal')}>정상적으로 교대하기</button>
        <button type="button" aria-pressed={shift?.mode === 'recovery'} onClick={() => start('recovery')}>B가 복귀하지 못한다면?</button>
        <button type="button" disabled={!shift} onClick={() => setShift(null)}>처음부터</button>
      </div>
      <div className="sf-lane">
        <div className="sf-balancer">로드 밸런서</div>
        <Backend name="A" state={current.a} />
        <Backend name="B" state={current.b} />
      </div>
      <div className="sf-reading" role="status" aria-atomic="true">
        <strong>{current.title}</strong><span>{current.note}</span>
      </div>
    </div>
    <div className="sf-demo-print">
      <DataTable headings={['교대', '처리 순서']} rows={[
        ['정상', 'B 교체 → B 정상 복귀 → A 교체 → 새 버전 배포 성공'],
        ['실패', 'B 교체 → 240초 경과 → A 교체 중단 → B를 이전 버전으로 복구'],
      ]} />
    </div>
  </figure>;
}
