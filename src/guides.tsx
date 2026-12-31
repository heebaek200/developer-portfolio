import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getProjectCases } from './casebook';
import './guides.css';

const roles = [
  {
    id: 'backend', title: 'Java 백엔드',
    cases: [
      ['스터디룸 · 동시 예약', '/projects/study-room/cases/reservation', 'Java와 JDBC로 예약을 처리하는 코드를 직접 짰습니다. 같은 방과 시간으로 예약 요청을 여덟 건 동시에 보내 봤더니 한 건만 성공했습니다.'],
      ['YMS · 정산 확정', '/projects/yms/cases/settlement', '제가 정산 조건을 정하고 Spring Boot 구현은 AI에 맡겼습니다. 지급 완료를 두 번 요청한 뒤 MySQL에서 지급 내역이 한 건만 남았는지 확인했습니다.'],
      ['StockFlow · 서버 두 대의 교대 근무', '/projects/stockflow/cases/rollout', 'Spring Boot 서버 두 대가 Redis에 로그인 상태를 공유하도록 구성했습니다. 한 대씩 교체하다가 배포가 실패했을 때도 대시보드가 열리는지 시험했습니다.'],
    ],
  },
  {
    id: 'business', title: '업무 시스템',
    cases: [
      ['일본 운송·창고 SaaS · 입력 검증 자동화', '/experiences/metadata-core', '수십 개 화면에서 반복하던 검증을 메타테이블로 옮겼습니다. 배송 메모의 길이 제한을 바꾸면 화면과 서버에 함께 적용됩니다.'],
      ['일본 운송·창고 SaaS · 고객사별 조회', '/experiences/tenant-boundary', '팀과 함께 Laravel의 공통 조회 계층에 고객사 조건을 넣어, 기능마다 같은 조건을 다시 작성하는 일을 줄였습니다.'],
      ['StockFlow · 쿠키 다섯 개가 줄었는데 팔린 건 세 개', '/projects/stockflow#cookies', '점주가 주문한 수량과 점원이 받은 수량, 손님이 사 간 수량을 구분해 재고와 판매량을 계산했습니다.'],
    ],
  },
  {
    id: 'productivity', title: '설계와 팀 리딩',
    cases: [
      ['YMS · 설계와 AI 구현 검토', '/projects/yms', '영상 제작에 필요한 업무 규칙을 정리해 화면과 API를 설계했습니다. 화면에서 먼저 찾은 예외까지 명세에 담아 AI가 구현한 코드를 검토했습니다.'],
      ['GitHub Project Bootstrapper · 초기 설정 자동화', '/projects/bootstrapper', '새 프로젝트마다 반복하던 저장소 보호 규칙, Wiki, 작업 보드 설정을 두 단계로 묶었습니다.'],
      ['다 같이 키우는 생명체 · 팀 개발과 리뷰', '/projects/creature#review', '제가 리뷰를 미루면 팀원의 다음 작업도 늦어집니다. 실제로 칸반의 33번 카드에서 어떤 코드를 보고 수정을 부탁드렸는지 남겼습니다.'],
      ['StockFlow · 발주 화면 두 개를 넘겨받은 사정', '/projects/stockflow#process', '후속 작업 네 건이 기다리는 두 화면을 넘겨받아 구현하고, 동료의 리뷰를 받아 그날 병합했습니다.'],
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

/** 기술 주제를 먼저 훑고 그 아래 이야기 제목으로 본문을 열도록 네 프로젝트의 목록을 통일한다. */
export function ProjectCaseList({ project }: { project: string }) {
  return <ol className="case-list project-cases">
    {getProjectCases(project).map(({ id, topic, title }) => <li key={id}>
      <span id={'topic-' + id}>{topic}</span>
      <Link to={'/projects/' + project + '/cases/' + id} aria-describedby={'topic-' + id}>{title}</Link>
    </li>)}
  </ol>;
}

const highlights: Record<string, string[][]> = {
  yms: [['정산 확정과 중복 방지', '/cases/settlement'], ['AI 코드 리뷰와 권한 회귀 테스트', '#review']],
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
