import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './guides.css';

const roles = [
  {
    id: 'backend', title: 'Java 백엔드',
    cases: [
      ['YMS · 정산 확정', '/projects/yms/cases/settlement', '검토한 금액이 바뀌면 정산을 멈추도록 기준을 정하고, 두 관리자가 같은 작업을 이중으로 정산하지 못하게 했습니다.'],
      ['스터디룸 · 동시 예약', '/projects/study-room/cases/reservation', 'JDBC로 같은 방의 예약 요청을 순서대로 처리했습니다. 같은 시간에 들어온 8건 중 1건만 예약됐습니다.'],
      ['StockFlow · 동시 조회와 DB 연결', '/projects/stockflow/cases/connection-pool', '제가 재현한 동시 조회 오류를 동료가 수정한 뒤, DB 연결 5개로 같은 20건을 다시 시험했습니다.'],
    ],
  },
  {
    id: 'business', title: '업무 시스템',
    cases: [
      ['일본 운송·창고 SaaS · 입력 검증 자동화', '/experiences/metadata-core', '수십 개 화면에서 반복하던 검증을 메타테이블로 옮겼습니다. 배송 메모의 길이 제한을 바꾸면 화면과 서버에 함께 적용됩니다.'],
      ['일본 운송·창고 SaaS · 고객사별 조회', '/experiences/tenant-boundary', '팀과 함께 Laravel의 공통 조회 계층에 고객사 조건을 넣어, 기능마다 같은 조건을 다시 작성하는 일을 줄였습니다.'],
      ['StockFlow · 실사 중 출고', '/projects/stockflow/cases/stocktake', '실사 도중 다른 직원이 등록한 출고량이 중복 차감되지 않도록 서버와 화면의 저장 조건을 정했습니다.'],
    ],
  },
  {
    id: 'productivity', title: '설계와 팀 리딩',
    cases: [
      ['YMS · 설계와 AI 구현 검토', '/projects/yms', '영상 제작에 필요한 업무 규칙을 정리해 화면과 API를 설계했습니다. 화면에서 먼저 찾은 예외까지 명세에 담아 AI가 구현한 코드를 검토했습니다.'],
      ['GitHub Project Bootstrapper · 초기 설정 자동화', '/projects/bootstrapper', '새 프로젝트마다 반복하던 저장소 보호 규칙, Wiki, 작업 보드 설정을 두 단계로 묶었습니다.'],
      ['다 같이 키우는 생명체 · 팀 개발과 리뷰', '/projects/creature#process', '4인 팀의 팀장으로서 리뷰가 몰리면 팀원 PR을 먼저 검토하고, 제 작업을 재개할 지점은 체크리스트에 남겼습니다.'],
      ['StockFlow · 업무 분담과 연동 시험', '/projects/stockflow#process', '점원 인증과 이용권을 두 사람이 병행하도록 코드를 합칠 시점과 이슈를 닫을 조건을 나눴습니다.'],
    ],
  },
];

/** 홈과 프로젝트 목록에서 같은 직무별 사례를 공유 가능한 주소로 제공한다. */
export function RoleGuide() {
  const { pathname, search } = useLocation();
  const focus = new URLSearchParams(search).get('focus');
  const selected = pathname === '/projects' && roles.find(({ id }) => id === focus);
  return <>
    <nav className="guide-links" aria-label="직무별 대표 사례">
      <strong>직무별 대표 사례</strong>
      {roles.map(({ id, title }) => <Link key={id} to={'/projects?focus=' + id}
        aria-current={selected && selected.id === id ? 'page' : undefined}>{title}</Link>)}
      {selected && <Link to="/projects">전체 보기</Link>}
    </nav>
    {selected && <dl className="role-cases" aria-label={selected.title + ' 대표 사례'}>
      {selected.cases.map(([name, path, detail]) => <div key={path}>
        <dt><Link to={path}>{name}</Link></dt><dd>{detail}</dd>
      </div>)}
    </dl>}
  </>;
}

const highlights: Record<string, string[][]> = {
  'study-room': [['예약 8건이 동시에 들어오면?', '/cases/reservation'], ['예약자와 환불 권한 확인', '/cases/reservation-ownership']],
  stockflow: [['실사 도중 출고가 생기면?', '/cases/stocktake'], ['재고 동시 조회와 DB 연결', '/cases/connection-pool'], ['배포 실패와 로그인 유지', '/cases/rollout']],
  creature: [['팀 설계에서 중복 규칙을 걷어낸 과정', '/cases/contract'], ['팀원 코드에서 발견한 시즌 갱신 오류', '/cases/season-header'], ['서버 재시작 후 작업 복구', '/cases/scheduler']],
  yms: [['정산 확정과 중복 방지', '/cases/settlement'], ['AI 코드 리뷰와 권한 회귀 테스트', '#review']],
  bootstrapper: [['GitHub 설정 자동화 범위', '#setup'], ['Codex 코드 리뷰와 보기 교체 순서', '#review']],
};

/** 프로젝트 본문에서 기술 사례와 검토 근거로 바로 이동한다. */
export function CaseShortcuts({ project }: { project: string }) {
  return <nav className="guide-links" aria-label="대표 기술 사례">
    <strong>대표 기술 사례</strong>
    {highlights[project]?.map(([label, path]) => <Link key={path} to={'/projects/' + project + path}>{label}</Link>)}
  </nav>;
}

const sample = '경비실에 맡겨 주세요';

/** 같은 필드 정의에서 입력 속성과 서버 검증 예시를 함께 계산한다. */
export function FieldRuleExample() {
  const [limit, setLimit] = useState(20);
  const [required, setRequired] = useState(true);
  const [memo, setMemo] = useState(sample);
  // 설정을 줄여도 기존 입력을 보존해야 화면 제한과 별개로 서버에서 거부하는 이유가 보인다.
  const error = required && !memo ? '배송 메모를 입력해 주세요.'
    : memo.length > limit ? '배송 메모는 ' + limit + '자까지 입력할 수 있습니다.' : '';
  return <section className="field-example" aria-labelledby="example-title">
    <h2 id="example-title">배송 메모의 입력 규칙 바꿔 보기</h2>
    <p>화면과 서버의 동작을 브라우저에서 재현한 예시입니다. 최대 길이를 10자로 줄여 보세요.</p>
    <div className="field-config">
      <strong>메타테이블</strong>
      <label>최대 길이 <select value={limit} onChange={event => setLimit(Number(event.target.value))}>
        <option value={10}>10자</option><option value={20}>20자</option>
      </select></label>
      <label><input type="checkbox" checked={required} onChange={event => setRequired(event.target.checked)} /> 필수 입력</label>
    </div>
    <label htmlFor="memo">배송 메모 · {required ? '필수' : '선택'}</label>
    <div className="field-input">
      <input id="memo" type="text" value={memo} onChange={event => setMemo(event.target.value)}
        maxLength={limit} required={required} aria-invalid={!!error} aria-describedby="memo-result" />
      <button type="button" onClick={() => setMemo('')}>비우기</button>
    </div>
    <output id="memo-result" htmlFor="memo">
      {memo.length} / {limit}자 · 서버 검증 예시<br />
      <strong>{error || '입력 조건을 충족합니다.'}</strong>
    </output>
    <button type="button" onClick={() => { setLimit(20); setRequired(true); setMemo(sample); }}>예시 초기화</button>
  </section>;
}
