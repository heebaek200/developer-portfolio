import { stockflowProcess } from './stockflow';
import type { Capture, Diagram } from './casebook';
import type { Evidence } from './content';

const creature = 'https://github.com/heebaek200/shared-creature-game';
const study = 'https://github.com/heebaek200/study_room_reservation';
const boot = 'https://github.com/heebaek200/github-project-bootstrapper';
const bootImages = boot + '/blob/da748cf24a8363d89bd78d6cae20cbeb73e33cf3/docs/images/';

export const practicePrinciples = [
  { title: '동료 개발자', description: '검증 코드를 공통으로 묶자 설정을 바꿀 때마다 SQL을 써야 했습니다. 협력사도 직접 설정을 바꿀 수 있는 관리 화면을 만들었습니다.', path: '/experiences/metadata-core' },
  { title: '주문 담당자', description: '직원들이 출근할 때 신청한 도시락을 매일 자동으로 집계해 업체에 주문표를 보냈습니다.', path: '/experiences/lunch-order' },
  { title: '프로젝트 팀원', description: '팀을 꾸릴 때마다 반복하던 저장소와 작업 보드 설정을 두 단계로 자동화했습니다.', path: '/projects/bootstrapper' },
];

export const practiceHistory = [
  { label: '일본 실무', heading: '모든 개발자가 매번 기억해야 하는 규칙은 어디에 둘까?', detail: '고객사별 데이터를 구분하는 조건을 기능마다 챙겨야 했습니다. 팀과 함께 데이터 조회 구조를 다시 설계해 어느 기능에서든 같은 규칙을 따르도록 했습니다.', path: '/experiences/tenant-boundary' },
  { label: '영상 제작·콘텐츠 운영', heading: '어디까지 자동화하고 어떤 판단을 직접 할까?', detail: '시청자 반응이 집중된 구간을 찾는 일은 도구에 맡겼습니다. 어떤 장면을 쓸지는 제가 영상의 앞뒤 맥락을 보고 결정했습니다.', path: '/experiences/production-discovery' },
  { label: '개인 프로젝트 YMS와 팀 프로젝트', heading: '함께 설계한 뒤 각자 개발하려면 무엇이 필요할까?', detail: '혼자 개발하던 YMS에서 화면을 먼저 만들어 요구사항을 점검했습니다. 공동 육성 팀에서는 화면과 서버 사이에 주고받을 데이터를 먼저 정해 두 작업을 동시에 시작할 수 있게 했습니다.', path: '/projects/yms' },
];

/** 공개 목차에서는 절차를 처음 보는 사람도 목적을 바로 읽을 수 있도록 쓴다. */
export const protocols = [
  { id: 'workflow', title: '프로젝트 초기 설계 프로토콜', goal: '모두가 같은 화면을 보며 사용자가 할 일과 예외를 함께 정합니다.' },
  { id: 'execution-contract', title: '기반 고속 구현 프로토콜', goal: '팀원이 맡은 기능에 집중할 수 있게 공통 코드와 작동하는 예제를 먼저 준비합니다.' },
  { id: 'issue-development', title: '이슈 기반 구현 프로토콜', goal: '이슈마다 완료 조건을 정하고 AI가 작성한 코드와 실제 동작을 대조합니다.' },
];

export const productivityTopics = [
  { id: 'evolution', title: '일하는 방식의 변화' },
  { id: 'design', title: '요구사항부터 검증까지' },
  { id: 'review-bottleneck', title: 'AI 코드 검토와 실패 대응' },
  ...protocols,
  { id: 'team-review', title: '팀 리뷰의 우선순위' },
  { id: 'bootstrapper', title: '협업 환경 자동화' },
];

/** 앞 작업에서 드러난 문제를 다음 작업에서 어떻게 다뤘는지 실제 사례로 연결한다. */
export const workChanges = [
  ['일본 실무', '검증 코드를 공통으로 만들자 이번에는 필드 설정이 반복됐습니다.', '협력사가 직접 설정을 고치고 다른 프로젝트에도 옮겨 쓸 수 있게 했습니다.', '/experiences/metadata-core'],
  ['영상 제작', '긴 방송에서 편집할 장면을 찾는 데 시간이 들었습니다.', '채팅 분석 도구로 후보를 좁히고, 앞뒤 맥락을 보고 제가 장면을 골랐습니다.', '/experiences/production-discovery'],
  ['YMS 초기', '팀에 제안할 개발 방식을 먼저 혼자 써 봤습니다.', '이슈에 완료 조건을 적고 제 코드를 합치기 전에 그 조건대로 동작하는지 확인했습니다.', '/projects/yms#process'],
  ['스터디룸', '제가 옆에 없어도 팀원이 다음 일을 시작할 수 있어야 했습니다.', 'YMS 보드로 시연하고 순서를 Wiki에 남기자 팀원들이 다음 이슈를 직접 골랐습니다.', '/projects/study-room#process'],
  ['공동 육성', '팀을 새로 꾸리면서 같은 준비를 또 해야 했습니다.', '환경 설정을 자동화하고 연동 예제를 공유해 화면과 서버 개발을 동시에 시작했습니다.', '/projects/creature#process'],
  ['YMS 백엔드', '같은 API의 설명이 이슈마다 달라질 수 있었습니다.', '요청과 응답은 한 문서에만 쓰고 검증표에서 해당 API 문서를 참조했습니다.', '/projects/yms#contract'],
  ['StockFlow', '점포 목록을 수정하다가 점원 목록 문서에 제한 조건이 들어갔습니다.', '공통 규칙을 한 곳에 두고, 팀원과 목록 API 15개와 화면의 페이지 이동 기준을 통일했습니다.', '/projects/stockflow/cases/pagination'],
];

export const setupCaptures: Capture[] = [
  { key: 'bootstrapper-project', size: [1233, 1183], extension: 'png', label: '저장소 준비 화면', caption: '사전 점검과 저장소 초기 설정을 한 화면에서 수행', source: bootImages + 'Screenshot_1.png' },
  { key: 'bootstrapper-stack', size: [1240, 1185], extension: 'png', label: 'Wiki·Projects 구성 화면', caption: '작업 보드와 문서 공간을 팀의 공통 시작점으로 준비', source: bootImages + 'Screenshot_2.png' },
];

export const reviewDiagram: Diagram = {
  title: '여러 기능의 리뷰가 한꺼번에 몰렸을 때',
  kind: 'comparison',
  columns: [
    { label: '공동 육성 팀에서 겪은 문제', steps: ['여러 기능의 구현과 팀원 PR이 동시에 도착', '다음 작업에 필요한 공통 변경이 리뷰를 기다림', '리뷰 후 내 작업의 진행 지점을 다시 찾아야 함'] },
    { label: '팀장으로 바꾼 작업 순서', steps: ['팀원의 다음 작업을 막는 PR부터 검토', 'API 변경을 관련 이슈에 연결하고 담당자에게 공유', '내 작업은 중단 지점과 다시 확인할 조건을 적고 재개'] },
  ],
};


export interface ProjectProcess {
  lead: string;
  steps: string[][];
  learning: string;
  evidence: Evidence[];
  implementation: Evidence[];
}

/** 팀 프로젝트의 실제 작업 방식과 협업 자료를 연결한다. */
export const projectProcesses: Record<string, ProjectProcess> = {
  stockflow: stockflowProcess,
  creature: {
    lead: '스터디룸에서 만들었던 이슈·PR 협업 방식을 반복 가능한 환경과 명세로 발전시켰습니다. 팀장으로 초기화와 공동 설계를 정리하고, 칸반·일일 리포트·QA가 이어지도록 운영했습니다.',
    steps: [
      ['초기화·온보딩', '스터디룸에서 반복한 저장소·문서·보드 준비를 Bootstrapper로 자동화했습니다. 처음에는 보드에서 작업을 고르고 이슈·PR로 이어지는 방식을 설명했습니다. 이후 팀원이 보드에서 전체 진행을 파악하고 다음 작업을 준비하는 흐름이 자리 잡았습니다.'],
      ['공동 설계·공통 기반', '팀원 모두가 같은 화면을 보며 업무 규칙을 정했습니다. 공통 코드와 예제를 먼저 마련해 팀원들이 맡은 기능에 집중할 수 있게 했습니다. 같은 규칙이 여러 문서에 생기자 기능 번호를 유지하면서 각 규칙을 한 곳에서 관리하도록 정리했습니다.'],
      ['업무 분담·변경 전달', '기능과 검증을 별도 이슈로 나누고 칸반에서 담당과 상태를 공유했습니다. WebSocket 계약이 달라졌을 때는 프론트엔드 작업에 바뀐 계약과 관련 이슈를 연결했습니다(#60). 일일 리포트는 팀이 작업 맥락을 다시 읽는 데 사용했습니다.'],
      ['리뷰·검증·통합', '작업을 병렬로 진행하자 제 작업과 팀원 PR이 리뷰를 동시에 기다렸습니다. 팀원의 진행을 막지 않도록 팀 PR을 먼저 검토하고, 제가 멈춘 지점과 다음 확인 항목은 체크리스트에 적었습니다. 가입·보상·테스트 결제·실시간 동기화의 통합 QA도 분리해 기록했습니다.'],
    ],
    learning: '공통 API 클라이언트와 모의 응답을 공유한 뒤 화면 담당자와 서버 담당자가 동시에 개발을 시작했습니다.',
    implementation: [
      { label: '백엔드 · 그룹 가입과 제한 PR #45', url: creature + '/pull/45' },
      { label: '백엔드 · 결제 검증과 Webhook PR #71', url: creature + '/pull/71' },
      { label: '백엔드 · WebSocket PR #90', url: creature + '/pull/90' },
      { label: '화면 · 퀘스트 PR #102', url: creature + '/pull/102' },
      { label: '화면 · 실시간 동기화 PR #104', url: creature + '/pull/104' },
      { label: '화면 · 상점 PR #110', url: creature + '/pull/110' },
    ],
    evidence: [
      { label: '공동 육성 Projects 보드', url: 'https://github.com/users/heebaek200/projects/12' },
      { label: '일일 리포트 Discussions', url: creature + '/discussions' },
      { label: '설계 리팩터링 PR #46', url: creature + '/pull/46/files' },
      { label: 'WebSocket 계약 확정 · #60', url: creature + '/issues/60#issuecomment-6646653248' },
      { label: '통합 QA 기록', url: creature + '/tree/main/docs/test-results' },
      { label: '업무 규칙', url: creature + '/blob/main/docs/business-rules.md' },
      { label: 'DB 설계', url: creature + '/blob/main/docs/database-design.md' },
      { label: 'API 설계', url: creature + '/blob/main/docs/api-design.md' },
      { label: '화면 설계', url: creature + '/blob/main/docs/screen-design.md' },
    ],
  },
  'study-room': {
    lead: '세 사람이 기능을 나눠 작업하면서도 예약, 환불, 공통 화면이 한 서비스로 이어지도록 GitHub 중심 협업을 시작했습니다. 팀장으로 공동 설계와 이슈 분담, 코드 리뷰와 교차 테스트를 연결했습니다.',
    steps: [
      ['환경·작업 규칙 합의', '개인 프로젝트에서 작업 흐름을 먼저 연습한 뒤, 팀원에게 보드에서 이슈를 고르고 브랜치와 PR로 연결하는 순서를 시연했습니다. 작업 순서, 브랜치 규칙, 충돌 대응은 Wiki에 남겨 다시 찾아볼 수 있게 했습니다.'],
      ['공동 설계', '예약과 환불 업무 규칙, 화면 흐름, 데이터 설계를 먼저 합의했습니다. 사용해야 할 문서를 핵심 설계 중심으로 좁히고 각 이슈에 목적·주의할 조건·완료 기준을 적었습니다.'],
      ['업무 단위와 연결점 구분', '인증, 예약 생성, 관리자 환불과 화면 연결을 이슈로 나눴습니다. 로드맵에서 담당과 일정을 보고, 공통 라우팅이나 화면처럼 앞선 구현과 맞물리는 항목을 추적했습니다.'],
      ['구현·리뷰·교차 테스트', '팀원이 요구사항과 PR 변경을 비교해 리뷰한 뒤 라우팅과 화면을 통합했습니다. 교차 테스트 이슈에서 회원·관리자 흐름을 나눠 살폈고, 예약 동시성 검증은 수치와 조건이 적힌 Gradle 리포트로 게시했습니다.'],
    ],
    learning: '팀원들이 보드에서 다음 작업을 직접 고르기 시작했습니다. 그 보드와 Wiki를 준비하는 일은 여전히 제 몫이었습니다. 다음 팀을 꾸릴 때는 이 준비를 자동화했습니다.',
    implementation: [
      { label: '백엔드 · 예약 동시성 PR #33', url: study + '/pull/33' },
      { label: '화면 · 예약 신청 PR #34', url: study + '/pull/34' },
    ],
    evidence: [
      { label: '스터디룸 Projects 보드', url: 'https://github.com/users/heebaek200/projects/5' },
      { label: '예약 동시성 이슈 #8', url: study + '/issues/8' },
      { label: '교차 테스트 이슈 #12', url: study + '/issues/12' },
      { label: '테스트 결과 게시 PR #53', url: study + '/pull/53' },
      { label: '팀 작업 순서 · Wiki', url: study + '/wiki/작업-순서' },
    ],
  },
};
