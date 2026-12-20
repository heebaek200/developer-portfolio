import type { Capture, Diagram } from './casebook';
import type { Evidence } from './content';
import { ymsHeadline } from './yms';

const creature = 'https://github.com/heebaek200/shared-creature-game';
const study = 'https://github.com/heebaek200/study_room_reservation';
const boot = 'https://github.com/heebaek200/github-project-bootstrapper';
const bootImages = boot + '/blob/da748cf24a8363d89bd78d6cae20cbeb73e33cf3/docs/images/';

export const practicePrinciples = [
  { title: '협력사용 설정 편집기', description: '입력 규칙을 DB에 모으니 이번에는 설정용 SQL을 매번 써야 했습니다. 그래서 SQL 없이도 규칙을 편집하는 화면을 만들었습니다.', path: '/experiences/metadata-core' },
  { title: '도시락 주문 시스템', description: '출근 화면에서 신청한 도시락을 서버가 집계하고, 오전 10시에 업체로 주문표를 보냈습니다.', path: '/experiences/lunch-order' },
  { title: 'GitHub 초기화 도구', description: '프로젝트마다 따로 설정하던 GitHub 저장소와 권한, Wiki, 작업 보드를 두 단계로 구성하는 도구를 설계했습니다.', path: '/projects/bootstrapper' },
];

export const practiceHistory = [
  { label: '일본 실무', heading: '새 조회를 만들 때마다 고객사 조건을 넣어야 했습니다', detail: '기존 제품에서는 조건이 빠지지 않았는지 기능마다 확인했습니다. Laravel에서는 팀과 함께 공통 조회 계층이 조건을 자동으로 붙이도록 했습니다.', path: '/experiences/tenant-boundary' },
  { label: '영상 제작·콘텐츠 운영', heading: '긴 영상에서 편집할 장면을 찾는 순서를 바꿨습니다', detail: '공개 Python 도구로 채팅 반응이 몰린 구간을 먼저 찾았습니다. 실제 장면과 앞뒤 맥락을 보고 어떤 장면을 쓸지는 직접 골랐습니다.', path: '/experiences/production-discovery' },
  { label: '개인 프로젝트 YMS에서 두 팀으로', heading: ymsHeadline, detail: 'YMS에서 모의 응답으로 화면을 연결하다가 빠뜨린 요구사항을 발견했습니다. 같은 방식을 공동 육성 팀에 적용하자 서버가 완성되기 전에도 팀원들이 화면을 만들 수 있었습니다.', path: '/projects/yms' },
];

/** 공개 목차에서는 절차를 처음 보는 사람도 목적을 바로 읽을 수 있도록 쓴다. */
export const protocols = [
  { id: 'workflow', title: '프로젝트 초기 설계 프로토콜', goal: '모두가 같은 화면을 보며 사용자가 할 일과 예외를 함께 정합니다.' },
  { id: 'execution-contract', title: '기반 고속 구현 프로토콜', goal: '팀원이 맡은 기능에 집중할 수 있게 공통 코드와 작동하는 예제를 먼저 준비합니다.' },
  { id: 'issue-development', title: '이슈 기반 구현 프로토콜', goal: '이슈마다 완료 조건을 정하고 AI가 작성한 코드와 실제 동작을 대조합니다.' },
];

/** 홈에서 던진 질문과 상세 페이지의 답을 같은 제목으로 연결한다. */
export const designQuestion = '탈퇴 확인창을 연 사이 프로젝트를 넘겨받으면?';
export const reviewQuestion = '새 보드 설정에 실패해도 기존 보드는 남을까?';

export const productivityTopics = [
  { id: 'design', title: '요구사항부터 검증까지' },
  { id: 'review-bottleneck', title: 'AI 코드 검토와 실패 대응' },
  { id: 'evolution', title: '일하는 방식의 변화' },
  ...protocols,
  { id: 'team-review', title: '팀 리뷰의 우선순위' },
  { id: 'bootstrapper', title: '협업 환경 자동화' },
];

/** 앞 작업에서 드러난 문제를 다음 작업에서 어떻게 다뤘는지 실제 사례로 연결한다. */
export const workChanges = [
  ['일본 실무', '검증 코드를 공통화했더니 설정용 SQL을 매번 작성했습니다.', '협력사가 입력 규칙을 직접 바꾸는 편집기를 만들었습니다.', '/experiences/metadata-core'],
  ['YMS 초기', '편집본을 반려한 뒤 수정본을 다시 검수할 수 있어야 작업이 끝납니다.', '혼자 개발할 때도 이슈에 완료 조건을 적고 병합 전에 대조했습니다.', '/projects/yms#process'],
  ['스터디룸', '팀원에게 이슈를 맡는 순서부터 매번 설명했습니다.', 'YMS 보드로 시연하고 이슈 선택부터 PR 제출까지 Wiki에 남겼습니다.', '/projects/study-room#process'],
  ['공동 육성', '팀을 꾸릴 때마다 Wiki와 보드를 만들고, 화면 개발자는 서버를 기다렸습니다.', '초기 설정을 자동화하고 모의 응답으로 화면과 서버 작업을 나눴습니다.', '/projects/creature#process'],
  ['YMS 백엔드', '팀에서 API를 바꿀 때마다 이슈에 복사한 명세도 찾아 고쳤습니다.', 'API 명세를 한곳에 두고 구현과 검증에 같은 조항을 연결했습니다.', '/projects/yms#approach'],
];

export const setupCaptures: Capture[] = [
  { key: 'bootstrapper-project', extension: 'png', label: '저장소 준비 화면', caption: '사전 점검과 저장소 초기 설정을 한 화면에서 수행', source: bootImages + 'Screenshot_1.png' },
  { key: 'bootstrapper-stack', extension: 'png', label: 'Wiki·Projects 구성 화면', caption: '작업 보드와 문서 공간을 팀의 공통 시작점으로 준비', source: bootImages + 'Screenshot_2.png' },
];

export const reviewDiagram: Diagram = {
  title: '여러 기능의 리뷰가 한꺼번에 몰렸을 때',
  kind: 'comparison',
  columns: [
    { label: '공동 육성 팀에서 겪은 문제', steps: ['여러 기능의 구현과 팀원 PR이 동시에 도착', '다음 작업에 필요한 공통 변경이 리뷰를 기다림', '리뷰 후 내 작업의 진행 지점을 다시 찾아야 함'] },
    { label: '팀장으로 바꾼 작업 순서', steps: ['팀원의 다음 작업을 막는 PR부터 검토', 'API 변경을 관련 이슈에 연결하고 담당자에게 공유', '내 작업은 중단 지점과 다시 확인할 조건을 적고 재개'] },
  ],
};


interface ProjectProcess {
  lead: string;
  steps: string[][];
  learning: string;
  evidence: Evidence[];
  implementation: Evidence[];
}

/** 두 프로젝트의 실제 작업 방식과 협업 자료를 연결한다. */
export const projectProcesses: Record<string, ProjectProcess> = {
  creature: {
    lead: '스터디룸에서 만들었던 이슈·PR 협업 방식을 반복 가능한 환경과 명세로 발전시켰습니다. 팀장으로 초기화와 공동 설계를 정리하고, 칸반·일일 리포트·QA가 이어지도록 운영했습니다.',
    steps: [
      ['초기화·온보딩', '스터디룸에서 반복한 저장소·문서·보드 준비를 Bootstrapper로 자동화했습니다. 처음에는 보드에서 작업을 고르고 이슈·PR로 이어지는 방식을 설명했습니다. 이후 팀원이 보드에서 전체 진행을 파악하고 다음 작업을 준비하는 흐름이 자리 잡았습니다.'],
      ['공동 설계·공통 기반', '팀원 모두가 같은 화면을 보며 업무 규칙을 정했습니다. 공통 코드와 예제를 먼저 마련해 팀원들이 맡은 기능에 집중할 수 있게 했습니다. 같은 규칙이 여러 문서에 생기자 기능 번호를 유지하면서 각 규칙을 한 곳에서 관리하도록 정리했습니다.'],
      ['업무 분담·변경 전달', '기능과 검증을 별도 이슈로 나누고 칸반에서 담당과 상태를 공유했습니다. WebSocket 계약이 달라졌을 때는 프론트엔드 작업에 바뀐 계약과 관련 이슈를 연결했습니다(#60). 일일 리포트는 팀이 작업 맥락을 다시 읽는 데 사용했습니다.'],
      ['리뷰·검증·통합', '작업을 병렬로 진행하자 제 작업과 팀원 PR이 리뷰를 동시에 기다렸습니다. 팀원의 진행을 막지 않도록 팀 PR을 먼저 검토하고, 제가 멈춘 지점과 다음 확인 항목은 체크리스트에 적었습니다. 가입·보상·테스트 결제·실시간 동기화의 통합 QA도 분리해 기록했습니다.'],
    ],
    learning: '같은 API 명세를 여러 이슈에 복사해 두니 응답이 바뀔 때마다 수정할 곳도 늘었습니다. 다음 작업부터는 명세 원문을 한 곳에 두고 이슈에서 참조하는 방식을 택했습니다.',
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
      { label: '설계 리팩터링 PR #46', url: creature + '/pull/46' },
      { label: 'API 계약 변경 이슈 #60', url: creature + '/issues/60' },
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
    learning: '작은 이슈와 공통 완료 기준을 공유하면서 팀원이 후속 작업을 스스로 준비할 수 있었습니다. 이후 공동 육성에서는 이 경험을 바탕으로 초기 환경 구성과 설계 절차를 더 체계화했습니다.',
    implementation: [
      { label: '백엔드 · 예약 동시성 PR #33', url: study + '/pull/33' },
      { label: '화면 · 예약 신청 PR #34', url: study + '/pull/34' },
    ],
    evidence: [
      { label: '스터디룸 Projects 보드', url: 'https://github.com/users/heebaek200/projects/5' },
      { label: '예약 동시성 이슈 #8', url: study + '/issues/8' },
      { label: '교차 테스트 이슈 #12', url: study + '/issues/12' },
      { label: '테스트 결과 게시 PR #53', url: study + '/pull/53' },
      { label: '공동 설계와 작업 규칙 Wiki', url: study + '/wiki' },
    ],
  },
};
