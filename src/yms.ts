import type { Capture, Diagram } from './casebook';
import type { Evidence, Project } from './content';

const repository = 'https://github.com/heebaek200/yms-project';
// 시연 화면과 설계, 구현 코드를 같은 시점의 공개 자료에 연결한다.
const source = repository + '/blob/f4567aa655fb9d0fe5309c67d14a069ccbd7818c/';
const design = source + 'docs/design/';
const services = source + 'yms-backend/src/main/java/com/yms/';
const verification = design + '구현%20및%20검증%20명세.md?plain=1';
const browserTest = repository + '/pull/115';
const videoTest = repository + '/issues/96#issuecomment-7869993871';

/** 운영자와 편집자로 각각 일하며 정산을 다르게 본 경험으로 시작한다. */
export const ymsHeadline = '편집비를 주는 사람도 저고, 받는 사람도 저였습니다.';

/** 사이드바에서 제작 사례와 개발 과정, 기술 사례 목록으로 바로 이동한다. */
export const ymsDecisions = [
  { id: 'motivation', label: '영상 제작과 검수' },
  { id: 'process', label: '혼자 연습한 팀 개발' },
  { id: 'design', label: '제작팀별 장부와 권한' },
  { id: 'approach', label: '화면 설계와 AI 구현' },
  { id: 'decisions', label: '기술 사례 5편' },
  { id: 'verification', label: '배포와 검증' },
];

/** 목록과 인쇄에 공통으로 표시하는 개인 프로젝트의 역할과 배포 시점. */
export const yms: Project = {
  id: 'yms',
  title: 'YMS · 유튜브 제작 관리',
  period: '2026.07.22 기획 시작 · 2026.12 AWS EC2 배포',
  team: '개인 프로젝트 · 기획·설계·개발·검토·배포',
  stack: 'React · TypeScript · Spring Boot · MySQL · AWS EC2',
  summary: '유튜브 제작팀의 작업 배정부터 검수, 편집비 정산까지 관리합니다. 저는 제작팀별로 장부와 권한을 나누고, AI가 구현한 정산 코드에서 지급 기록이 중복으로 생기지 않는지 시험했습니다.',
  contribution: '검수한 편집비를 편집자의 정산과 운영자의 제작비에 함께 반영했습니다. 팀별 장부와 권한을 나눠 EC2에 배포했습니다.',
  evidence: [
    { label: 'YMS 저장소', url: repository },
    { label: '프로젝트 그룹 생성 규칙', url: design + '요구사항.md#req-04-01-선택적-프로젝트-그룹-생성' },
    { label: '초기 설계 이전과 개편', url: repository + '/issues/29#issuecomment-5759017425' },
    { label: '설계 문서 목록', url: source + 'docs/index.md' },
    { label: '멤버와 권한 규칙', url: design + '요구사항.md#req-02-04-멤버-관리' },
  ],
};

const tests = source + 'yms-backend/src/test/java/com/yms/';
const frontend = source + 'yms-frontend/';
const restore = { label: '복원 기록', url: repository + '/issues/90#issuecomment-7801658086' };

export const ymsSync: Evidence[] = [
  { label: '조회 공유와 저장 권한 확인', url: services + 'youtube/service/YoutubeSyncService.java#L60-L184' },
  { label: '두 요청과 단독 요청 회귀 테스트', url: tests + 'youtube/service/YoutubeSyncServiceTest.java#L83-L138' },
];

/** 기술별 경험에서 코드와 검증 기록을 함께 보여 준다. */
export const ymsSkillEvidence = {
  workspace: [
    { label: '이전 요청 무시', url: frontend + 'src/contexts/WorkspaceContext.tsx#L60-L124' },
    { label: '두 탭 간 계정 전환 테스트', url: frontend + 'tests/browser/release.mjs#L219-L234' },
  ],
  settlement: [
    { label: '정산 대상 잠금', url: services + 'settlement/service/SettlementWriteService.java#L133-L152' },
    { label: '완료 시각 변경 테스트', url: tests + 'settlement/service/SettlementConfirmationTest.java#L86-L106' },
  ],
  chat: [
    { label: '구독과 이력 복구', url: frontend + 'src/chat/chatSession.ts#L144-L168' },
    { label: '재접속 모의 테스트', url: frontend + 'tests/chat.test.mjs#L249-L295' },
  ],
  google: [
    { label: 'Google 계정 연결', url: services + 'auth/service/GoogleAuthService.java#L80-L109' },
    { label: '로그인 통합 테스트', url: tests + 'auth/controller/GoogleAuthIntegrationTest.java#L177-L206' },
    { label: '실제 계정 연결과 재로그인 기록', url: repository + '/issues/93#issuecomment-7836239587' },
  ],
  deploy: [
    { label: '빌드와 배포 절차', url: source + '.github/workflows/release.yml#L119-L163' },
    { label: 'EC2 배포 실행', url: repository + '/actions/runs/50600456584' },
    restore,
  ],
} satisfies Record<string, Evidence[]>;

export const ymsSections = [
  ['screens', '제작 경험과 화면'],
  ['wireframes', '화면 설계'],
  ['decisions', '기술 사례 5편'],
  ['verification', '배포와 검증'],
];

/** 공개한 HTML 설계 원본을 브라우저에서 렌더링한 화면과 연결한다. */
export const ymsWireframeIndex = design + 'wireframes/index.html';
export const ymsWireframes: Capture[] = [
  ['scr-01-auth', '로그인과 회원가입', '로그인과 가입, 이메일 인증, 약관 동의 화면을 구분했습니다.'],
  ['scr-02-profile', '프로필 설정', '작업자를 검색할 때 쓸 직무를 프로필에서 여러 개 선택하도록 했습니다.'],
  ['scr-03-workspace', '제작팀 선택과 초대', '참여 중인 제작팀과 아직 수락하지 않은 초대를 나눴습니다.'],
  ['scr-04-workspace-admin', '제작팀 관리', '멤버별 직무와 권한, 인계해야 할 프로젝트 수를 한 줄에서 비교합니다.'],
  ['scr-05-dashboard', '일정과 대시보드', '내 마감 일정과 관리자가 확인하는 제작팀 운영 현황을 구분했습니다.'],
  ['scr-06-project-group', '프로젝트 그룹', '한 계약으로 제작한 여러 편의 작업비와 수익을 모아 봅니다.'],
  ['scr-07-projects', '프로젝트 목록과 보관함', '진행 중인 프로젝트와 다시 열 수 있는 보관 프로젝트를 구분했습니다.'],
  ['scr-08-project-detail', '프로젝트 상세와 협업', '검수 요청을 받은 작업에는 반려와 완료를, 진행 중인 작업에는 검수 요청을 배치했습니다.'],
  ['scr-09-messenger', '협업 메신저', '참여한 프로젝트별로 대화를 나누고 대화 상대와 시간을 표시했습니다.'],
  ['scr-10-finance', '비용과 수익', '장부에서 비용과 수익을 나누고 각 항목이 속하는 프로젝트를 표시했습니다.'],
  ['scr-11-settlement', '정산 관리와 내 정산', '관리자는 확정 전에 작업과 합계를 대조하고, 작업자는 자신의 지급 내역을 확인합니다.'],
  ['scr-12-analytics', '재무 분석', '같은 기간의 직접 비용과 작업비를 합산해 프로젝트별로 손익을 비교합니다.'],
].map(([file, label, caption]) => ({
  key: 'yms-wireframes/' + file, extension: 'png', label, caption,
  context: '화면 설계 · 예시 데이터', source: design + 'wireframes/' + file + '.html',
}));

/** 로컬 시연에서 사용한 계정과 예시 금액을 해당 화면의 원본과 함께 제공한다. */
function capture(file: string, label: string, caption: string): Capture {
  return {
    key: 'yms-' + file.slice(3), extension: 'png', label, caption,
    context: '로컬 시연 · 예시 데이터',
    source: source + 'docs/images/scenarios/' + file + '.png',
  };
}

export const ymsCover = capture('10-tasks', '작업 배정과 검수', '편집비 22만 원은 검토 중이고 썸네일 8만 원은 검수를 마쳤습니다.');
/** 수정 요청부터 제작비와 시리즈 손익까지 같은 작업의 시연 화면을 두 장씩 묶는다. */
export const ymsCaptures = {
  schedule: [
    capture('06-dashboard', '오늘 마감과 검수 요청', '달력에서 오늘 마감할 작업을 열고 검수 요청을 확인합니다.'),
    capture('12-chat', '편집본 수정과 재검수', '책 제목을 조금 더 오래 보여 달라는 요청에 편집자가 표지 장면을 2초 늘렸다고 답했습니다.'),
  ],
  payment: [
    ymsCover,
    capture('15-team-settlement', '작업자별 정산 확정', '검수를 통과한 편집비와 썸네일 비용을 작업자별로 확정했습니다.'),
  ],
  totals: [
    capture('16-my-settlement', '편집자가 확인하는 내 정산', '본인이 맡은 ‘연남동 독립서점’ 편집 한 건과 지급 완료 금액 22만 원이 보입니다.'),
    capture('18-analytics', '운영자가 확인하는 한 편의 손익', '‘연남동 독립서점’ 편은 수익 80만 원에서 제작비 40만 원을 빼면 40만 원이 남습니다.'),
  ],
  budget: [
    capture('17-youtube', '다음에 편집할 소재 고르기', 'YouTube 모의 응답에서 좋아요 0개와 아직 집계되지 않은 댓글을 구분했습니다.'),
    capture('19-project-group', '운영자가 확인하는 시리즈 손익', '‘서울의 작은 가게들’ 세 편과 공동 협찬·음원 비용을 함께 집계하면 시리즈 전체 손익은 30만 원입니다.'),
  ],
};

export const ymsCollaborationEvidence: Evidence[] = [
  { label: 'YMS 검수 이슈', url: repository + '/issues/18' },
  { label: '재검수까지 확인한 PR', url: repository + '/pull/67' },
  { label: '채팅 재연결', url: repository + '/pull/112' },
];

export const ymsTeamEvidence: Evidence[] = [
  { label: '스터디룸 팀 Wiki', url: 'https://github.com/heebaek200/study_room_reservation/wiki' },
  { label: 'YMS 공통 API', url: repository + '/pull/41' },
  { label: '공동 육성 팀의 연동 예제', url: 'https://github.com/heebaek200/shared-creature-game/pull/10' },
];

export const ymsContractEvidence: Evidence[] = [
  { label: '정산 확정 조건 · 13.5절', url: design + 'REST%20API%20명세.md#135-settlement-확정' },
  { label: '정산 API 13장을 참조한 검증표', url: verification + '#L114' },
];

export const ymsRequirements = design + '요구사항.md';

/** 동일한 인계 규칙을 각 설계 원문에서 확인할 수 있는 위치와 판단 근거. */
export const ymsDesignTrail = [
  { label: '요구사항', url: ymsRequirements + '#req-02-04-멤버-관리',
    decision: '다시 열 수 있는 보관 프로젝트도 다른 사람에게 넘겨야 탈퇴할 수 있습니다.' },
  { label: '화면 설계', url: design + '화면%20설계.md#scr-04-제작팀-관리',
    decision: '멤버 목록에서 맡은 프로젝트 수를 보여 주고, 인계할 프로젝트로 바로 연결합니다.' },
  { label: 'API 명세', url: design + 'REST%20API%20명세.md?plain=1#L566-L572',
    decision: '확인창을 연 뒤 새로 맡은 프로젝트가 생기면 서버가 탈퇴를 거절합니다.' },
  { label: '데이터 설계', url: design + '데이터베이스%20설계%20및%20ERD.md?plain=1#L387-L389',
    decision: '탈퇴와 소유권 이전이 겹칠 때를 고려해 두 요청이 멤버와 프로젝트를 같은 순서로 잠그게 했습니다.' },
  { label: '검증 기록', url: verification + '#L101',
    decision: '멤버 제외와 소유권 이전을 동시에 요청해도 팀을 떠난 사람이 소유자로 남지 않는지 확인했습니다.' },
];

export const ymsProcess: Evidence[] = [
  { label: '화면에서 찾은 인계 문제', url: repository + '/issues/17#issuecomment-6287953250' },
  { label: '백엔드 리뷰와 회귀 테스트', url: repository + '/issues/82#issuecomment-7756758351' },
  { label: '인계 조건을 정한 이슈', url: repository + '/issues/17#issuecomment-6288118006' },
  { label: '인계 화면을 연결한 PR', url: repository + '/pull/66' },
  { label: '백엔드 구현 범위', url: repository + '/issues/82' },
];

export const ymsOperations: Evidence[] = [
  { label: '배포와 복구 절차', url: source + 'docs/deployment.md' },
  { label: '12월 20일 EC2 배포 기록', url: repository + '/actions/runs/50600456584' },
];

export const ymsResults = [
  { environment: '로컬 · 통합 검증', result: 'Spring Boot와 MySQL을 연결하고 메일·YouTube는 모의 응답을 썼습니다. 두 브라우저 세션에서 대화를 복구하고 새 메시지를 받았습니다. 정산 확정과 지급 완료를 재요청한 뒤에도 개인 지급 내역은 한 건이었습니다.', evidence: { label: '통합 테스트', url: browserTest } },
  { environment: '로컬 · 접근 권한 변경', result: '프로젝트 편집 권한을 조회로 바꾼 뒤 참여를 종료했습니다. 열어 둔 상세 화면으로 돌아오자 서버가 접근을 거부했고(403), 영상이 사라지며 목록으로 이동했습니다.', evidence: { label: 'EDIT → VIEW → 참여 종료', url: browserTest } },
  { environment: 'EC2 · 백업과 복원', release: { action: '이미지 게시', label: '8119b19', url: repository + '/actions/runs/49935953273' },
    result: 'MySQL 백업을 별도 데이터베이스에 복원했습니다. 동일한 이미지로 서비스를 기동해 Flyway 이력과 서버 준비 상태를 확인했습니다.', evidence: restore },
  { environment: 'EC2 · 제작팀 협업', release: { action: '이미지 게시', label: 'bba51a9', url: repository + '/actions/runs/50473889028' },
    result: '두 계정으로 초대와 수락을 진행하고, 한 계정이 배정한 작업을 다른 계정에서 확인했습니다.', evidence: { label: '두 계정 시연', url: repository + '/issues/94#issuecomment-7865330459' } },
  { environment: 'EC2 · YouTube 연동', release: { action: '배포', label: '10fbecb', url: repository + '/actions/runs/50505331176' },
    result: '실제 공개 영상을 등록해 지표를 동기화하고 게시물을 교체했다가 복원해 이전 지표와 이력이 남는 것을 확인했습니다.', evidence: { label: '공개 영상 검증', url: videoTest } },
];

/** 제작 경험에서 출발하는 다섯 글의 주소와 사례별 표, 원본 자료를 함께 관리한다. */
export interface YmsCase {
  id: 'schedule' | 'budget' | 'ownership' | 'settlement' | 'publication';
  title: string;
  outlineTitle: string;
  topic: string;
  diagram: Diagram;
  evidence: Evidence[];
}

/** 제품·데이터의 관련 글과 YMS 사례 목록에 같은 제목을 표시한다. */
export const ymsPublicationTitle = '제가 만든 프로그램에 제가 편집한 영상을 다 넣을 수가 없었습니다';

export const ymsCases: YmsCase[] = [
  {
    id: 'schedule', title: '오늘부터 편집하겠다고 했지, 오늘까지 해 드린다고는 안 했습니다', outlineTitle: '달력과 오늘 마감',
    topic: '마감일 판정 · 일정 조회 API',
    diagram: { kind: 'table', title: '7월 1일에 일정표를 열어 봤습니다', headings: ['작업', '달력', '오늘 마감'], rows: [
      ['7월 1일 시작, 마감일 없음', '표시', '제외'],
      ['7월 1일 마감, 진행 중', '표시', '표시'],
      ['7월 1일 마감, 이미 완료', '표시', '제외'],
    ] },
    evidence: [
      { label: '일정과 마감일 판정 코드', url: services + 'dashboard/service/ScheduleReadService.java#L38-L61' },
      { label: '달력·마감·내 작업 필터 테스트', url: tests + 'dashboard/controller/ScheduleApiTest.java#L124-L163' },
      { label: '담당자와 관리자의 대시보드 테스트', url: tests + 'dashboard/controller/DashboardMetricsApiTest.java#L119-L134' },
    ],
  },
  {
    id: 'budget', title: '조회수를 한 번도 안 보고 영상의 손익을 계산했습니다', outlineTitle: '시청자 반응과 제작 손익',
    topic: '제작 손익 집계 · YouTube API',
    diagram: { kind: 'table', title: '‘연남동 독립서점’ 한 편의 장부', headings: ['항목', '구분', '금액'], rows: [
      ['협찬', '수익', '600,000원'],
      ['제휴', '수익', '120,000원'],
      ['책갈피 판매', '수익', '80,000원'],
      ['영상 편집', '비용', '220,000원'],
      ['썸네일 제작', '비용', '80,000원'],
      ['장비 대여·음원·교통비', '비용', '100,000원'],
      ['손익', '흑자', '400,000원'],
    ] },
    evidence: [
      { label: '초기의 예상 수익 설정', url: repository + '/issues/14' },
      { label: '작업비와 장부 합산', url: services + 'analytics/service/AnalyticsService.java#L57-L86' },
      { label: '프로젝트·그룹 중복 집계 방지 테스트', url: tests + 'analytics/controller/AnalyticsApiTest.java#L130-L161' },
      { label: '외부 API 장애 검증', url: browserTest },
    ],
  },
  {
    id: 'ownership', title: '탈퇴 확인창을 띄워 놓은 사이에 제 일이 하나 생겼습니다', outlineTitle: '탈퇴 전 소유권 인계',
    topic: '소유권 인계 · 비관적 잠금',
    diagram: { kind: 'lanes', title: '제가 제작팀 이름을 입력하는 사이', columns: [
      { label: '제 화면', steps: ['인계를 마치고 탈퇴 확인창을 엽니다.', '제작팀 이름을 입력합니다.', '‘제작팀 나가기’를 누릅니다.'] },
      { label: '프로젝트 소유권', steps: ['제 이름으로 된 프로젝트가 없습니다.', '다른 관리자가 제게 한 건을 넘깁니다.', '서버가 한 건을 찾아 탈퇴를 보류합니다.'] },
    ] },
    evidence: [
      { label: '인계 정책 결정', url: repository + '/issues/17#issuecomment-6288118006' },
      { label: '멤버 목록에서 인계하기', url: repository + '/pull/66' },
      { label: '서버의 재확인 시점', url: services + 'project/service/ProjectWorkspaceDepartureService.java#L63-L94' },
      { label: '보관 프로젝트 인계와 이력 테스트', url: tests + 'project/controller/ProjectMembershipApiTest.java#L137-L167' },
      { label: '소유권 경합 검증 기록', url: verification + '#L101' },
    ],
  },
  {
    id: 'settlement', title: '11월 편집비를 12월에 지급하면?', outlineTitle: '제작비와 지급일',
    topic: '중복 정산 방지 · MySQL 고유 제약',
    diagram: { kind: 'table', title: '편집비 22만 원을 양쪽에서 보면', headings: ['입장', '11월 검수 완료', '12월 송금 후'], rows: [
      ['운영자', '제작비 22만 원', '추가 비용 없음'],
      ['편집자', '받을 돈 22만 원', '받은 돈 22만 원'],
    ] },
    evidence: [
      { label: '제작비 집계 기준', url: design + '데이터베이스%20설계%20및%20ERD.md#scr-12-재무-집계' },
      { label: '정산 확정과 지급 기록', url: services + 'settlement/service/SettlementWriteService.java#L133-L166' },
      { label: '작업별 고유 제약', url: source + 'yms-backend/src/main/resources/db/migration/V1__create_yms_schema.sql#L665-L680' },
      { label: '7천 원짜리 작업의 정산 테스트', url: source + 'yms-frontend/tests/browser/release.mjs#L252-L295' },
      { label: '지급 재요청 검증', url: browserTest },
    ],
  },
  {
    id: 'publication', title: ymsPublicationTitle, outlineTitle: '촬영과 완성본의 관계',
    topic: '게시 이력 설계 · 다대다 관계',
    diagram: { kind: 'table', title: '촬영은 사흘, 편집은 두 편, 게시는 세 번', headings: ['제작 프로젝트', '콘텐츠', '게시물'], rows: [
      ['첫날 촬영분', '쇼츠', '쇼츠 게시'],
      ['사흘 치 촬영분', '본편', '첫 게시 → 수정본 재게시'],
    ] },
    evidence: [
      { label: '영상 관계 재설계', url: repository + '/issues/17#issuecomment-6327684512' },
      { label: '게시물 연동', url: repository + '/pull/114' },
      { label: '공개 영상 교체·복원', url: videoTest },
    ],
  },
];
