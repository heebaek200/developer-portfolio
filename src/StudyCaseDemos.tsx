import { useState } from 'react';
import { DataTable } from './exhibits';
import { bookingReport } from './study-cases';

/** 순서는 Gradle 출력의 잠금 획득 순서다. 막대는 의도적으로 잠금을 유지한 구간만 비례해서 표시한다. */
const experiments = [
  {
    name: '같은 방 · 같은 시간', file: '같은_방에_8개_예약을_동시에_요청하면_한_건만_성공한다',
    condition: '1번 방을 오전 10시부터 11시까지 쓰겠다는 요청이 여덟 건입니다.',
    outcome: '8건 중 1건 성공', note: '맨 앞의 한 건이 3초 동안 방을 잠갔습니다. 뒤의 일곱 건은 차례가 왔을 때 이미 같은 시간에 예약이 있었습니다.',
    ticks: ['0', '1', '2', '3초'], seconds: 3,
    rows: Array.from({ length: 8 }, (_, index) => ({
      label: '요청 ' + (index + 1), wait: index ? 1 : 0, hold: index ? 0 : 1,
    })),
  },
  {
    name: '같은 방 · 연속 시간', file: '맞닿은_시간의_예약은_같은_방이어도_모두_성공한다',
    condition: '1번 방을 오전 10시부터 오후 2시까지 한 시간씩 나눠서 예약했습니다.',
    outcome: '4건 모두 성공 · 2.870초', note: '한 건에 0.7초씩 잠갔습니다. 제일 먼저 잠금을 얻은 건 낮 12시 예약입니다. 방을 쓰는 시간은 겹치지 않습니다.',
    ticks: ['0', '0.7', '1.4', '2.1', '2.8초'], seconds: 2.8,
    rows: ['12–13시', '10–11시', '11–12시', '13–14시'].map((label, index) => ({ label, wait: index / 4, hold: 1 / 4 })),
  },
  {
    name: '다른 방', file: '서로_다른_방의_예약은_동시에_처리된다',
    condition: '오전 10시부터 11시까지 한 사람은 1번 방을, 다른 한 사람은 2번 방을 예약했습니다.',
    outcome: '2건 모두 성공 · 3.017초', note: '양쪽에서 3초씩 잠금을 유지했습니다. 두 건 모두 3,015ms에 예약이 끝났고, 테스트 전체에 3,017ms가 걸렸습니다.',
    ticks: ['0', '1', '2', '3초'], seconds: 3,
    rows: ['1번 방', '2번 방'].map((label) => ({ label, wait: 0, hold: 1 })),
  },
];

/** 예약할 시각과 잠금을 기다리는 시간을 구분하고 선택한 시나리오의 테스트 원문을 연결한다. */
export function BookingTimeline() {
  const [selected, setSelected] = useState(2);
  const [replay, setReplay] = useState(0);
  const example = experiments[selected];
  return <figure className="study-demo booking-timeline" aria-label="예약 처리 타임라인">
    <figcaption>예약 처리 타임라인 <small>Gradle 테스트 기록</small></figcaption>
    <div className="study-screen">
      <div className="booking-controls" role="group" aria-label="예약 조건">
        {experiments.map(({ name }, index) => <button key={name} type="button" aria-pressed={index === selected}
          onClick={() => { setSelected(index); setReplay(0); }}>{name}</button>)}
      </div>
      <div className="booking-condition">{example.condition}</div>
      <div className="booking-key">
        <span>잠금 대기</span><span>잠금 유지</span>
        <button type="button" onClick={() => setReplay(replay + 1)}>순서 재생</button>
      </div>
      <div className="booking-chart" aria-hidden="true" key={selected + '-' + replay}>
        <div className="booking-axis">
          {example.ticks.map((tick, index) => <span key={tick} style={{ left: 100 * index / (example.ticks.length - 1) + '%' }}>{tick}</span>)}
        </div>
        {example.rows.map(({ label, wait, hold }) => <div className="booking-track" key={label}>
          <span>{label}</span>
          <div className="booking-rail">
            <div className={replay ? 'booking-bars playing' : 'booking-bars'} style={{ animationDuration: example.seconds + 's' }}>
              <i className="booking-wait" style={{ width: wait * 100 + '%' }} />
              <i className="booking-hold" style={{ width: hold * 100 + '%' }} />
            </div>
          </div>
          <b data-success={!!hold}>{hold ? '성공' : '중복'}</b>
        </div>)}
      </div>
      <div className="booking-reading" role="status" aria-atomic="true">
        <strong>{example.outcome}</strong>
        <span>{example.note}</span>
      </div>
      <div className="booking-source">
        <small>막대는 잠금을 기다리고 유지하는 순서를 단순화한 예시입니다.</small>
        <a href={bookingReport + encodeURIComponent(example.file) + '().html'}>이 테스트의 실행 기록</a>
      </div>
    </div>
    <div className="study-print">
      <DataTable headings={['예약 조건', '테스트 결과']} rows={experiments.map(({ name, outcome, note }) => [name, outcome + ' / ' + note])} />
    </div>
  </figure>;
}

const tabNames = ['첫 번째 탭', '두 번째 탭'];
type Decision = '승인' | '거절';
type Refund = { tab: number; decision: Decision; duplicate: boolean };

/** 각 탭에 남은 화면과 서버에 저장한 한 건의 결과를 나눠 보여 준다. */
export function RefundTabs() {
  const [refund, setRefund] = useState<Refund | null>(null);

  /** 먼저 저장한 결과는 유지하고, 나중에 요청한 탭에만 중복 처리 안내를 보낸다. */
  function processRefund(tab: number, decision: Decision) {
    setRefund((saved) => saved ? { ...saved, duplicate: true } : { tab, decision, duplicate: false });
  }

  return <figure className="study-demo refund-demo decision-diagram" aria-label="두 탭에서 같은 환불 요청 처리하기">
    <figcaption>같은 환불 요청을 두 번 열었습니다 <small>코드 동작 예시</small></figcaption>
    <div className="study-screen">
      <div className="refund-tabs">
        {tabNames.map((name, tab) => {
          const done = refund?.tab === tab;
          const error = !done && refund?.duplicate;
          return <div className="refund-tab" role="group" aria-label={name} key={name} tabIndex={-1}>
            <div className="refund-tab-title">{name}</div>
            <div className="refund-tab-body">
              <span>환불 요청 #1</span>
              <strong>{done ? refund.decision : error ? '처리 불가' : '처리 대기'}</strong>
              {done || error
                ? <span className="refund-finish">{done ? '처리 완료' : '이미 처리된 요청'}</span>
                : <div className="refund-actions">
                  {(['승인', '거절'] as const).map((action) => <button type="button" key={action} onClick={(event) => {
                    // 처리 후 버튼이 사라져도 키보드 탐색 위치는 같은 탭에 유지한다.
                    event.currentTarget.closest<HTMLElement>('.refund-tab')?.focus({ preventScroll: true });
                    processRefund(tab, action);
                  }}>{action}</button>)}
                </div>}
            </div>
          </div>;
        })}
      </div>
      <div className="refund-reading" role="status" aria-atomic="true">
        <div className="refund-db">현재 DB 상태 <strong>{refund?.decision ?? '처리 대기'}</strong></div>
        <span>{!refund ? '먼저 한쪽 탭에서 승인이나 거절을 눌러 보세요.'
          : refund.duplicate ? '이미 처리된 환불 요청입니다. 먼저 저장한 결과는 그대로입니다.'
            : tabNames[refund.tab] + '에서 ' + refund.decision + '했습니다. 다른 탭에 남아 있는 버튼도 눌러 보세요.'}</span>
      </div>
      <button type="button" className="refund-reset" disabled={!refund} onClick={() => setRefund(null)}>처음부터</button>
    </div>
    <div className="study-print">
      <DataTable headings={['첫 번째 탭', '두 번째 탭', 'DB 상태']} rows={[
        ['처리 대기', '처리 대기', '처리 대기'],
        ['승인', '처리 대기', '승인'],
        ['승인', '거절을 눌렀더니 이미 처리된 요청이라고 합니다.', '승인'],
      ]} />
    </div>
  </figure>;
}
