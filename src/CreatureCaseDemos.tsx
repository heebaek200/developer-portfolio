import { useState } from 'react';
import { DataTable } from './exhibits';

const batches = ['1–100', '101–200', '201–300'];
const restoredRound = 6;

/** 각 묶음의 한 칸은 사진 한 장이다. 첫 100장의 저장소만 여섯 번째 실행에서 복구된다. */
function PhotoGrid({ alternate, round }: { alternate: boolean; round: number }) {
  const restored = round === restoredRound;
  // 첫 회는 모두 신규다. 그 뒤로는 신규와 재시도에서 50장씩 고른다.
  const laterDeleted = alternate ? Math.min(200, Math.max(0, round - 1) * 50) : 0;
  const deleted = laterDeleted + (restored ? 100 : 0);
  return <div className="photo-run">
    <div className="photo-run-heading">
      <strong>{alternate ? '신규와 재시도 번갈아' : '앞에서부터 100장씩'}</strong>
      <span>삭제 <b>{deleted}</b>장</span>
    </div>
    <div className="photo-batches" aria-hidden="true">
      {batches.map((label, batch) => <div key={label}>
        <div className="photo-squares">
          {Array.from({ length: 100 }, (_, index) => {
            const first = batch === 0;
            const removed = first ? restored : (batch - 1) * 100 + index < laterDeleted;
            const status = removed ? 'removed' : first && round > 0 ? 'failed' : 'waiting';
            return <i key={index} data-photo={status} />;
          })}
        </div>
        <span>{label}</span>
      </div>)}
    </div>
  </div>;
}

const progress = [
  '한 칸이 사진 한 장입니다. 1번부터 100번까지는 삭제하려고 하면 오류가 나도록 해 놨습니다.',
  '양쪽 다 100장을 지워 봤습니다. 한 장도 못 지웠습니다.',
  '앞에서부터 고르면 아까 그 100장입니다. 번갈아 고르면 재시도 50장에 새 사진 50장이 섞여서 50장이 지워집니다.',
  '앞의 100장은 여전히 안 지워집니다. 번갈아 처리한 쪽은 200번까지 차례가 왔습니다.',
  '이번에도 새 사진 50장을 더 지웠습니다. 뒤에 50장이 남았습니다.',
  '다섯 번 실행했습니다. 앞에서부터 고른 쪽은 0장, 번갈아 고른 쪽은 200장을 지웠습니다.',
  '저장소가 복구됐습니다. 앞에서부터 고른 쪽은 이제 100장을 지웠고, 번갈아 고른 쪽은 300장을 전부 지웠습니다.',
];

/** 같은 파일 오류를 두 가지 순서로 처리하는 과정을 테스트 시각에 맞춰 한 단계씩 비교한다. */
export function PhotoCleanupDemo() {
  const [round, setRound] = useState(0);
  const finished = round === restoredRound;
  const next = finished ? '비교 완료' : round === 0 ? '정리 시작'
    : round === restoredRound - 1 ? '저장소 복구 후 정리' : '5분 뒤 정리';
  return <figure className="creature-demo cleanup-demo" aria-label="사진 300장 정리 방식 비교">
    <figcaption>앞의 100장이 계속 실패한다면 <small>처리 순서 예시</small></figcaption>
    <div className="photo-legend" aria-hidden="true">
      <span><i data-photo="waiting" /> 대기</span>
      <span><i data-photo="failed" /> 삭제 실패</span>
      <span><i data-photo="removed" /> 삭제 완료</span>
    </div>
    <div className="photo-comparison">
      <PhotoGrid alternate={false} round={round} />
      <PhotoGrid alternate round={round} />
    </div>
    <div className="demo-result" role="status" aria-atomic="true">
      <strong>{round ? round + '회차 · ' + (round - 1) * 5 + '분 경과' : '실행 전'}</strong>
      <span>{progress[round]}</span>
    </div>
    <div className="cleanup-buttons">
      <button type="button" onClick={() => setRound(0)} disabled={!round}>처음부터</button>
      <button type="button" onClick={() => setRound(round - 1)} disabled={!round}>이전</button>
      <button type="button" onClick={() => setRound(round + 1)} disabled={finished}>{next}</button>
    </div>
  </figure>;
}

const moments = [
  { label: '종료 1분 전', time: '일요일 23:59', before: '시즌 1 · 시즌 종료까지 1분', after: '시즌 1 · 시즌 종료까지 1분',
    note: '양쪽 모두 시즌 1의 종료 시각을 받아 왔습니다.' },
  { label: '시즌 종료', time: '월요일 00:00', before: '시즌 1 · 종료됨', after: '시즌 1 · 종료됨',
    note: '둘 다 종료로 표시됩니다. 이때 수정한 쪽에서만 서버에 현재 시즌을 다시 물어봅니다.' },
  { label: '다음 시즌', time: '월요일 00:01', before: '시즌 1 · 종료됨', after: '시즌 2 · 28일 남음',
    note: '새 시즌 정보를 받아 왔습니다. 원래 코드는 여전히 시즌 1이 끝났다는 걸 1분마다 확인하고 있습니다.' },
];

/** 실제 시즌 표시 형식을 사용해 종료 직후 재조회와 새 응답 반영을 구분한다. */
export function SeasonTimerDemo() {
  const [index, setIndex] = useState(0);
  const moment = moments[index];
  return <figure className="creature-demo season-demo" aria-label="시즌 타이머 수정 전후 비교">
    <figcaption>일요일 밤에 접속해서 월요일까지 켜 놨습니다 <small>코드 동작 예시</small></figcaption>
    <div className="season-controls" role="group" aria-label="시각 선택">
      {moments.map(({ label, time }, i) => <button key={time} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>
        <strong>{label}</strong><span>{time}</span>
      </button>)}
    </div>
    <div className="season-result" role="status" aria-atomic="true">
      <dl>
        <div><dt>수정 전</dt><dd>{moment.before}</dd></div>
        <div><dt>수정 후</dt><dd>{moment.after}</dd></div>
      </dl>
      <div className="demo-result"><strong>{moment.time}</strong><span>{moment.note}</span></div>
    </div>
    <div className="season-print">
      <DataTable headings={['시각', '수정 전', '수정 후']} rows={moments.map(({ time, before, after }) => [time, before, after])} />
    </div>
  </figure>;
}
