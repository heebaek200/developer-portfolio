import { stockflowDesign } from './stockflow';
import type { Capture, Diagram } from './casebook';
import type { Evidence } from './content';

const study = 'https://github.com/heebaek200/study_room_reservation';
const wiki = study + '/wiki';
const creature = 'https://github.com/heebaek200/shared-creature-game';
const docs = creature + '/blob/main/docs/';
const creatureContract: Capture = {
  key: 'creature-ai-contract', size: [680, 275], extension: 'png', label: '공동 육성 팀에서 AI에 맡긴 화면 개발 범위',
  caption: '화면을 구성하는 방식과 폴더 구조를 팀에서 정하고, 페이지 이동 기능은 공통 기반을 마련할 때 구현하도록 AI에 맡겼습니다.',
};

export interface DesignEvidence {
  intro: string;
  index: Capture;
  documents: Capture[];
  trace: Diagram;
  links: Evidence[];
}

/** 설계 문서에서 실제 기능과 검증까지 따라갈 수 있는 프로젝트별 근거. */
export const projectDesigns: Record<string, DesignEvidence> = {
  stockflow: stockflowDesign,
  'study-room': {
    intro: '세 사람이 서로 다른 기능을 맡기 전에 권한, 예약 상태와 화면 흐름을 Wiki에 합의했습니다. 이 문서를 기준으로 작업 이슈를 쪼개고 PR과 교차 테스트에서 같은 조건을 확인했습니다.',
    index: { key: 'study-design-index', size: [1210, 617], extension: 'png', label: '스터디룸 Wiki 설계 문서 목록', caption: '요구사항, 권한, 데이터 모델, 사용자 시나리오와 화면을 구현 전에 정의했습니다.', source: wiki + '#문서' },
    documents: [
      { key: 'study-database', size: [1340, 1340], extension: 'png', label: '데이터베이스 설계서', caption: '회원·공간·예약·환불의 데이터와 상태를 정의했습니다.', source: wiki + '/데이터베이스-설계서-및-ERD' },
      { key: 'study-permission-matrix', size: [1453, 1000], extension: 'png', label: '권한별 기능 매트릭스', caption: '회원 본인의 예약 변경과 관리자 업무를 나눠 화면·서버 권한의 기준을 만들었습니다.', source: wiki + '/권한별-기능-매트릭스' },
    ],
    trace: { title: '예약 설계가 팀의 구현 기준이 된 과정', kind: 'timeline', columns: [
      { label: '공동 설계', steps: ['권한·업무 규칙·화면·클래스 책임 합의'] },
      { label: '작업 분담', steps: ['예약의 겹침 판단과 완료 조건을 이슈 #8에 연결'] },
      { label: '구현과 확인', steps: ['PR #33에서 행 잠금 적용', '테스트 리포트에서 같은 방·맞닿은 시간·다른 방을 확인'] },
    ] },
    links: [
      { label: '작업 분담 및 이슈 목록', url: wiki + '/작업-분담-및-Issue-목록' },
      { label: '예약 동시성 이슈 #8', url: study + '/issues/8' },
      { label: '예약 동시성 구현 PR #33', url: study + '/pull/33' },
    ],
  },
  creature: {
    intro: '설계 문서의 목차에 요구사항, 업무 규칙, 화면, API, 데이터베이스와 클래스 책임을 연결했습니다. 팀원은 구현 안내서에서 담당 기능의 계약을 찾고, AI는 같은 설계와 구조화된 실행 계약을 함께 참조했습니다.',
    index: { key: 'creature-design-index', size: [950, 990], extension: 'png', label: '공동 육성 설계 문서 목록', caption: '팀원들이 구현 안내서와 설계 문서, 기술 검증 자료를 한곳에서 찾도록 정리했습니다.', source: docs + 'index.md' },
    documents: [
      { key: 'creature-database', size: [1520, 620], extension: 'png', label: '계정·그룹 운영 ERD', caption: '회원과 그룹 소속의 관계 및 제약을 데이터 설계에서 확인합니다.', source: docs + 'database-design.md' },
      { key: 'creature-wireframes', size: [2532, 1375], extension: 'png', label: '크리처 홈 와이어프레임', caption: '공동 성장, 기여도, 퀘스트 진입의 화면 구성을 합의한 설계 시안입니다.', source: docs + 'design/wireframes/creature.html' },
      { key: 'creature-convention', size: [1610, 1190], extension: 'png', label: '팀 코드 컨벤션', caption: '공통 실행 환경과 코드 작성·리뷰 기준을 정리했습니다.', source: docs + 'convention.md' },
      { key: 'creature-gantt-draft', size: [1370, 951], extension: 'png', label: '간트 차트 초안', caption: '공통 기반이 준비된 뒤 기능 작업의 선후 관계와 예상 일정을 논의한 초안입니다.', source: docs + 'shared-creature-game_day1-10_schedule.md' },
      creatureContract,
    ],
    trace: { title: '그룹 생성 요구사항 REQ-GRP-001을 따라가는 법', kind: 'timeline', columns: [
      { label: '업무 규칙과 화면', steps: ['활성 그룹 소속과 생성 조건 확인', '/groups/select에서 입력과 성공 후 이동 정의'] },
      { label: 'API와 데이터', steps: ['createGroup 요청·성공·오류 계약 확인', '그룹·활성 멤버십의 DB 제약과 클래스 책임 연결'] },
      { label: '구현과 QA', steps: ['화면 API 호출과 서버 Controller를 연결', 'QA-01에서 그룹 생성과 가입 흐름 확인'] },
    ] },
    links: [
      { label: '구현 시작 안내서', url: docs + 'implementation-guide.md' },
      { label: '설계 결정 기록', url: docs + 'decision-log.md' },
      { label: '프론트엔드 그룹 API', url: creature + '/blob/main/frontend/src/features/group/api.js' },
      { label: '그룹 Controller', url: creature + '/blob/main/src/main/java/com/team/sharedcreature/group/api/GroupController.java' },
      { label: '인증·그룹 QA-01', url: docs + 'test-results/QA-01-auth-group.md' },
    ],
  },
};

export const contractCaptures = {
  team: creatureContract,
  files: { key: 'workflow-files', size: [320, 231], extension: 'png', label: '단계별로 정리한 개발 절차', caption: '위에서부터 초기 설계, 공통 규칙, 기반 구현, 이슈별 구현 문서입니다. 세 단계에서 함께 지킬 규칙은 한 곳에서 관리합니다.' },
  design: { key: 'workflow-contract', size: [1450, 264], extension: 'png', label: '프로젝트 초기 설계 프로토콜 발췌', caption: '기존 문서가 있으면 팀에서 정한 규칙을 먼저 읽고, 결정이 남은 부분만 질문하도록 했습니다.' },
  foundation: { key: 'workflow-contract-2', size: [1360, 395], extension: 'png', label: '기반 고속 구현 프로토콜 발췌', caption: '인증과 요청 처리도 팀에서 공통으로 쓰기로 한 범위만 구현하도록 정했습니다.' },
} satisfies Record<string, Capture>;

export const contractExample = `environment.mysql-profiles:
  status: included
  sourceDecisions:
    - environment.local-test-mysql-ddl-policy
    - database.schema-management-with-special-sql
  summary: local·test MySQL Profile과 비밀정보 없는 환경변수 예시를 구성한다.
  acceptance:
    - local은 ddl-auto=update, test는 별도 MySQL DB의 create-drop으로 기동한다.
    - H2 의존성과 설정을 사용하지 않는다.
  dependencies: []`;

export const workflowProof = {
  design: [
    { label: '초기 설계 변경 파일 · PR #7', url: creature + '/pull/7/files' },
    { label: '설계 문서 변경 비교 · PR #46', url: creature + '/pull/46/files' },
  ],
  foundation: [
    { label: '공통 기반 PR #10', url: creature + '/pull/10' },
    { label: '팀원용 구현 안내서', url: docs + 'implementation-guide.md' },
  ],
  review: [
    { label: 'WebSocket 계약 확정 · #60', url: creature + '/issues/60#issuecomment-6646653248' },
    { label: '스케줄러 검토 PR #86', url: creature + '/pull/86' },
    { label: '시즌 타이머 리뷰 PR #95', url: creature + '/pull/95' },
    { label: '퀘스트 QA 후속 PR #137', url: creature + '/pull/137' },
  ],
};
