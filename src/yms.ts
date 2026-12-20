import type { Capture, ProjectCase } from './casebook';
import type { Evidence, Project, SkillExample } from './content';

const repository = 'https://github.com/heebaek200/yms-project';
// 시연 화면과 설계, 구현 코드를 같은 시점의 공개 자료에 연결한다.
const source = repository + '/blob/f4567aa655fb9d0fe5309c67d14a069ccbd7818c/';
const design = source + 'docs/design/';
const services = source + 'yms-backend/src/main/java/com/yms/';
const verification = design + '구현%20및%20검증%20명세.md?plain=1';
const browserTest = repository + '/pull/115';
const videoTest = repository + '/issues/96#issuecomment-7869993871';

/** 목록과 인쇄에 공통으로 표시하는 개인 프로젝트의 역할과 배포 시점. */
export const yms: Project = {
  id: 'yms',
  title: 'YMS · 유튜브 제작 관리',
  period: '2026.07.22 기획 시작 · 2026.12 AWS EC2 배포',
  team: '개인 프로젝트 · 기획·설계·개발·검토·배포',
  stack: 'React · TypeScript · Spring Boot · MySQL · AWS EC2',
  summary: '영상 제작팀이 작업을 배정하고 검수하면, 완료한 작업을 편집자별 정산과 영상별 제작비에 함께 반영합니다.',
  contribution: '검수한 작업비를 작업자 정산과 영상별 제작비에 연결했습니다. EC2에 배포하고 별도 DB에서 백업 복원을 확인했습니다.',
  evidence: [
    { label: 'YMS 저장소', url: repository },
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

/** 기술마다 구현과 검증 자료를 짝지어 두고, 인쇄 요약에는 적용한 작업만 싣는다. */
export const ymsSkills: SkillExample[] = [
  ['React · TypeScript · Vite', '제작팀을 바꾸면 이전 팀의 늦은 응답을 무시하고, 다른 탭의 계정 변경도 화면에 반영했습니다.', [
    { label: '이전 요청 무시', url: frontend + 'src/contexts/WorkspaceContext.tsx#L60-L124' },
    { label: '두 탭 간 계정 전환 테스트', url: frontend + 'tests/browser/release.mjs#L219-L234' },
  ]],
  ['Spring Boot · JPA · MySQL', '정산 대상을 잠그고 금액을 다시 확인한 뒤 하나의 트랜잭션에서 확정했습니다. 작업별 고유 제약으로 중복 정산을 막았습니다.', [
    { label: '정산 대상 잠금', url: services + 'settlement/service/SettlementWriteService.java#L133-L152' },
    { label: '완료 시각 변경 테스트', url: tests + 'settlement/service/SettlementConfirmationTest.java#L65-L106' },
  ]],
  ['WebSocket · STOMP', '채팅 재접속 후 구독이 준비되면 REST로 대화 이력을 다시 읽어 누락된 메시지를 채웠습니다.', [
    { label: '구독과 이력 복구', url: frontend + 'src/chat/chatSession.ts#L144-L168' },
    { label: '재접속 모의 테스트', url: frontend + 'tests/chat.test.mjs#L249-L295' },
  ]],
  ['YouTube Data API · Google OIDC', '게시물별 공개 지표를 동기화하고, 기존 이메일 계정에 Google 로그인을 연결했습니다.', [
    ...ymsSync,
    { label: 'Google 계정 연결', url: services + 'auth/service/GoogleAuthService.java#L80-L109' },
    { label: '로그인 통합 테스트', url: tests + 'auth/controller/GoogleAuthIntegrationTest.java#L177-L206' },
    { label: '실제 계정 연결과 재로그인 기록', url: repository + '/issues/93#issuecomment-7836239587' },
  ]],
  ['GitHub Actions · GHCR · Docker Compose · AWS EC2', '웹과 API 이미지를 함께 배포했습니다. MySQL 백업을 별도 DB에 복원해 Flyway 이력과 서비스 기동을 확인했습니다.', [
    { label: '빌드와 배포 절차', url: source + '.github/workflows/release.yml#L119-L163' },
    { label: 'EC2 배포 실행', url: repository + '/actions/runs/50600456584' },
    restore,
  ]],
];

export const ymsSections = [
  ['design', '설계와 권한'],
  ['process', '개발 방식'],
  ['screens', '실제 기능 화면'],
  ['decisions', '기술적 판단'],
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
export const ymsCaptures = [
  capture('06-dashboard', '제작 일정과 오늘 마감', '달력에서 마감일을 확인하고 검수 요청이 들어온 작업을 엽니다.'),
  ymsCover,
  capture('12-chat', '프로젝트 채팅', '책 제목이 보이는 장면을 2초 늘려 달라는 의견과 편집자의 수정 답변이 한 대화에 남습니다.'),
  capture('15-team-settlement', '작업자별 정산 확정', '검수를 통과한 편집비와 썸네일 비용을 작업자별로 확정했습니다.'),
  capture('17-youtube', '게시물별 시청자 반응', 'YouTube 모의 응답으로 좋아요 0개와 아직 집계되지 않은 댓글을 구분해 표시했습니다.'),
  capture('18-analytics', '영상 한 편의 손익', '예시 장부에 입력한 수익 80만 원에서 제작비 40만 원을 빼면 손익은 40만 원입니다.'),
];

export const ymsProcess: Evidence[] = [
  { label: '화면에서 찾은 인계 문제', url: repository + '/issues/17#issuecomment-6287953250' },
  { label: '백엔드 리뷰와 회귀 테스트', url: repository + '/issues/82#issuecomment-7756758351' },
  { label: 'YMS 공통 API', url: repository + '/pull/41' },
  { label: '공동 육성 팀의 연동 예제', url: 'https://github.com/heebaek200/shared-creature-game/pull/10' },
  { label: '정산 확정 계약', url: design + 'REST%20API%20명세.md#135-settlement-확정' },
  { label: '계약을 참조하는 검증표', url: verification + '#L114' },
];

export const ymsOperations: Evidence[] = [
  { label: '채팅 재연결', url: repository + '/pull/112' },
  { label: '배포와 복구 절차', url: source + 'docs/deployment.md' },
  { label: '12월 20일 EC2 배포 기록', url: repository + '/actions/runs/50600456584' },
];

export const ymsResults = [
  { environment: '로컬 · 통합 검증', result: 'Spring Boot와 MySQL을 연결하고 메일·YouTube는 모의 응답을 썼습니다. 두 브라우저 세션에서 대화를 복구하고 새 메시지를 받았습니다. 정산 확정과 지급 완료를 재요청한 뒤에도 개인 지급 내역은 한 건이었습니다.', evidence: { label: '통합 테스트', url: browserTest } },
  { environment: '로컬 · 접근 권한 변경', result: '프로젝트 편집 권한을 조회로 바꾼 뒤 참여를 종료했습니다. 열어 둔 상세 화면으로 돌아오자 서버가 접근을 거부했고(403), 영상이 사라지며 목록으로 이동했습니다.', evidence: { label: 'EDIT → VIEW → 참여 종료', url: browserTest } },
  { environment: 'EC2 · 백업과 복원', release: { label: '8119b19', url: repository + '/actions/runs/49935953273' },
    result: 'MySQL 백업을 별도 데이터베이스에 복원했습니다. 동일한 이미지로 서비스를 기동해 Flyway 이력과 서버 준비 상태를 확인했습니다.', evidence: restore },
  { environment: 'EC2 · 제작팀 협업', release: { label: 'bba51a9', url: repository + '/actions/runs/50473889028' },
    result: '두 계정으로 초대와 수락을 진행하고, 한 계정이 배정한 작업을 다른 계정에서 확인했습니다.', evidence: { label: '두 계정 시연', url: repository + '/issues/94#issuecomment-7865330459' } },
  { environment: 'EC2 · YouTube 연동', release: { label: '10fbecb', url: repository + '/actions/runs/50505331176' },
    result: '실제 공개 영상을 등록해 지표를 동기화하고 게시물을 교체했다가 복원해 이전 지표와 이력이 남는 것을 확인했습니다.', evidence: { label: '공개 영상 검증', url: videoTest } },
];

/** 각 업무 규칙에서 판단이 달라지는 지점과 실제 검증 환경을 사례별로 연결한다. */
export const ymsCases: ProjectCase[] = [
  {
    id: 'ownership', title: '프로젝트 소유자가 제작팀을 떠나면?', outlineTitle: '탈퇴 전 소유권 인계',
    summary: '보관한 프로젝트까지 인계 대상을 확인하고, 탈퇴와 멤버 제외에 같은 규칙을 적용했습니다.',
    role: '제작팀 권한 설계 · Mock 화면 검토 · 서버 인계 조건 정의',
    diagram: { title: '인계 안내부터 탈퇴 요청까지', kind: 'timeline', columns: [
      { label: '멤버 목록', steps: ['보관 중인 프로젝트도 조회', '소유한 프로젝트로 이동'] },
      { label: '프로젝트별 인계', steps: ['다른 활성 EDIT 참여자 선택', '소유권 이전 후 탈퇴 요청'] },
      { label: '서버 재확인', steps: ['소유권이 남으면 요청 거부', '모두 넘겼으면 참여와 채팅 접근 종료'] },
    ] },
    problem: '프로젝트 상세와 멤버 목록을 Mock으로 연결해 보니 소유자가 팀을 떠날 때 누가 프로젝트를 이어받을지 정해져 있지 않았습니다. 보관한 프로젝트도 다시 열 수 있었습니다.',
    decision: '삭제한 프로젝트에는 당시 소유자를 이력으로 남기고, 나머지는 보관 여부와 관계없이 다른 편집 권한자에게 넘기도록 했습니다.',
    verification: '서버 통합 테스트에서 보관 프로젝트의 소유권 이전과 이력을 확인했습니다. 멤버 제외와 소유권 이전 요청이 겹쳐도 팀을 떠난 사람이 소유자로 남지 않았습니다.',
    details: [
      { heading: '확인창을 연 사이에 소유권이 바뀐다면', paragraphs: ['목록을 연 시점에는 소유한 프로젝트가 없어도 다른 관리자가 그 사이에 소유권을 넘길 수 있습니다. 서버는 탈퇴나 제외를 처리하는 트랜잭션에서 관련 프로젝트를 잠그고 다시 조회합니다. 인계할 프로젝트가 생기면 참여 상태를 유지하고 인계를 요청합니다.'] },
    ],
    evidence: [
      { label: '인계 정책 결정', url: repository + '/issues/17#issuecomment-6288118006' },
      { label: '멤버 목록에서 인계하기', url: repository + '/pull/66' },
      { label: '서버의 재확인 시점', url: services + 'project/service/ProjectWorkspaceDepartureService.java#L63-L94' },
      { label: '소유권 경합 테스트', url: verification + '#L101' },
    ],
  },
  {
    id: 'settlement', title: '11월 편집비를 12월에 지급하면?', outlineTitle: '제작비와 지급일',
    summary: '검수를 마친 날에 제작비를 한 번 반영하고, 지급한 날에는 정산 상태를 갱신합니다.',
    role: '재무 집계 기준 · 정산 확정 트랜잭션 설계와 검토',
    diagram: { title: '한 작업의 비용과 지급 이력', kind: 'states', columns: [], transitions: [
      { from: '검수 중', trigger: '11월에 검수 승인', to: '완료 · 11월 제작비 반영' },
      { from: '정산 초안', trigger: '대상 작업·완료 시각·지급액 중 하나라도 변경', to: '확정 보류 · 재계산 요청' },
      { from: '정산 초안', trigger: '최신 작업과 초안 일치', to: '정산 확정 · 금액 보존' },
      { from: '정산 확정', trigger: '12월에 외부 송금 후 지급 사실 기록', to: '지급 완료 · 제작비 유지' },
    ] },
    problem: '정산이 다음 달로 밀리면 영상을 완성한 달의 제작비가 적게 보입니다. 반대로 완료와 지급 때마다 비용을 잡으면 같은 편집비가 두 번 들어갑니다.',
    decision: '관리자가 다음 편의 예산을 잡을 때 이미 끝난 작업을 반영하도록 완료일을 기준으로 삼았습니다. 지급 완료 버튼은 외부에서 송금한 사실을 기록합니다.',
    verification: 'MySQL을 연결한 로컬 브라우저 검증에서 확정과 지급 완료를 재요청한 뒤 작업자의 지급 내역이 한 건으로 유지됐습니다.',
    details: [
      { heading: '두 관리자가 같은 작업을 선택하면', paragraphs: ['정산 항목에 작업 ID 고유 제약을 두어 초안 단계부터 한 작업이 여러 정산에 들어가는 것을 막았습니다.'] },
      { heading: '검토한 금액과 확정할 금액이 다르면', paragraphs: ['확정 요청에서 정산 버전을 확인하고 대상 작업을 잠근 뒤 초안과 최신 값을 대조합니다. 차이가 있으면 서버가 409 응답으로 재계산을 요청합니다. 관리자가 다시 검토한 내용과 일치하면 프로젝트명과 작업 종류, 지급액, 완료 시각을 확정 당시 값으로 보존합니다.'] },
    ],
    evidence: [
      { label: '제작비 집계 기준', url: design + '데이터베이스%20설계%20및%20ERD.md#scr-12-재무-집계' },
      { label: '정산 확정과 지급 기록', url: services + 'settlement/service/SettlementWriteService.java#L133-L166' },
      { label: '작업별 고유 제약', url: source + 'yms-backend/src/main/resources/db/migration/V1__create_yms_schema.sql#L665-L680' },
      { label: '지급 재요청 검증', url: browserTest },
    ],
  },
  {
    id: 'publication', title: '한 번의 촬영으로 본편과 쇼츠를 만들면?', outlineTitle: '콘텐츠와 게시 이력',
    summary: '촬영 프로젝트와 완성 콘텐츠를 다대다로 연결하고, 같은 영상을 다시 올릴 때마다 게시 이력을 남겼습니다.',
    role: '영상 데이터 모델 설계 · YouTube 공개 지표 연동과 배포 환경 검증',
    diagram: { title: '촬영부터 수정본 게시까지', kind: 'timeline', columns: [
      { label: '제작 프로젝트', steps: ['촬영 A와 B에 각각 작업과 비용 기록'] },
      { label: '완성 콘텐츠', steps: ['본편에 A와 B를 연결', '쇼츠에도 A를 연결'] },
      { label: '게시 이력', steps: ['본편 첫 게시물의 지표 보존', '수정본은 새 게시물로 등록'] },
    ] },
    problem: '합동 방송의 원본 17개를 대조해 두 편으로 편집한 경험이 있습니다. 처음 설계한 프로젝트 하나당 영상 하나의 구조로는 여러 촬영분을 섞거나 일부를 쇼츠로 재편집하는 과정을 담기 어려웠습니다.',
    decision: '일정과 비용은 제작 프로젝트에, 완성본은 콘텐츠에, 게시 주소와 공개 지표는 게시물에 두었습니다. 수정본을 올릴 때는 이전 게시물을 보존하고 현재 게시물만 바꿉니다.',
    verification: 'EC2에서 실제 공개 영상의 조회수·좋아요·댓글을 동기화했습니다. 같은 채널의 게시물을 교체하고 복원한 뒤에도 이전 지표와 상태 이력이 남았습니다.',
    details: [
      { heading: '시청자 반응과 제작 손익을 따로 계산한 이유', paragraphs: ['조회수는 다음에 편집할 장면을 고르는 데 도움이 됐지만 제작비를 회수했는지는 장부를 봐야 알 수 있었습니다. 손익은 직접 기록한 수익에서 비용과 완료한 작업비를 빼서 계산합니다. 로컬 통합 검증에서 YouTube 할당량 초과 응답을 재현해 재무 요약과 개인 정산이 그대로 유지되는 것을 확인했습니다.'] },
    ],
    evidence: [
      { label: '영상 관계 재설계', url: repository + '/issues/17#issuecomment-6327684512' },
      { label: '게시물 연동', url: repository + '/pull/114' },
      { label: '공개 영상 교체·복원', url: videoTest },
      { label: '외부 API 장애 검증', url: browserTest },
    ],
  },
];
